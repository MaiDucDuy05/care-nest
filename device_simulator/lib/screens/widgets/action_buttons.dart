import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/log_entry.dart';
import '../../providers/device_provider.dart';
import 'scenario_settings_dialog.dart';

class ActionButtons extends StatefulWidget {
  const ActionButtons({super.key});

  @override
  State<ActionButtons> createState() => _ActionButtonsState();
}

class _ActionButtonsState extends State<ActionButtons> {
  int _selectedTab = 0; // 0: Kịch bản test nhanh, 1: Lệnh thủ công

  final _rawCmd = TextEditingController(text: 'LK,0,0,85');
  // BPHRT
  final _bpHigh = TextEditingController(text: '120');
  final _bpLow = TextEditingController(text: '80');
  final _bpHr = TextEditingController(text: '72');
  final _bpHeight = TextEditingController(text: '170');
  final _bpGender = TextEditingController(text: '1');
  final _bpAge = TextEditingController(text: '30');
  final _bpWeight = TextEditingController(text: '65');
  // Oxygen
  final _oxType = TextEditingController(text: '0');
  final _oxOxy = TextEditingController(text: '98.0');
  // Btemp2
  final _tmpType = TextEditingController(text: '0');
  final _tmpTemp = TextEditingController(text: '36.6');
  // RYIMEI
  final _ryimeiImei = TextEditingController(text: '355913786386594');
  // UD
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
      _rawCmd,
      _bpHigh, _bpLow, _bpHr, _bpHeight, _bpGender, _bpAge, _bpWeight,
      _oxType, _oxOxy, _tmpType, _tmpTemp,
      _ryimeiImei,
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

  void _showBatteryPopup(BuildContext btnCtx, DeviceProvider p) {
    final box = btnCtx.findRenderObject()! as RenderBox;
    final offset = box.localToGlobal(Offset.zero);
    final size = box.size;
    final screenWidth = MediaQuery.of(btnCtx).size.width;

    showMenu<void>(
      context: btnCtx,
      elevation: 4,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      position: RelativeRect.fromLTRB(
        offset.dx,
        offset.dy,
        screenWidth - (offset.dx + size.width),
        0,
      ),
      items: [
        _BatteryMenuItem(
          initialValue: p.batteryLevel.toDouble(),
          onSet: (v) => p.setBatteryLevel(v),
        ),
      ],
    );
  }

