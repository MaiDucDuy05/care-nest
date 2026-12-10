import 'dart:async';
import 'dart:math';
import 'package:flutter/foundation.dart';
import '../models/device_config.dart';
import '../models/log_entry.dart';
import '../models/scenario_settings.dart';
import '../services/ble_peripheral_service.dart';
import '../services/config_storage.dart';
import '../services/tcp_client_service.dart';

class DeviceProvider extends ChangeNotifier {
  DeviceConfig? _config;
  DeviceStatus _status = DeviceStatus.offline;
  final List<LogEntry> _logs = [];
  bool _showSettings = true;
  int _nextLogId = 0;
  int _batteryLevel = 85;

  TcpClientService? _service;
  final BlePeripheralService _ble = BlePeripheralService();
  bool _bleAdvertising = false;
  StreamSubscription<ClientEvent>? _sub;
  Timer? _lkTimer;

  // Live Watch Display State
  int _currentHr = 75;
  int _currentSys = 120;
  int _currentDia = 80;
  double _currentOxy = 98.0;
  double _currentTemp = 36.6;
  String _lastActionStatus = 'Sẵn sàng kết nối';

  // Scenario and Auto Simulation
  ScenarioSettings _scenarioSettings = ScenarioSettings();
  bool _isAutoSimulating = false;
  Timer? _autoTimer;
  int _simulatedSteps = 1250;
  double _currentLat = 21.020414;
  double _currentLon = 105.791226;
  final Random _random = Random();

  DeviceProvider() {
    _ble.onLog = (msg) => _appendLog(LogDirection.sent, '[BLE] $msg');
    _ble.onAdvertisingChanged = (active) {
      _bleAdvertising = active;
      notifyListeners();
    };
    _loadScenarioSettings();
  }

  Future<void> _loadScenarioSettings() async {
    _scenarioSettings = await ConfigStorage().loadScenarioSettings();
    _currentLat = _scenarioSettings.normalLat;
    _currentLon = _scenarioSettings.normalLon;
    _batteryLevel = _scenarioSettings.normalBattery;
    _currentHr = _scenarioSettings.normalHr;
    _currentSys = _scenarioSettings.normalSys;
    _currentDia = _scenarioSettings.normalDia;
    _currentOxy = _scenarioSettings.normalOxy;
    _currentTemp = _scenarioSettings.normalTemp;
    notifyListeners();
  }

  Future<void> updateScenarioSettings(ScenarioSettings settings) async {
    _scenarioSettings = settings;
    await ConfigStorage().saveScenarioSettings(settings);
    if (_isAutoSimulating) {
      _stopAutoSimulate();
      _startAutoSimulate();
    }
    notifyListeners();
  }

  // Getters
  ScenarioSettings get scenarioSettings => _scenarioSettings;
  bool get isAutoSimulating => _isAutoSimulating;
  int get simulatedSteps => _simulatedSteps;

  int get currentHr => _currentHr;
  int get currentSys => _currentSys;
  int get currentDia => _currentDia;
  double get currentOxy => _currentOxy;
  double get currentTemp => _currentTemp;
  double get currentLat => _currentLat;
  double get currentLon => _currentLon;
  String get lastActionStatus => _lastActionStatus;

  DeviceConfig? get config => _config;
  DeviceStatus get status => _status;
  bool get bleAdvertising => _bleAdvertising;
  bool get canTransmit => _status == DeviceStatus.online || _bleAdvertising;
  List<LogEntry> get logs => List.unmodifiable(_logs);
  bool get showSettings => _showSettings;
  int get batteryLevel => _batteryLevel;

  void setBatteryLevel(int level) {
    _batteryLevel = level.clamp(0, 100);
    _lastActionStatus = 'Cập nhật pin: $_batteryLevel%';
    notifyListeners();
  }

  void applyConfig(DeviceConfig cfg) {
    _config = cfg;
    _logs.clear();
    _showSettings = false;
    _resetClient(cfg);
    notifyListeners();
  }

