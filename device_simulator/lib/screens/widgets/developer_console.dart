import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/log_entry.dart';
import '../../providers/device_provider.dart';
import 'log_panel.dart';
import 'scenario_settings_dialog.dart';

class DeveloperConsole extends StatefulWidget {
  const DeveloperConsole({super.key});

  @override
  State<DeveloperConsole> createState() => _DeveloperConsoleState();
}

class _DeveloperConsoleState extends State<DeveloperConsole> {
  int _selectedTab = 0; // 0: Quick Presets, 1: Manual Commands

  // Manual command controllers
  final _rawCmd = TextEditingController(text: 'LK,0,0,85');
  final _bpHigh = TextEditingController(text: '120');
  final _bpLow = TextEditingController(text: '80');
  final _bpHr = TextEditingController(text: '72');
  final _bpHeight = TextEditingController(text: '170');
  final _bpGender = TextEditingController(text: '1');
  final _bpAge = TextEditingController(text: '30');
  final _bpWeight = TextEditingController(text: '65');
  final _oxType = TextEditingController(text: '0');
  final _oxOxy = TextEditingController(text: '98.0');
  final _tmpType = TextEditingController(text: '0');
  final _tmpTemp = TextEditingController(text: '36.6');
  final _ryimeiImei = TextEditingController(text: '355913786386594');
  final _udLat = TextEditingController(text: '21.020414');
  final _udLon = TextEditingController(text: '105.791226');
  final _udFix = TextEditingController(text: 'A');
  final _udSpeed = TextEditingController(text: '0');
  final _udDir = TextEditingController(text: '0');
  final _udAlt = TextEditingController(text: '0');
  final _udSats = TextEditingController(text: '8');
  final _udGsm = TextEditingController(text: '74');
  final _udBattery = TextEditingController(text: '85');
  final _udSteps = TextEditingController(text: '0');

