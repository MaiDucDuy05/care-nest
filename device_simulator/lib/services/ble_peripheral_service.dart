import 'dart:async';
import 'dart:typed_data';
import 'package:ble_peripheral/ble_peripheral.dart';

/// Standard Bluetooth SIG Health Service & Characteristic UUIDs matching
/// `care_nest_ble_app` (`lib/services/ble_parsers.dart`).
class BlePeripheralUuids {
  static const String heartRateService = '0000180d-0000-1000-8000-00805f9b34fb';
  static const String heartRateChar = '00002a37-0000-1000-8000-00805f9b34fb';

  static const String bloodPressureService = '00001810-0000-1000-8000-00805f9b34fb';
  static const String bloodPressureChar = '00002a35-0000-1000-8000-00805f9b34fb';

  static const String thermometerService = '00001809-0000-1000-8000-00805f9b34fb';
  static const String thermometerChar = '00002a1c-0000-1000-8000-00805f9b34fb';

  static const String berryMedService = '49535343-fe7d-4ae5-8fa9-9fafd205e455';
  static const String berryMedChar = '49535343-1e4d-4bd9-ba61-23c647249616';
}

/// Pure binary packet builders for standard Bluetooth SIG GATT & BerryMed BCI.
class BlePacketEncoder {
  static Uint8List encodeHeartRate(int bpm) {
    return Uint8List.fromList([0x00, bpm.clamp(20, 250)]);
  }

  static Uint8List encodeBloodPressure(int systolic, int diastolic, int pulse) {
    final sys = systolic.clamp(40, 300);
    final dia = diastolic.clamp(20, 200);
    final hr = pulse.clamp(20, 250);
    final map = ((sys + 2 * dia) / 3).round();
    return Uint8List.fromList([
      0x04, // Flags: mmHg, no timestamp, pulse rate present
      sys & 0xff,
      (sys >> 8) & 0x0f,
      dia & 0xff,
      (dia >> 8) & 0x0f,
      map & 0xff,
      (map >> 8) & 0x0f,
      hr & 0xff,
      (hr >> 8) & 0x0f,
    ]);
  }

  static Uint8List encodeTemperature(double tempC) {
    final scaled = (tempC * 10).round();
    return Uint8List.fromList([
      0x00, // Flags: Celsius
      scaled & 0xff,
      (scaled >> 8) & 0xff,
      (scaled >> 16) & 0xff,
      0xff, // exponent -1 (IEEE-11073 32-bit FLOAT)
    ]);
  }

  static Uint8List encodeBerryMedSpo2(int spo2, int pulse) {
    return Uint8List.fromList([
      0x80, // sync=1, fingerPresent=0
      0x32,
      0x00,
      spo2.clamp(50, 100) & 0x7f,
      pulse.clamp(30, 220) & 0x7f,
    ]);
  }

  static String formatHex(List<int> bytes) => bytes
      .map((b) => (b & 0xff).toRadixString(16).padLeft(2, '0').toUpperCase())
      .join(' ');
}

/// Turns `device_simulator` into a real Bluetooth Low Energy (BLE) GATT Server
/// that `care_nest_ble_app` (or any BLE central) can scan, connect, and read.
class BlePeripheralService {
  bool _initialized = false;
  bool _advertising = false;
  final List<String> _activeServices = [];
  Completer<String?>? _serviceAddedCompleter;

  void Function(String msg)? onLog;
  void Function(bool advertising)? onAdvertisingChanged;

  bool get isAdvertising => _advertising;

  Future<bool> start({String localName = 'CareNest-Watch-BLE'}) async {
    try {
      if (!_initialized) {
        await BlePeripheral.initialize();
        final supported = await BlePeripheral.isSupported();
        if (!supported) {
          onLog?.call('BLE Peripheral không được hỗ trợ trên thiết bị này.');
          return false;
        }
        _setupCallbacks();
        _initialized = true;
      }

      await BlePeripheral.clearServices();
      _activeServices.clear();

      final services = [
        BleService(
          uuid: BlePeripheralUuids.heartRateService,
          primary: true,
          characteristics: [
            BleCharacteristic(
              uuid: BlePeripheralUuids.heartRateChar,
              properties: [
                CharacteristicProperties.read.index,
                CharacteristicProperties.notify.index,
              ],
              permissions: [AttributePermissions.readable.index],
              value: null,
            ),
          ],
        ),
        BleService(
          uuid: BlePeripheralUuids.bloodPressureService,
          primary: true,
          characteristics: [
            BleCharacteristic(
              uuid: BlePeripheralUuids.bloodPressureChar,
              properties: [
                CharacteristicProperties.read.index,
                CharacteristicProperties.indicate.index,
                CharacteristicProperties.notify.index,
              ],
              permissions: [AttributePermissions.readable.index],
              value: null,
            ),
          ],
        ),
        BleService(
          uuid: BlePeripheralUuids.thermometerService,
          primary: true,
          characteristics: [
            BleCharacteristic(
              uuid: BlePeripheralUuids.thermometerChar,
              properties: [
                CharacteristicProperties.read.index,
                CharacteristicProperties.indicate.index,
                CharacteristicProperties.notify.index,
              ],
              permissions: [AttributePermissions.readable.index],
              value: null,
            ),
          ],
        ),
        BleService(
          uuid: BlePeripheralUuids.berryMedService,
          primary: true,
          characteristics: [
            BleCharacteristic(
              uuid: BlePeripheralUuids.berryMedChar,
              properties: [
                CharacteristicProperties.read.index,
                CharacteristicProperties.notify.index,
              ],
              permissions: [AttributePermissions.readable.index],
              value: null,
            ),
          ],
        ),
      ];

      for (final svc in services) {
        final ok = await _addServiceSequential(svc);
        if (ok) {
          _activeServices.add(svc.uuid);
        }
      }

      if (_activeServices.isEmpty) {
        onLog?.call('Không đăng ký được GATT Service nào để phát BLE.');
        return false;
      }

      await BlePeripheral.startAdvertising(
        services: _activeServices,
        localName: localName,
      );
      _advertising = true;
      onAdvertisingChanged?.call(true);
      onLog?.call(
        'BLE Advertising ON ($localName) với ${_activeServices.length} GATT services',
      );
      return true;
    } catch (e) {
      onLog?.call('Lỗi bật BLE Peripheral: $e');
      _advertising = false;
      onAdvertisingChanged?.call(false);
      return false;
    }
  }