  Future<void> connect() async {
    if (_status == DeviceStatus.offline && _service != null) {
      _status = DeviceStatus.connecting;
      _lastActionStatus = 'Đang kết nối tới Gateway...';
      notifyListeners();
      await _service!.connect();
    }
  }

  void disconnect() {
    _stopAutoSimulate();
    _service?.disconnect();
    _lastActionStatus = 'Đã ngắt kết nối';
    notifyListeners();
  }

  void openSettings() {
    disconnect();
    _showSettings = true;
    notifyListeners();
  }

  void clearLogs() {
    _logs.clear();
    notifyListeners();
  }

  // --- Manual Packets ---
  void sendLogin() {
    if (_status == DeviceStatus.online) {
      _service?.sendLogin();
      _lastActionStatus = 'Gửi gói Login xác thực';
      notifyListeners();
    }
  }

  void sendSos() {
    if (_status == DeviceStatus.online) {
      _service?.sendSOS();
      _lastActionStatus = '🚨 PHÁT TÍN HIỆU CỨU HỘ SOS!';
      notifyListeners();
    }
  }

  void sendFall() {
    if (_status == DeviceStatus.online) {
      _service?.sendFall();
      _lastActionStatus = '🤸 PHÁT HIỆN CẢNH BÁO NGÃ!';
      notifyListeners();
    }
  }

  void sendLk({int steps = 0, int overturn = 0, int battery = 85}) {
    if (_status == DeviceStatus.online) {
      _batteryLevel = battery;
      _service?.sendLK(steps, overturn, battery);
    }
  }

  Future<void> toggleBleAdvertising() async {
    if (_bleAdvertising) {
      await _ble.stop();
      _lastActionStatus = 'Đã tắt phát sóng BLE Peripheral';
    } else {
      final name = 'CareNest-Watch-${_config?.deviceId.substring(0, (_config?.deviceId.length ?? 0) >= 4 ? 4 : 0) ?? "BLE"}';
      final ok = await _ble.start(localName: name);
      _lastActionStatus = ok
          ? 'Đang phát sóng BLE ($name)'
          : 'Không thể bật phát sóng BLE (kiểm tra Bluetooth máy)';
    }
    notifyListeners();
  }

  void sendBphrt({
    int high = 120,
    int low = 80,
    int hr = 72,
    int height = 170,
    int gender = 1,
    int age = 30,
    int weight = 65,
  }) {
    if (!canTransmit) return;
    _currentHr = hr;
    _currentSys = high;
    _currentDia = low;
    _lastActionStatus = 'Gửi BP: $high/$low, Tim: $hr bpm';
    if (_status == DeviceStatus.online) {
      _service?.sendBPHRT(high, low, hr, height, gender, age, weight);
    }
    if (_bleAdvertising) {
      unawaited(_ble.notifyBloodPressure(high, low, hr));
    }
    notifyListeners();
  }

  void sendOxygen({int type = 0, double oxy = 98.0}) {
    if (!canTransmit) return;
    _currentOxy = oxy;
    _lastActionStatus = 'Gửi SpO2: $oxy%';
    if (_status == DeviceStatus.online) {
      _service?.sendOxygen(type, oxy);
    }
    if (_bleAdvertising) {
      unawaited(_ble.notifySpo2(oxy.round(), _currentHr));
    }
    notifyListeners();
  }

  void sendBtemp2({int type = 0, double temp = 36.6}) {
    if (!canTransmit) return;
    _currentTemp = temp;
    _lastActionStatus = 'Gửi Thân nhiệt: $temp°C';
    if (_status == DeviceStatus.online) {
      _service?.sendBtemp2(type, temp);
    }
    if (_bleAdvertising) {
      unawaited(_ble.notifyTemperature(temp));
    }
    notifyListeners();
  }

