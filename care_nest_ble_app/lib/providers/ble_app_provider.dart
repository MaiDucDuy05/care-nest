import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/sync_config.dart';
import '../models/sync_log_entry.dart';
import '../models/vital_reading.dart';
import '../services/ble_scanner_service.dart';
import '../services/carenest_sync_service.dart';

class BleAppProvider extends ChangeNotifier {
  final BleScannerService _scanner = BleScannerService();
  final CareNestSyncService _sync = CareNestSyncService();

  final List<StreamSubscription<dynamic>> _subs = [];
  final List<SyncLogEntry> _logs = [];
  List<DiscoveredBleDevice> _devices = [];

  SyncConfig _config = const SyncConfig();
  bool _isScanning = false;
  bool _onlyHealthDevices = false;
  String? _connectedDeviceId;

  int? latestHeartRate;
  int? latestSystolic;
  int? latestDiastolic;
  int? latestSpo2;
  double? latestTemperature;
  VitalReading? lastReading;

  SyncConfig get config => _config;
  bool get isScanning => _isScanning;
  bool get onlyHealthDevices => _onlyHealthDevices;
  String? get connectedDeviceId => _connectedDeviceId;
  bool get preferNotify => _scanner.preferNotify;
  List<SyncLogEntry> get logs => List.unmodifiable(_logs);
  List<DiscoveredBleDevice> get devices => _onlyHealthDevices
      ? _devices.where((d) => d.hasHealthService).toList()
      : _devices;

  BleAppProvider() {
    _loadConfig();
    _subs.add(_scanner.devicesStream.listen((list) {
      _devices = list;
      notifyListeners();
    }));
    _subs.add(_scanner.connectedDeviceStream.listen((id) {
      _connectedDeviceId = id;
      notifyListeners();
    }));
    _subs.add(_scanner.statusStream.listen((msg) {
      _addLog(LogDirection.info, msg);
    }));
    _subs.add(_scanner.readingsStream.listen(_handleIncomingReading));
  }

  Future<void> _loadConfig() async {
    final prefs = await SharedPreferences.getInstance();
    final modeIndex = prefs.getInt('sync_mode') ?? 0;
    _config = SyncConfig(
      deviceImei: prefs.getString('device_imei') ?? '1234567890',
      mode: SyncTransportMode.values[modeIndex.clamp(0, SyncTransportMode.values.length - 1)],
      tcpHost: prefs.getString('tcp_host') ?? '127.0.0.1',
      tcpPort: prefs.getInt('tcp_port') ?? 18800,
      apiBaseUrl: prefs.getString('api_base_url') ?? 'http://127.0.0.1:8080/api/v1',
      jwtToken: prefs.getString('jwt_token') ?? '',
      autoSync: prefs.getBool('auto_sync') ?? true,
    );
    notifyListeners();
  }

  Future<void> updateConfig(SyncConfig updated) async {
    _config = updated;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('device_imei', updated.deviceImei);
    await prefs.setInt('sync_mode', updated.mode.index);
    await prefs.setString('tcp_host', updated.tcpHost);
    await prefs.setInt('tcp_port', updated.tcpPort);
    await prefs.setString('api_base_url', updated.apiBaseUrl);
    await prefs.setString('jwt_token', updated.jwtToken);
    await prefs.setBool('auto_sync', updated.autoSync);
    _addLog(LogDirection.info, 'Saved config (${updated.mode.name}, IMEI: ${updated.deviceImei})');
  }

  void setOnlyHealthDevices(bool value) {
    _onlyHealthDevices = value;
    notifyListeners();
  }

  Future<void> toggleScan() async {
    if (_isScanning) {
      await _scanner.stopScan();
      _isScanning = false;
      _addLog(LogDirection.info, 'Stopped BLE scan');
    } else {
      _isScanning = true;
      notifyListeners();
      await _scanner.startScan();
    }
    notifyListeners();
  }

  Future<void> connectDevice(DiscoveredBleDevice device) async {
    _isScanning = false;
    notifyListeners();
    try {
      await _scanner.connectAndSubscribe(device);
    } catch (e) {
      _addLog(LogDirection.error, 'BLE connect failed: $e');
    }
  }

  Future<void> disconnectDevice() async {
    await _scanner.disconnect();
  }

  Future<void> toggleBleSubMode() async {
    await _scanner.toggleSubscriptionMode();
    notifyListeners();
  }

  Future<void> triggerSos() async {
    _addLog(LogDirection.txServer, 'Sending SOS alert for IMEI ${_config.deviceImei}...');
    final res = await _sync.sendSos(_config);
    _addLog(
      res.ok ? LogDirection.ack : LogDirection.error,
      '${res.transportSummary}${res.responseNote != null ? ' -> ${res.responseNote}' : ''}',
    );
  }

  Future<void> syncLastReadingNow() async {
    if (lastReading == null) return;
    await _syncReading(lastReading!);
  }

  Future<void> _handleIncomingReading(VitalReading reading) async {
    lastReading = reading;
    if (reading.heartRate != null) latestHeartRate = reading.heartRate;
    if (reading.systolic != null) latestSystolic = reading.systolic;
    if (reading.diastolic != null) latestDiastolic = reading.diastolic;
    if (reading.spo2 != null) latestSpo2 = reading.spo2;
    if (reading.temperature != null) latestTemperature = reading.temperature;

    _addLog(
      LogDirection.bleRx,
      '[${reading.protocol}] HEX: ${reading.rawHex} => ${reading.summary}',
    );
    notifyListeners();

    if (_config.autoSync) {
      await _syncReading(reading);
    }
  }

  Future<void> _syncReading(VitalReading reading) async {
    final res = await _sync.syncReading(reading, _config);
    _addLog(
      res.ok ? LogDirection.txServer : LogDirection.error,
      '${res.transportSummary}${res.responseNote != null ? ' (${res.responseNote})' : ''}',
    );
  }

  void clearLogs() {
    _logs.clear();
    notifyListeners();
  }

  void _addLog(LogDirection direction, String message) {
    _logs.insert(
      0,
      SyncLogEntry(timestamp: DateTime.now(), direction: direction, message: message),
    );
    if (_logs.length > 150) {
      _logs.removeRange(150, _logs.length);
    }
    notifyListeners();
  }

  @override
  void dispose() {
    for (final s in _subs) {
      s.cancel();
    }
    _scanner.dispose();
    super.dispose();
  }
}