  Future<void> stop() async {
    try {
      await BlePeripheral.stopAdvertising();
    } catch (_) {}
    _advertising = false;
    onAdvertisingChanged?.call(false);
    onLog?.call('BLE Advertising OFF');
  }

  Future<void> notifyHeartRate(int bpm) async {
    if (!_advertising) return;
    final bytes = BlePacketEncoder.encodeHeartRate(bpm);
    await _updateChar(BlePeripheralUuids.heartRateChar, bytes, 'HR $bpm bpm');
  }

  Future<void> notifyBloodPressure(int systolic, int diastolic, int pulse) async {
    if (!_advertising) return;
    final bpBytes = BlePacketEncoder.encodeBloodPressure(systolic, diastolic, pulse);
    await _updateChar(
      BlePeripheralUuids.bloodPressureChar,
      bpBytes,
      'BP $systolic/$diastolic mmHg (HR $pulse)',
    );
    await notifyHeartRate(pulse);
  }

  Future<void> notifySpo2(int spo2, int pulse) async {
    if (!_advertising) return;
    final bytes = BlePacketEncoder.encodeBerryMedSpo2(spo2, pulse);
    await _updateChar(BlePeripheralUuids.berryMedChar, bytes, 'SpO2 $spo2%');
  }

  Future<void> notifyTemperature(double tempC) async {
    if (!_advertising) return;
    final bytes = BlePacketEncoder.encodeTemperature(tempC);
    await _updateChar(
      BlePeripheralUuids.thermometerChar,
      bytes,
      'Temp ${tempC.toStringAsFixed(1)}°C',
    );
  }

  Future<void> _updateChar(String charUuid, Uint8List bytes, String label) async {
    try {
      await BlePeripheral.updateCharacteristic(
        characteristicId: charUuid,
        value: bytes,
      );
      onLog?.call('BLE TX [$label] HEX: ${BlePacketEncoder.formatHex(bytes)}');
    } catch (e) {
      onLog?.call('BLE TX error ($label): $e');
    }
  }

  Future<bool> _addServiceSequential(BleService svc) async {
    _serviceAddedCompleter = Completer<String?>();
    try {
      await BlePeripheral.addService(svc);
      final err = await _serviceAddedCompleter!.future
          .timeout(const Duration(seconds: 3), onTimeout: () => 'timeout');
      if (err != null) {
        onLog?.call('Bỏ qua service ${svc.uuid}: $err');
        return false;
      }
      return true;
    } catch (e) {
      onLog?.call('Không thể thêm service ${svc.uuid}: $e');
      return false;
    } finally {
      _serviceAddedCompleter = null;
    }
  }

  void _setupCallbacks() {
    BlePeripheral.setServiceAddedCallback((serviceId, error) {
      final c = _serviceAddedCompleter;
      if (c != null && !c.isCompleted) {
        c.complete(error);
      }
    });

    BlePeripheral.setAdvertisingStatusUpdateCallback((advertising, error) {
      _advertising = advertising;
      onAdvertisingChanged?.call(advertising);
      if (error != null) {
        onLog?.call('BLE Advertising status error: $error');
      }
    });

    BlePeripheral.setCharacteristicSubscriptionChangeCallback(
      (deviceId, characteristicId, isSubscribed, name) {
        onLog?.call(
          'BLE Central $deviceId ${isSubscribed ? "subscribed" : "unsubscribed"} $characteristicId',
        );
      },
    );

    BlePeripheral.setConnectionStateChangeCallback((deviceId, connected) {
      onLog?.call('BLE Central $deviceId ${connected ? "connected" : "disconnected"}');
    });
  }
}
