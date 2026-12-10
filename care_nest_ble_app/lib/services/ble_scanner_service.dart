import 'dart:async';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:universal_ble/universal_ble.dart';
import '../models/vital_reading.dart';
import 'ble_parsers.dart';

class DiscoveredBleDevice {
  final String deviceId;
  final String name;
  final int rssi;
  final List<String> services;

  const DiscoveredBleDevice({
    required this.deviceId,
    required this.name,
    required this.rssi,
    required this.services,
  });

  bool get hasHealthService => services.any(
        (s) => BleHealthUuids.supportedHealthServices.contains(
          BleHealthUuids.normalizeUuid(s),
        ),
      );
}

/// Cross-platform BLE client powered by `universal_ble`.
/// Supports Android, iOS, macOS, Linux, and Windows.
class BleScannerService {
  final _devicesController = StreamController<List<DiscoveredBleDevice>>.broadcast();
  final _readingsController = StreamController<VitalReading>.broadcast();
  final _connectionController = StreamController<String?>.broadcast();
  final _statusController = StreamController<String>.broadcast();

  final Map<String, DiscoveredBleDevice> _discovered = {};
  final List<StreamSubscription<dynamic>> _deviceSubs = [];
  final List<({String serviceUuid, String charUuid, bool supportsNotify, bool supportsIndicate})>
      _subscribedChars = [];

  StreamSubscription<BleDevice>? _scanSub;
  StreamSubscription<bool>? _connSub;
  String? _connectedDeviceId;
  String _connectedDeviceName = 'BLE Device';
  bool _preferNotify = true;

  Stream<List<DiscoveredBleDevice>> get devicesStream => _devicesController.stream;
  Stream<VitalReading> get readingsStream => _readingsController.stream;
  Stream<String?> get connectedDeviceStream => _connectionController.stream;
  Stream<String> get statusStream => _statusController.stream;
  String? get connectedDeviceId => _connectedDeviceId;
  bool get preferNotify => _preferNotify;

  Future<bool> ensurePermissions() async {
    if (!kIsWeb && Platform.isAndroid) {
      final statuses = await [
        Permission.bluetoothScan,
        Permission.bluetoothConnect,
        Permission.locationWhenInUse,
      ].request();
      final scanOk = statuses[Permission.bluetoothScan]?.isGranted ?? false;
      final connOk = statuses[Permission.bluetoothConnect]?.isGranted ?? false;
      final locOk = statuses[Permission.locationWhenInUse]?.isGranted ?? false;
      if (!(scanOk && connOk) && !locOk) {
        _statusController.add('Missing Android Bluetooth/Location permission');
        return false;
      }
    } else {
      final hasPerm = await UniversalBle.hasPermissions();
      if (!hasPerm) {
        await UniversalBle.requestPermissions();
      }
    }

    final btState = await UniversalBle.getBluetoothAvailabilityState();
    if (btState != AvailabilityState.poweredOn) {
      _statusController.add('Bluetooth is ${btState.name}. Please turn Bluetooth ON.');
      return false;
    }
    return true;
  }

  Future<void> startScan() async {
    final ok = await ensurePermissions();
    if (!ok) return;

    _discovered.clear();
    _devicesController.add(const []);
    await _scanSub?.cancel();

    _scanSub = UniversalBle.scanStream.listen((device) {
      final normalizedServices = device.services
          .map(BleHealthUuids.normalizeUuid)
          .toSet()
          .toList();
      final item = DiscoveredBleDevice(
        deviceId: device.deviceId,
        name: (device.name?.isNotEmpty ?? false) ? device.name! : 'Unknown BLE',
        rssi: device.rssi ?? -99,
        services: normalizedServices,
      );
      _discovered[device.deviceId] = item;
      final sorted = _discovered.values.toList()
        ..sort((a, b) => b.rssi.compareTo(a.rssi));
      _devicesController.add(sorted);
    });

    await UniversalBle.startScan();
    _statusController.add('Scanning for nearby BLE devices...');
  }

  Future<void> stopScan() async {
    try {
      await UniversalBle.stopScan();
    } catch (_) {}
    await _scanSub?.cancel();
    _scanSub = null;
  }