  void sendUd({
    required double lat,
    required double lon,
    bool gpsFix = true,
    double speed = 0,
    double direction = 0,
    double altitude = 0,
    int satellites = 8,
    int gsmSignal = 74,
    int battery = 85,
    int steps = 0,
  }) {
    if (_status == DeviceStatus.online) {
      _currentLat = lat;
      _currentLon = lon;
      _lastActionStatus = 'Gửi GPS: ${lat.toStringAsFixed(4)}, ${lon.toStringAsFixed(4)}';
      _service?.sendUD(
        lat: lat,
        lon: lon,
        gpsFix: gpsFix,
        speed: speed,
        direction: direction,
        altitude: altitude,
        satellites: satellites,
        gsmSignal: gsmSignal,
        battery: battery,
        steps: steps,
      );
      notifyListeners();
    }
  }

  void sendPhbxOk() {
    if (_status == DeviceStatus.online) _service?.sendPhbx(1);
  }

  void sendPhbxFail() {
    if (_status == DeviceStatus.online) _service?.sendPhbx(0);
  }

  void sendRaw(String command) {
    if (_status == DeviceStatus.online) {
      _service?.sendRaw(command);
      _lastActionStatus = 'Gửi lệnh Raw: $command';
      notifyListeners();
    }
  }

  // --- 1-Click Quick Scenarios ---

  void sendNormalBatch() {
    if (!canTransmit) return;
    _currentHr = _scenarioSettings.normalHr;
    _currentSys = _scenarioSettings.normalSys;
    _currentDia = _scenarioSettings.normalDia;
    _currentOxy = _scenarioSettings.normalOxy;
    _currentTemp = _scenarioSettings.normalTemp;
    _currentLat = _scenarioSettings.normalLat;
    _currentLon = _scenarioSettings.normalLon;
    _batteryLevel = _scenarioSettings.normalBattery;
    _lastActionStatus = 'Đã gửi gói Bình thường toàn diện';

    sendBphrt(
      high: _scenarioSettings.normalSys,
      low: _scenarioSettings.normalDia,
      hr: _scenarioSettings.normalHr,
    );
    sendOxygen(oxy: _scenarioSettings.normalOxy);
    sendBtemp2(temp: _scenarioSettings.normalTemp);
    if (_status == DeviceStatus.online) {
      sendUd(
        lat: _scenarioSettings.normalLat,
        lon: _scenarioSettings.normalLon,
        battery: _batteryLevel,
        steps: _simulatedSteps,
      );
      sendLk(battery: _batteryLevel, steps: _simulatedSteps);
    }
    notifyListeners();
  }

  void sendScenarioLowOxygen() {
    if (!canTransmit) return;
    _currentOxy = _scenarioSettings.lowOxy;
    _lastActionStatus = '🫁 CẢNH BÁO: Tụt oxy SpO2 ${_scenarioSettings.lowOxy}%';
    sendOxygen(oxy: _scenarioSettings.lowOxy);
    notifyListeners();
  }

  void sendScenarioHighFever() {
    if (!canTransmit) return;
    _currentTemp = _scenarioSettings.highTemp;
    _lastActionStatus = '🌡️ CẢNH BÁO: Sốt cao ${_scenarioSettings.highTemp}°C';
    sendBtemp2(temp: _scenarioSettings.highTemp);
    notifyListeners();
  }

  void sendScenarioHypothermia() {
    if (!canTransmit) return;
    _currentTemp = _scenarioSettings.lowTemp;
    _lastActionStatus = '🥶 CẢNH BÁO: Hạ thân nhiệt ${_scenarioSettings.lowTemp}°C';
    sendBtemp2(temp: _scenarioSettings.lowTemp);
    notifyListeners();
  }

  void sendScenarioTachycardia() {
    if (!canTransmit) return;
    _currentHr = _scenarioSettings.highHr;
    _lastActionStatus = '💓 CẢNH BÁO: Tim đập nhanh ${_scenarioSettings.highHr} bpm';
    sendBphrt(
      hr: _scenarioSettings.highHr,
      high: _scenarioSettings.normalSys,
      low: _scenarioSettings.normalDia,
    );
    notifyListeners();
  }

  void sendScenarioBradycardia() {
    if (!canTransmit) return;
    _currentHr = _scenarioSettings.lowHr;
    _lastActionStatus = '💔 CẢNH BÁO: Tim đập chậm ${_scenarioSettings.lowHr} bpm';
    sendBphrt(
      hr: _scenarioSettings.lowHr,
      high: _scenarioSettings.normalSys,
      low: _scenarioSettings.normalDia,
    );
    notifyListeners();
  }