  @override
  void dispose() {
    for (final c in [
      _rawCmd, _bpHigh, _bpLow, _bpHr, _bpHeight, _bpGender, _bpAge, _bpWeight,
      _oxType, _oxOxy, _tmpType, _tmpTemp, _ryimeiImei,
      _udLat, _udLon, _udFix, _udSpeed, _udDir, _udAlt, _udSats, _udGsm, _udBattery, _udSteps,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  void _showError(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(msg), duration: const Duration(seconds: 2)),
    );
  }

  int? _parseInt(TextEditingController c, String label) {
    final v = int.tryParse(c.text.trim());
    if (v == null) _showError('$label must be an integer');
    return v;
  }

  double? _parseDouble(TextEditingController c, String label) {
    final v = double.tryParse(c.text.trim());
    if (v == null) _showError('$label must be a number');
    return v;
  }

  void _openScenarioSettings(DeviceProvider p) {
    showDialog<void>(
      context: context,
      builder: (ctx) => ScenarioSettingsDialog(
        initialSettings: p.scenarioSettings,
        onSave: (updated) {
          p.updateScenarioSettings(updated);
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Đã lưu cài đặt kịch bản!'),
              duration: Duration(seconds: 2),
            ),
          );
        },
      ),
    );
  }

  void _showParamDialog({
    required String title,
    required List<_Field> fields,
    required VoidCallback onSend,
  }) {
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF161B22),
        title: Text(title, style: const TextStyle(fontFamily: 'monospace', fontSize: 14)),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: fields
                .map(
                  (f) => Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: TextField(
                      controller: f.controller,
                      style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
                      decoration: InputDecoration(
                        labelText: f.label,
                        border: const OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                  ),
                )
                .toList(),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Hủy'),
          ),
          FilledButton(
            onPressed: () {
              onSend();
              Navigator.pop(context);
            },
            child: const Text('Gửi'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final p = context.watch<DeviceProvider>();
    final online = p.status == DeviceStatus.online;
    final canTx = p.canTransmit;
    final offline = p.status == DeviceStatus.offline;
    final s = p.scenarioSettings;

    return Container(
      color: const Color(0xFF0D1117),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // 1. Top Controls Bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            color: const Color(0xFF161B22),
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                _HeaderBtn(
                  'Connect',
                  offline ? p.connect : null,
                  color: const Color(0xFF238636),
                ),
                _HeaderBtn('Disconnect', !offline ? p.disconnect : null),
                _HeaderBtn(
                  p.bleAdvertising ? 'Stop BLE' : 'Start BLE',
                  p.toggleBleAdvertising,
                  color: p.bleAdvertising ? const Color(0xFFDA3633) : const Color(0xFF0E7490),
                ),
                _HeaderBtn('Clear Log', p.clearLogs),
                _HeaderBtn('Device Setup', p.openSettings),
                OutlinedButton.icon(
                  onPressed: () => _openScenarioSettings(p),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: const Color(0xFF58A6FF),
                    side: const BorderSide(color: Color(0xFF388BFD)),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                  ),
                  icon: const Icon(Icons.tune, size: 14),
                  label: const Text('Cấu hình Kịch bản'),
                ),
                // Auto Mode Toggle Box
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: p.isAutoSimulating
                        ? const Color(0xFF1F6FEB).withOpacity(0.2)
                        : const Color(0xFF21262D),
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(
                      color: p.isAutoSimulating
                          ? const Color(0xFF58A6FF)
                          : const Color(0xFF30363D),
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        p.isAutoSimulating ? Icons.autorenew : Icons.play_disabled,
                        size: 14,
                        color: p.isAutoSimulating ? const Color(0xFF58A6FF) : Colors.grey,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        p.isAutoSimulating
                            ? 'Auto (${s.autoIntervalSeconds}s): ON'
                            : 'Auto: OFF',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                          color: p.isAutoSimulating ? const Color(0xFF58A6FF) : Colors.grey,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Switch(
                        value: p.isAutoSimulating,
                        onChanged: canTx ? (_) => p.toggleAutoSimulation() : null,
                        activeColor: const Color(0xFF58A6FF),
                        materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // 2. Tab Switcher
          Container(
            color: const Color(0xFF161B22),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            child: Wrap(
              spacing: 8,
              runSpacing: 6,
              crossAxisAlignment: WrapCrossAlignment.center,
              alignment: WrapAlignment.spaceBetween,
              children: [
                _TabPill(
                  label: '⚡ Kịch bản Test 1-Chạm (Presets)',
                  selected: _selectedTab == 0,
                  onTap: () => setState(() => _selectedTab = 0),
                ),
                _TabPill(
                  label: '🛠️ Lệnh Thủ công (Manual Raw)',
                  selected: _selectedTab == 1,
                  onTap: () => setState(() => _selectedTab = 1),
                ),
                Text(
                  '${p.logs.length} gói tin',
                  style: const TextStyle(
                    fontSize: 11,
                    color: Color(0xFF8B949E),
                    fontFamily: 'monospace',
                  ),
                ),
              ],
            ),
          ),

          // 3. Actions Grid / Buttons
          Container(
            padding: const EdgeInsets.all(12),
            color: const Color(0xFF161B22),
            child: _selectedTab == 0
                ? Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      _PresetBtn(
                        label: '🟢 Khỏe mạnh (Bình thường)',
                        tooltip: 'Gửi đồng thời: HR ${s.normalHr}, BP ${s.normalSys}/${s.normalDia}, SpO2 ${s.normalOxy}%, ${s.normalTemp}°C, GPS nhà, Pin ${s.normalBattery}%',
                        color: const Color(0xFF238636),
                        onPressed: canTx ? p.sendNormalBatch : null,
                      ),
                      _PresetBtn(
                        label: '🚨 SOS Khẩn cấp',
                        tooltip: 'Bắn gói tin cứu hộ SOS khẩn cấp [3G*ID*0003*SOS]',
                        color: const Color(0xFFDA3633),
                        onPressed: online ? p.sendSos : null,
                      ),
                      _PresetBtn(
                        label: '🤸 Báo Ngã (Fall)',
                        tooltip: 'Bắn cảm biến té ngã [3G*ID*0004*fall]',
                        color: const Color(0xFFD29922),
                        onPressed: online ? p.sendFall : null,
                      ),
                      _PresetBtn(
                        label: '🫁 Tụt Oxy (${s.lowOxy}%)',
                        tooltip: 'Cảnh báo suy hô hấp: SpO2 < 92%',
                        color: const Color(0xFF8957E5),
                        onPressed: canTx ? p.sendScenarioLowOxygen : null,
                      ),
                      _PresetBtn(
                        label: '🌡️ Sốt cao (${s.highTemp}°C)',
                        tooltip: 'Cảnh báo sốt cao: Thân nhiệt >= 38.5°C',
                        color: const Color(0xFFE36209),
                        onPressed: canTx ? p.sendScenarioHighFever : null,
                      ),
                      _PresetBtn(
                        label: '🥶 Hạ nhiệt (${s.lowTemp}°C)',
                        tooltip: 'Cảnh báo hạ thân nhiệt: Thân nhiệt < 35.0°C',
                        color: const Color(0xFF0075CA),
                        onPressed: canTx ? p.sendScenarioHypothermia : null,
                      ),
                      _PresetBtn(
                        label: '💓 Tim nhanh (${s.highHr} bpm)',
                        tooltip: 'Cảnh báo tim nhanh: HR > 120 bpm',
                        color: const Color(0xFFD03592),
                        onPressed: canTx ? p.sendScenarioTachycardia : null,
                      ),
                      _PresetBtn(
                        label: '💔 Tim chậm (${s.lowHr} bpm)',
                        tooltip: 'Cảnh báo tim chậm: HR < 50 bpm',
                        color: const Color(0xFF6E40C9),
                        onPressed: canTx ? p.sendScenarioBradycardia : null,
                      ),
                      _PresetBtn(
                        label: '🩸 H.Áp cao (${s.highSys}/${s.highDia})',
                        tooltip: 'Cảnh báo tăng huyết áp kịch phát (>=180/120)',
                        color: const Color(0xFFB62324),
                        onPressed: canTx ? p.sendScenarioHypertension : null,
                      ),
                      _PresetBtn(
                        label: '📉 H.Áp thấp (${s.lowSys}/${s.lowDia})',
                        tooltip: 'Cảnh báo tụt huyết áp (<90/60)',
                        color: const Color(0xFF9E6A03),
                        onPressed: canTx ? p.sendScenarioHypotension : null,
                      ),
                      _PresetBtn(
                        label: '📍 Rời vùng an toàn (GPS)',
                        tooltip: 'Bắn toạ độ ngoài vùng Geofence (Sân bay Nội Bài)',
                        color: const Color(0xFF1F6FEB),
                        onPressed: online ? p.sendScenarioGeofenceBreach : null,
                      ),
                      _PresetBtn(
                        label: '🔋 Pin yếu (${s.lowBattery}%)',
                        tooltip: 'Cảnh báo cạn pin: Pin 10%',
                        color: const Color(0xFF5A5A5A),
                        onPressed: online ? p.sendScenarioLowBattery : null,
                      ),
                      _PresetBtn(
                        label: '🔑 Login Packet',
                        tooltip: 'Gửi gói login kích hoạt thiết bị với Gateway',
                        color: const Color(0xFF30363D),
                        onPressed: online ? p.sendLogin : null,
                      ),
                    ],
                  )
                : Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      _PresetBtn(
                        label: 'Raw Command',
                        color: const Color(0xFF21262D),
                        onPressed: online
                            ? () => _showParamDialog(
                                  title: 'Raw Command',
                                  fields: [_Field('Command', _rawCmd)],
                                  onSend: () {
                                    final cmd = _rawCmd.text.trim();
                                    if (cmd.isNotEmpty) p.sendRaw(cmd);
                                  },
                                )
                            : null,
                      ),
                      _PresetBtn(
                        label: 'BPHRT Dialog',
                        color: const Color(0xFF21262D),
                        onPressed: canTx
                            ? () => _showParamDialog(
                                  title: 'BPHRT',
                                  fields: [
                                    _Field('High', _bpHigh),
                                    _Field('Low', _bpLow),
                                    _Field('HR', _bpHr),
                                    _Field('Height', _bpHeight),
                                    _Field('Gender', _bpGender),
                                    _Field('Age', _bpAge),
                                    _Field('Weight', _bpWeight),
                                  ],
                                  onSend: () {
                                    final vals = [
                                      _parseInt(_bpHigh, 'High'),
                                      _parseInt(_bpLow, 'Low'),
                                      _parseInt(_bpHr, 'HR'),
                                      _parseInt(_bpHeight, 'Height'),
                                      _parseInt(_bpGender, 'Gender'),
                                      _parseInt(_bpAge, 'Age'),
                                      _parseInt(_bpWeight, 'Weight'),
                                    ];
                                    if (vals.every((v) => v != null)) {
                                      p.sendBphrt(
                                        high: vals[0]!, low: vals[1]!, hr: vals[2]!,
                                        height: vals[3]!, gender: vals[4]!,
                                        age: vals[5]!, weight: vals[6]!,
                                      );
                                    }
                                  },
                                )
                            : null,
                      ),
                      _PresetBtn(
                        label: 'Oxygen Dialog',
                        color: const Color(0xFF21262D),
                        onPressed: canTx
                            ? () => _showParamDialog(
                                  title: 'Oxygen',
                                  fields: [_Field('type', _oxType), _Field('oxy', _oxOxy)],
                                  onSend: () {
                                    final t = _parseInt(_oxType, 'type');
                                    final o = _parseDouble(_oxOxy, 'oxy');
                                    if (t != null && o != null) p.sendOxygen(type: t, oxy: o);
                                  },
                                )
                            : null,
                      ),
                      _PresetBtn(
                        label: 'Btemp2 Dialog',
                        color: const Color(0xFF21262D),
                        onPressed: canTx
                            ? () => _showParamDialog(
                                  title: 'Btemp2',
                                  fields: [_Field('Type', _tmpType), _Field('Temp', _tmpTemp)],
                                  onSend: () {
                                    final t = _parseInt(_tmpType, 'Type');
                                    final temp = _parseDouble(_tmpTemp, 'Temp');
                                    if (t != null && temp != null) p.sendBtemp2(type: t, temp: temp);
                                  },
                                )
                            : null,
                      ),
                      _PresetBtn(
                        label: 'UD GPS Dialog',
                        color: const Color(0xFF21262D),
                        onPressed: online
                            ? () => _showParamDialog(
                                  title: 'UD GPS',
                                  fields: [
                                    _Field('lat', _udLat),
                                    _Field('lon', _udLon),
                                    _Field('gpsFix (A/V)', _udFix),
                                    _Field('speed', _udSpeed),
                                    _Field('direction', _udDir),
                                    _Field('altitude', _udAlt),
                                    _Field('satellites', _udSats),
                                    _Field('gsmSignal', _udGsm),
                                    _Field('battery', _udBattery),
                                    _Field('steps', _udSteps),
                                  ],
                                  onSend: () {
                                    final lat = _parseDouble(_udLat, 'lat');
                                    final lon = _parseDouble(_udLon, 'lon');
                                    final speed = _parseDouble(_udSpeed, 'speed') ?? 0;
                                    final dir = _parseDouble(_udDir, 'direction') ?? 0;
                                    final alt = _parseDouble(_udAlt, 'altitude') ?? 0;
                                    final sats = _parseInt(_udSats, 'satellites') ?? 0;
                                    final gsm = _parseInt(_udGsm, 'gsmSignal') ?? 74;
                                    final bat = _parseInt(_udBattery, 'battery') ?? 85;
                                    final steps = _parseInt(_udSteps, 'steps') ?? 0;
                                    final fix = _udFix.text.trim().toUpperCase() == 'A';
                                    if (lat != null && lon != null) {
                                      p.sendUd(
                                        lat: lat, lon: lon, gpsFix: fix,
                                        speed: speed, direction: dir, altitude: alt,
                                        satellites: sats, gsmSignal: gsm,
                                        battery: bat, steps: steps,
                                      );
                                    }
                                  },
                                )
                            : null,
                      ),
                      _PresetBtn(
                        label: 'phbx:1',
                        color: const Color(0xFF21262D),
                        onPressed: online ? p.sendPhbxOk : null,
                      ),
                      _PresetBtn(
                        label: 'phbx:0',
                        color: const Color(0xFF21262D),
                        onPressed: online ? p.sendPhbxFail : null,
                      ),
                    ],
                  ),
          ),

          const Divider(height: 1, color: Color(0xFF30363D)),

          // 4. Live Packet Terminal (LogPanel)
          const Expanded(
            child: LogPanel(),
          ),
        ],
      ),
    );
  }
}