  void _showParamDialog({
    required String title,
    required List<_Field> fields,
    required VoidCallback onSend,
  }) {
    showDialog<void>(
      context: context,
      builder: (ctx) => _ParamDialog(
        title: title,
        fields: fields,
        onSend: () {
          onSend();
          Navigator.pop(ctx);
        },
      ),
    );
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
              content: Text('Đã lưu cài đặt kịch bản & tự động gửi!'),
              duration: Duration(seconds: 2),
            ),
          );
        },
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
      color: const Color(0xFF161B22),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Row 1: Connection & Main Controls & Auto Toggle
          Row(
            children: [
              Wrap(
                spacing: 8,
                children: [
                  _Btn(
                    'Connect',
                    offline ? p.connect : null,
                    color: const Color(0xFF238636),
                  ),
                  _Btn('Disconnect', !offline ? p.disconnect : null),
                  _Btn(
                    p.bleAdvertising ? 'Stop BLE' : 'Start BLE',
                    p.toggleBleAdvertising,
                    color: p.bleAdvertising ? const Color(0xFFDA3633) : const Color(0xFF0E7490),
                  ),
                  _Btn('Clear Log', p.clearLogs),
                  _Btn('Device Config', p.openSettings),
                ],
              ),
              const Spacer(),
              // Scenario Settings Button
              OutlinedButton.icon(
                onPressed: () => _openScenarioSettings(p),
                style: OutlinedButton.styleFrom(
                  foregroundColor: const Color(0xFF58A6FF),
                  side: const BorderSide(color: Color(0xFF388BFD)),
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  textStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                ),
                icon: const Icon(Icons.settings, size: 16),
                label: const Text('⚙️ Cài đặt Kịch bản'),
              ),
              const SizedBox(width: 12),
              // Auto Mode Switch
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: p.isAutoSimulating
                      ? const Color(0xFF1F6FEB).withOpacity(0.2)
                      : const Color(0xFF21262D),
                  borderRadius: BorderRadius.circular(8),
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
                      size: 16,
                      color: p.isAutoSimulating ? const Color(0xFF58A6FF) : Colors.grey,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      p.isAutoSimulating
                          ? 'Auto (${s.autoIntervalSeconds}s): ON'
                          : 'Auto: OFF',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: p.isAutoSimulating ? const Color(0xFF58A6FF) : Colors.grey,
                      ),
                    ),
                    const SizedBox(width: 6),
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

          const SizedBox(height: 10),

          // Row 2: Tab Bar Switcher
          Row(
            children: [
              _TabBtn(
                label: '⚡ Kịch bản Test Nhanh (1-Chạm)',
                selected: _selectedTab == 0,
                onTap: () => setState(() => _selectedTab = 0),
              ),
              const SizedBox(width: 8),
              _TabBtn(
                label: '🛠️ Lệnh Gốc Thủ Công (Manual)',
                selected: _selectedTab == 1,
                onTap: () => setState(() => _selectedTab = 1),
              ),
            ],
          ),

          const SizedBox(height: 10),

          // Row 3: Tab Content
          if (_selectedTab == 0) ...[
            // Tab 0: Quick Scenarios
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                // 1. Normal
                _ScenarioBtn(
                  label: '🟢 Khỏe mạnh (Bình thường)',
                  tooltip: 'Gửi đồng thời: HR ${s.normalHr}, BP ${s.normalSys}/${s.normalDia}, SpO2 ${s.normalOxy}%, ${s.normalTemp}°C, GPS nhà, Pin ${s.normalBattery}%',
                  backgroundColor: const Color(0xFF238636),
                  onPressed: canTx ? p.sendNormalBatch : null,
                ),
                // 2. SOS
                _ScenarioBtn(
                  label: '🚨 SOS Khẩn cấp',
                  tooltip: 'Gửi gói tin cứu hộ SOS ngay lập tức',
                  backgroundColor: const Color(0xFFDA3633),
                  onPressed: online ? p.sendSos : null,
                ),
                // 3. Fall
                _ScenarioBtn(
                  label: '🤸 Phát hiện Ngã (Fall)',
                  tooltip: 'Gửi tín hiệu cảm biến phát hiện ngã',
                  backgroundColor: const Color(0xFFD29922),
                  onPressed: online ? p.sendFall : null,
                ),
                // 4. Low SpO2
                _ScenarioBtn(
                  label: '🫁 Tụt Oxy (${s.lowOxy}%)',
                  tooltip: 'Cảnh báo suy hô hấp: SpO2 < 92%',
                  backgroundColor: const Color(0xFF8957E5),
                  onPressed: canTx ? p.sendScenarioLowOxygen : null,
                ),
                // 5. High Fever
                _ScenarioBtn(
                  label: '🌡️ Sốt cao (${s.highTemp}°C)',
                  tooltip: 'Cảnh báo sốt cao: Thân nhiệt >= 38.5°C',
                  backgroundColor: const Color(0xFFE36209),
                  onPressed: canTx ? p.sendScenarioHighFever : null,
                ),
                // 6. Hypothermia
                _ScenarioBtn(
                  label: '🥶 Hạ thân nhiệt (${s.lowTemp}°C)',
                  tooltip: 'Cảnh báo hạ nhiệt: Thân nhiệt < 35.0°C',
                  backgroundColor: const Color(0xFF0075CA),
                  onPressed: canTx ? p.sendScenarioHypothermia : null,
                ),
                // 7. High HR
                _ScenarioBtn(
                  label: '💓 Tim nhanh (${s.highHr} bpm)',
                  tooltip: 'Cảnh báo tim đập nhanh: HR > 120 bpm',
                  backgroundColor: const Color(0xFFD03592),
                  onPressed: canTx ? p.sendScenarioTachycardia : null,
                ),
                // 8. Low HR
                _ScenarioBtn(
                  label: '💔 Tim chậm (${s.lowHr} bpm)',
                  tooltip: 'Cảnh báo tim đập chậm: HR < 50 bpm',
                  backgroundColor: const Color(0xFF6E40C9),
                  onPressed: canTx ? p.sendScenarioBradycardia : null,
                ),
                // 9. High BP
                _ScenarioBtn(
                  label: '🩸 H.Áp cao (${s.highSys}/${s.highDia})',
                  tooltip: 'Cảnh báo tăng huyết áp kịch phát (>=180/120)',
                  backgroundColor: const Color(0xFFB62324),
                  onPressed: canTx ? p.sendScenarioHypertension : null,
                ),
                // 10. Low BP
                _ScenarioBtn(
                  label: '📉 H.Áp thấp (${s.lowSys}/${s.lowDia})',
                  tooltip: 'Cảnh báo tụt huyết áp (<90/60)',
                  backgroundColor: const Color(0xFF9E6A03),
                  onPressed: canTx ? p.sendScenarioHypotension : null,
                ),
                // 11. Geofence Alert
                _ScenarioBtn(
                  label: '📍 Rời vùng an toàn (GPS Lạ)',
                  tooltip: 'Bắn toạ độ ngoài vùng Geofence (Sân bay Nội Bài)',
                  backgroundColor: const Color(0xFF1F6FEB),
                  onPressed: online ? p.sendScenarioGeofenceBreach : null,
                ),
                // 12. Low Battery
                _ScenarioBtn(
                  label: '🔋 Pin yếu (${s.lowBattery}%)',
                  tooltip: 'Cảnh báo sắp hết pin: Pin 10%',
                  backgroundColor: const Color(0xFF5A5A5A),
                  onPressed: online ? p.sendScenarioLowBattery : null,
                ),
                // 13. Login
                _ScenarioBtn(
                  label: '🔑 Gửi Gói Login',
                  tooltip: 'Gửi gói tin login xác thực thiết bị với Gateway',
                  backgroundColor: const Color(0xFF30363D),
                  onPressed: online ? p.sendLogin : null,
                ),
              ],
            ),
          ] else ...[
            // Tab 1: Manual Raw Commands
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                Builder(
                  builder: (btnCtx) => _Btn(
                    'LK Battery',
                    () => _showBatteryPopup(btnCtx, p),
                  ),
                ),
                _Btn(
                  'Raw',
                  online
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
                _Btn(
                  'BPHRT',
                  online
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
                _Btn(
                  'Oxygen',
                  online
                      ? () => _showParamDialog(
                            title: 'Oxygen',
                            fields: [
                              _Field('type', _oxType),
                              _Field('oxy', _oxOxy),
                            ],
                            onSend: () {
                              final t = _parseInt(_oxType, 'type');
                              final o = _parseDouble(_oxOxy, 'oxy');
                              if (t != null && o != null) p.sendOxygen(type: t, oxy: o);
                            },
                          )
                      : null,
                ),
                _Btn(
                  'Btemp2',
                  online
                      ? () => _showParamDialog(
                            title: 'Btemp2',
                            fields: [
                              _Field('Type', _tmpType),
                              _Field('Temp', _tmpTemp),
                            ],
                            onSend: () {
                              final t = _parseInt(_tmpType, 'Type');
                              final temp = _parseDouble(_tmpTemp, 'Temp');
                              if (t != null && temp != null) p.sendBtemp2(type: t, temp: temp);
                            },
                          )
                      : null,
                ),
                _Btn(
                  'RYIMEI',
                  online
                      ? () => _showParamDialog(
                            title: 'RYIMEI',
                            fields: [_Field('IMEI', _ryimeiImei)],
                            onSend: () {
                              final imei = _ryimeiImei.text.trim();
                              if (imei.isNotEmpty) p.sendRaw('RYIMEI,$imei');
                            },
                          )
                      : null,
                ),
                _Btn(
                  'UD',
                  online
                      ? () => _showParamDialog(
                            title: 'UD',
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
                _Btn('phbx:1', online ? p.sendPhbxOk : null),
                _Btn('phbx:0', online ? p.sendPhbxFail : null),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

class _TabBtn extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _TabBtn({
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
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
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
            fontSize: 12,
            fontWeight: selected ? FontWeight.bold : FontWeight.normal,
            color: selected ? Colors.white : Colors.grey,
          ),
        ),
      ),
    );
  }
}

class _ScenarioBtn extends StatelessWidget {
  final String label;
  final String tooltip;
  final Color backgroundColor;
  final VoidCallback? onPressed;

  const _ScenarioBtn({
    required this.label,
    required this.tooltip,
    required this.backgroundColor,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    final enabled = onPressed != null;
    return Tooltip(
      message: tooltip,
      child: ElevatedButton(
        onPressed: onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: enabled ? backgroundColor : const Color(0xFF21262D),
          foregroundColor: enabled ? Colors.white : Colors.grey,
          elevation: enabled ? 2 : 0,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
          minimumSize: const Size(80, 36),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
          textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
        ),
        child: Text(label),
      ),
    );
  }
}

class _Field {
  final String label;
  final TextEditingController controller;
  const _Field(this.label, this.controller);
}

class _ParamDialog extends StatelessWidget {
  final String title;
  final List<_Field> fields;
  final VoidCallback onSend;

  const _ParamDialog({
    required this.title,
    required this.fields,
    required this.onSend,
  });

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text(title, style: const TextStyle(fontFamily: 'monospace')),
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
          child: const Text('Cancel', style: TextStyle(fontFamily: 'monospace')),
        ),
        FilledButton(
          onPressed: onSend,
          child: const Text('Send', style: TextStyle(fontFamily: 'monospace')),
        ),
      ],
    );
  }
}