  void sendScenarioHypertension() {
    if (!canTransmit) return;
    _currentSys = _scenarioSettings.highSys;
    _currentDia = _scenarioSettings.highDia;
    _lastActionStatus = '🩸 CẢNH BÁO: Huyết áp cao ${_scenarioSettings.highSys}/${_scenarioSettings.highDia}';
    sendBphrt(
      high: _scenarioSettings.highSys,
      low: _scenarioSettings.highDia,
      hr: _currentHr,
    );
    notifyListeners();
  }

  void sendScenarioHypotension() {
    if (!canTransmit) return;
    _currentSys = _scenarioSettings.lowSys;
    _currentDia = _scenarioSettings.lowDia;
    _lastActionStatus = '📉 CẢNH BÁO: Huyết áp thấp ${_scenarioSettings.lowSys}/${_scenarioSettings.lowDia}';
    sendBphrt(
      high: _scenarioSettings.lowSys,
      low: _scenarioSettings.lowDia,
      hr: _currentHr,
    );
    notifyListeners();
  }

  void sendScenarioLowBattery() {
    if (_status != DeviceStatus.online) return;
    setBatteryLevel(_scenarioSettings.lowBattery);
    _lastActionStatus = '🔋 CẢNH BÁO: Pin yếu ${_scenarioSettings.lowBattery}%';
    sendLk(battery: _scenarioSettings.lowBattery, steps: _simulatedSteps);
    notifyListeners();
  }

  void sendScenarioGeofenceBreach() {
    if (_status != DeviceStatus.online) return;
    _currentLat = _scenarioSettings.alertLat;
    _currentLon = _scenarioSettings.alertLon;
    _lastActionStatus = '📍 CẢNH BÁO: Rời vùng an toàn (Sân bay Nội Bài)';
    sendUd(
      lat: _scenarioSettings.alertLat,
      lon: _scenarioSettings.alertLon,
      speed: 35.0,
      battery: _batteryLevel,
      steps: _simulatedSteps,
    );
    notifyListeners();
  }

  // --- Auto Simulation ---

  void toggleAutoSimulation() {
    if (_isAutoSimulating) {
      _stopAutoSimulate();
    } else {
      if (!canTransmit) return;
      _startAutoSimulate();
    }
    notifyListeners();
  }

  void _startAutoSimulate() {
    _isAutoSimulating = true;
    _lastActionStatus = 'Bắt đầu giả lập tự động (${_scenarioSettings.autoIntervalSeconds}s)';
    _runAutoSimulateTick();
    _autoTimer = Timer.periodic(
      Duration(seconds: _scenarioSettings.autoIntervalSeconds),
      (_) => _runAutoSimulateTick(),
    );
  }

  void _stopAutoSimulate() {
    _autoTimer?.cancel();
    _autoTimer = null;
    _isAutoSimulating = false;
    _lastActionStatus = 'Đã dừng giả lập tự động';
  }

  void _runAutoSimulateTick() {
    if (!canTransmit) {
      _stopAutoSimulate();
      notifyListeners();
      return;
    }

    final hrJitter = _random.nextInt(7) - 3;
    final hr = (_scenarioSettings.normalHr + hrJitter).clamp(40, 190);

    final oxyJitter = (_random.nextDouble() * 1.0) - 0.5;
    final oxy = double.parse(
        (_scenarioSettings.normalOxy + oxyJitter).clamp(80.0, 100.0).toStringAsFixed(1));

    final tempJitter = (_random.nextDouble() * 0.4) - 0.2;
    final temp = double.parse(
        (_scenarioSettings.normalTemp + tempJitter).clamp(34.0, 41.0).toStringAsFixed(1));

    _simulatedSteps += _random.nextInt(10) + 2;

    if (_scenarioSettings.autoSimulateRandomWalk) {
      final dLat = (_random.nextDouble() - 0.5) * 0.0002;
      final dLon = (_random.nextDouble() - 0.5) * 0.0002;
      _currentLat += dLat;
      _currentLon += dLon;
    }

    _currentHr = hr;
    _currentOxy = oxy;
    _currentTemp = temp;
    _lastActionStatus = 'Tự động gửi: HR $hr, SpO2 $oxy%, $temp°C, $_simulatedSteps steps';

    sendBphrt(
      high: _scenarioSettings.normalSys,
      low: _scenarioSettings.normalDia,
      hr: hr,
    );
    sendOxygen(oxy: oxy);
    sendBtemp2(temp: temp);
    sendUd(
      lat: _currentLat,
      lon: _currentLon,
      battery: _batteryLevel,
      steps: _simulatedSteps,
      speed: _scenarioSettings.autoSimulateRandomWalk ? 3.5 : 0.0,
    );
    sendLk(battery: _batteryLevel, steps: _simulatedSteps);
    notifyListeners();
  }