class _TabPill extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _TabPill({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(6),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
        decoration: BoxDecoration(
          color: selected ? const Color(0xFF21262D) : Colors.transparent,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(
            color: selected ? const Color(0xFF58A6FF) : const Color(0xFF30363D),
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11.5,
            fontWeight: selected ? FontWeight.bold : FontWeight.normal,
            color: selected ? Colors.white : Colors.grey,
          ),
        ),
      ),
    );
  }
}

class _PresetBtn extends StatelessWidget {
  final String label;
  final String? tooltip;
  final Color color;
  final VoidCallback? onPressed;

  const _PresetBtn({
    required this.label,
    this.tooltip,
    required this.color,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    final enabled = onPressed != null;
    final btn = ElevatedButton(
      onPressed: onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: enabled ? color : const Color(0xFF21262D),
        foregroundColor: enabled ? Colors.white : Colors.grey,
        elevation: enabled ? 2 : 0,
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
        minimumSize: const Size(60, 32),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
        textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
      ),
      child: Text(label),
    );

    if (tooltip != null) {
      return Tooltip(message: tooltip!, child: btn);
    }
    return btn;
  }
}

class _HeaderBtn extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final Color? color;

  const _HeaderBtn(this.label, this.onPressed, {this.color});

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        backgroundColor: color,
        foregroundColor: color != null ? Colors.white : null,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        minimumSize: const Size(50, 32),
        textStyle: const TextStyle(fontFamily: 'monospace', fontSize: 11),
      ),
      child: Text(label),
    );
  }
}

class _Field {
  final String label;
  final TextEditingController controller;
  const _Field(this.label, this.controller);
}