class _BatteryMenuItem extends PopupMenuEntry<Never> {
  final double initialValue;
  final ValueChanged<int> onSet;

  const _BatteryMenuItem({required this.initialValue, required this.onSet});

  @override
  double get height => 48;

  @override
  bool represents(Never? value) => false;

  @override
  State<_BatteryMenuItem> createState() => _BatteryMenuItemState();
}

class _BatteryMenuItemState extends State<_BatteryMenuItem> {
  late double _value;

  @override
  void initState() {
    super.initState();
    _value = widget.initialValue;
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 280,
      height: 48,
      child: Row(
        children: [
          const SizedBox(width: 12),
          const Text(
            'Bat',
            style: TextStyle(fontFamily: 'monospace', fontSize: 11, color: Color(0xFF8B949E)),
          ),
          Expanded(
            child: Slider(
              value: _value,
              min: 0,
              max: 100,
              divisions: 100,
              onChanged: (v) => setState(() => _value = v),
            ),
          ),
          SizedBox(
            width: 32,
            child: Text(
              '${_value.round()}%',
              style: const TextStyle(fontFamily: 'monospace', fontSize: 11),
              textAlign: TextAlign.right,
            ),
          ),
          TextButton(
            onPressed: () {
              widget.onSet(_value.round());
              Navigator.pop(context);
            },
            style: TextButton.styleFrom(
              minimumSize: const Size(0, 28),
              padding: const EdgeInsets.symmetric(horizontal: 10),
              textStyle: const TextStyle(fontFamily: 'monospace', fontSize: 11),
            ),
            child: const Text('OK'),
          ),
          const SizedBox(width: 4),
        ],
      ),
    );
  }
}

class _Btn extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final Color? color;

  const _Btn(this.label, this.onPressed, {this.color});

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        backgroundColor: color,
        foregroundColor: color != null ? Colors.white : null,
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        minimumSize: const Size(60, 36),
        textStyle: const TextStyle(fontFamily: 'monospace', fontSize: 11),
      ),
      child: Text(label),
    );
  }
}