  Future<void> connectAndSubscribe(DiscoveredBleDevice device) async {
    await stopScan();
    await Future<void>.delayed(const Duration(milliseconds: 250));
    await disconnect();

    _statusController.add('Connecting to ${device.name} (${device.deviceId})...');
    await UniversalBle.connect(device.deviceId, timeout: const Duration(seconds: 15));
    _connectedDeviceId = device.deviceId;
    _connectedDeviceName = device.name;
    _connectionController.add(device.deviceId);

    _connSub = UniversalBle.connectionStream(device.deviceId).listen((connected) {
      if (!connected && _connectedDeviceId == device.deviceId) {
        _statusController.add('Disconnected from ${device.name}');
        _connectedDeviceId = null;
        _connectionController.add(null);
      }
    });

    _statusController.add('Discovering GATT services on ${device.name}...');
    final services = await UniversalBle.discoverServices(device.deviceId);
    var subscribedCount = 0;
    _subscribedChars.clear();

    for (final service in services) {
      final shortSvc = BleHealthUuids.normalizeUuid(service.uuid);
      for (final char in service.characteristics) {
        final shortChar = BleHealthUuids.normalizeUuid(char.uuid);
        final propsLabel = char.properties.map((p) => p.name).join(',');
        _statusController.add('Found GATT $shortSvc/$shortChar [$propsLabel]');

        final isHealthChar =
            BleHealthUuids.supportedHealthServices.contains(shortSvc) ||
                shortChar == BleHealthUuids.berryMedUartRx;

        final supportsNotify = char.properties.contains(CharacteristicProperty.notify);
        final supportsIndicate = char.properties.contains(CharacteristicProperty.indicate);

        if (!isHealthChar || (!supportsNotify && !supportsIndicate)) continue;

        _subscribedChars.add((
          serviceUuid: service.uuid,
          charUuid: char.uuid,
          supportsNotify: supportsNotify,
          supportsIndicate: supportsIndicate,
        ));

        final sub = UniversalBle.characteristicValueStream(device.deviceId, char.uuid)
            .listen((bytes) => _handleCharBytes(char.uuid, bytes));
        _deviceSubs.add(sub);

        UniversalBle.onValueChange = (devId, charId, value, timestamp) {
          _statusController.add(
            'BLE event dev=$devId char=${BleHealthUuids.normalizeUuid(charId)} hex=${formatHex(value)}',
          );
        };

        if (await _subscribeChar(
          device.deviceId,
          service.uuid,
          char.uuid,
          supportsNotify: supportsNotify,
          supportsIndicate: supportsIndicate,
        )) {
          subscribedCount++;
        }
      }
    }

    if (subscribedCount == 0) {
      _statusController.add(
        'Connected to ${device.name}, but no Notify/Indicate Health GATT characteristics found.',
      );
    } else {
      _statusController.add(
        'Ready! Listening to $subscribedCount health characteristic(s) on ${device.name}.',
      );
    }
  }

  Future<bool> _subscribeChar(
    String deviceId,
    String serviceUuid,
    String charUuid, {
    required bool supportsNotify,
    required bool supportsIndicate,
  }) async {
    final shortSvc = BleHealthUuids.normalizeUuid(serviceUuid);
    final shortChar = BleHealthUuids.normalizeUuid(charUuid);
    final useNotify = (_preferNotify && supportsNotify) || !supportsIndicate;

    try {
      if (useNotify) {
        await UniversalBle.subscribeNotifications(deviceId, serviceUuid, charUuid);
        _statusController.add('Subscribed NOTIFY $shortSvc/$shortChar');
      } else {
        await UniversalBle.subscribeIndications(deviceId, serviceUuid, charUuid);
        _statusController.add('Subscribed INDICATE $shortSvc/$shortChar');
      }
      return true;
    } catch (e) {
      _statusController.add('Subscribe failed on $shortSvc/$shortChar: $e');
      if (supportsNotify && supportsIndicate) {
        try {
          if (useNotify) {
            await UniversalBle.subscribeIndications(deviceId, serviceUuid, charUuid);
            _statusController.add('Fallback INDICATE subscribed $shortSvc/$shortChar');
          } else {
            await UniversalBle.subscribeNotifications(deviceId, serviceUuid, charUuid);
            _statusController.add('Fallback NOTIFY subscribed $shortSvc/$shortChar');
          }
          return true;
        } catch (e2) {
          _statusController.add('Fallback subscribe failed: $e2');
        }
      }
      return false;
    }
  }

  Future<void> toggleSubscriptionMode() async {
    _preferNotify = !_preferNotify;
    final id = _connectedDeviceId;
    if (id == null) return;
    for (final c in _subscribedChars) {
      await _subscribeChar(
        id,
        c.serviceUuid,
        c.charUuid,
        supportsNotify: c.supportsNotify,
        supportsIndicate: c.supportsIndicate,
      );
    }
  }

  void _handleCharBytes(String charUuid, List<int> bytes) {
    final parsed = parseBleCharacteristic(
      charUuid,
      bytes,
      deviceName: _connectedDeviceName,
    );
    if (parsed != null) {
      _readingsController.add(parsed);
    } else {
      _statusController.add(
        'Raw packet on ${BleHealthUuids.normalizeUuid(charUuid)}: ${formatHex(bytes)}',
      );
    }
  }

  Future<void> disconnect() async {
    _subscribedChars.clear();
    for (final sub in _deviceSubs) {
      await sub.cancel();
    }
    _deviceSubs.clear();
    await _connSub?.cancel();
    _connSub = null;

    if (_connectedDeviceId != null) {
      final id = _connectedDeviceId!;
      _connectedDeviceId = null;
      _connectionController.add(null);
      await UniversalBle.disconnect(id);
    }
  }

  Future<void> dispose() async {
    await stopScan();
    await disconnect();
    await _devicesController.close();
    await _readingsController.close();
    await _connectionController.close();
    await _statusController.close();
  }
}