  void _resetClient(DeviceConfig cfg) {
    _stopAutoSimulate();
    _sub?.cancel();
    _service?.dispose();
    _service = TcpClientService(
      host: cfg.host,
      port: cfg.port,
      deviceId: cfg.deviceId,
    );
    _sub = _service!.events.listen(_onEvent);
  }

  void _onEvent(ClientEvent e) {
    switch (e) {
      case Connected():
        _status = DeviceStatus.online;
        _appendLog(LogDirection.sent, '[connected]');
        _lastActionStatus = 'Kết nối thành công (Online)';
        _service?.sendLogin();
        _service?.sendLK(0, 0, _batteryLevel);
        _lkTimer = Timer.periodic(const Duration(minutes: 1), (_) {
          if (_status == DeviceStatus.online) _service?.sendLK(0, 0, _batteryLevel);
        });
        notifyListeners();
      case Disconnected(:final reason):
        _stopAutoSimulate();
        _lkTimer?.cancel();
        _lkTimer = null;
        _status = DeviceStatus.offline;
        _lastActionStatus = 'Mất kết nối: $reason';
        _appendLog(LogDirection.alert, '[disconnected: $reason]');
        notifyListeners();
      case Sent(:final raw):
        _appendLog(LogDirection.sent, raw);
      case Received(:final command, :final raw):
        _appendLog(LogDirection.received, raw);
        _lastActionStatus = 'Nhận lệnh từ Gateway: $command';
        const echoCommands = {
          'RESET', 'POWEROFF', 'SILENCETIME2', 'WALKTIME',
          'FALLDOWN', 'LSSET', 'hrtstart', 'BTTIMESET', 'BTWARNSET',
          'bodytemp', 'bodytemp2', 'profile', 'FLOWER', 'FACTORY',
          'MESSAGE', 'TKQ', 'TKQ2', 'SCHEDULE', 'REMIND', 'FIND',
          'SLEEPTIME', 'CR', 'REMOVE', 'REMOVESMS', 'LOWBAT', 'SOSSMS',
          'CENTER', 'ZONE', 'LANG', 'SOS', 'MONITOR', 'UPLOAD',
        };
        if (echoCommands.contains(command)) {
          _service?.sendEcho(command);
        } else if (command == 'VERNO') {
          _service?.sendVERNO();
        } else if (command == 'phbx') {
          _service?.sendPhbx(1);
        }
        notifyListeners();
      case ParseError(:final raw):
        _appendLog(LogDirection.alert, '[parse error] $raw');
      case ErrorEvent(:final message):
        _appendLog(LogDirection.alert, '[error] $message');
    }
  }

  void _appendLog(LogDirection dir, String raw) {
    if (_logs.length >= 500) _logs.removeAt(0);
    _logs.add(LogEntry(
      id: _nextLogId++,
      ts: formatTimestamp(DateTime.now()),
      direction: dir,
      raw: raw,
    ));
    notifyListeners();
  }

  @override
  void dispose() {
    _stopAutoSimulate();
    _lkTimer?.cancel();
    _sub?.cancel();
    _service?.dispose();
    unawaited(_ble.stop());
    super.dispose();
  }
}
