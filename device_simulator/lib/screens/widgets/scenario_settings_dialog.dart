import 'package:flutter/material.dart';
import '../../models/scenario_settings.dart';

class ScenarioSettingsDialog extends StatefulWidget {
  final ScenarioSettings initialSettings;
  final ValueChanged<ScenarioSettings> onSave;

  const ScenarioSettingsDialog({
    super.key,
    required this.initialSettings,
    required this.onSave,
  });

  @override
  State<ScenarioSettingsDialog> createState() => _ScenarioSettingsDialogState();
}

class _ScenarioSettingsDialogState extends State<ScenarioSettingsDialog> {
  late final TextEditingController _normHr;
  late final TextEditingController _normSys;
  late final TextEditingController _normDia;
  late final TextEditingController _normOxy;
  late final TextEditingController _normTemp;
  late final TextEditingController _normLat;
  late final TextEditingController _normLon;
  late final TextEditingController _normBattery;

  late final TextEditingController _highHr;
  late final TextEditingController _lowHr;
  late final TextEditingController _highSys;
  late final TextEditingController _highDia;
  late final TextEditingController _lowSys;
  late final TextEditingController _lowDia;
  late final TextEditingController _lowOxy;
  late final TextEditingController _highTemp;
  late final TextEditingController _lowTemp;
  late final TextEditingController _alertLat;
  late final TextEditingController _alertLon;
  late final TextEditingController _lowBattery;

  late int _autoIntervalSeconds;
  late bool _randomWalk;

  @override
  void initState() {
    super.initState();
    final s = widget.initialSettings;
    _normHr = TextEditingController(text: s.normalHr.toString());
    _normSys = TextEditingController(text: s.normalSys.toString());
    _normDia = TextEditingController(text: s.normalDia.toString());
    _normOxy = TextEditingController(text: s.normalOxy.toString());
    _normTemp = TextEditingController(text: s.normalTemp.toString());
    _normLat = TextEditingController(text: s.normalLat.toString());
    _normLon = TextEditingController(text: s.normalLon.toString());
    _normBattery = TextEditingController(text: s.normalBattery.toString());

    _highHr = TextEditingController(text: s.highHr.toString());
    _lowHr = TextEditingController(text: s.lowHr.toString());
    _highSys = TextEditingController(text: s.highSys.toString());
    _highDia = TextEditingController(text: s.highDia.toString());
    _lowSys = TextEditingController(text: s.lowSys.toString());
    _lowDia = TextEditingController(text: s.lowDia.toString());
    _lowOxy = TextEditingController(text: s.lowOxy.toString());
    _highTemp = TextEditingController(text: s.highTemp.toString());
    _lowTemp = TextEditingController(text: s.lowTemp.toString());
    _alertLat = TextEditingController(text: s.alertLat.toString());
    _alertLon = TextEditingController(text: s.alertLon.toString());
    _lowBattery = TextEditingController(text: s.lowBattery.toString());

    _autoIntervalSeconds = s.autoIntervalSeconds;
    _randomWalk = s.autoSimulateRandomWalk;
  }

  @override
  void dispose() {
    for (final c in [
      _normHr, _normSys, _normDia, _normOxy, _normTemp, _normLat, _normLon, _normBattery,
      _highHr, _lowHr, _highSys, _highDia, _lowSys, _lowDia, _lowOxy,
      _highTemp, _lowTemp, _alertLat, _alertLon, _lowBattery,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  void _resetDefaults() {
    final s = ScenarioSettings();
    setState(() {
      _normHr.text = s.normalHr.toString();
      _normSys.text = s.normalSys.toString();
      _normDia.text = s.normalDia.toString();
      _normOxy.text = s.normalOxy.toString();
      _normTemp.text = s.normalTemp.toString();
      _normLat.text = s.normalLat.toString();
      _normLon.text = s.normalLon.toString();
      _normBattery.text = s.normalBattery.toString();

      _highHr.text = s.highHr.toString();
      _lowHr.text = s.lowHr.toString();
      _highSys.text = s.highSys.toString();
      _highDia.text = s.highDia.toString();
      _lowSys.text = s.lowSys.toString();
      _lowDia.text = s.lowDia.toString();
      _lowOxy.text = s.lowOxy.toString();
      _highTemp.text = s.highTemp.toString();
      _lowTemp.text = s.lowTemp.toString();
      _alertLat.text = s.alertLat.toString();
      _alertLon.text = s.alertLon.toString();
      _lowBattery.text = s.lowBattery.toString();

      _autoIntervalSeconds = s.autoIntervalSeconds;
      _randomWalk = s.autoSimulateRandomWalk;
    });
  }

  void _save() {
    final updated = ScenarioSettings(
      normalHr: int.tryParse(_normHr.text.trim()) ?? 75,
      normalSys: int.tryParse(_normSys.text.trim()) ?? 120,
      normalDia: int.tryParse(_normDia.text.trim()) ?? 80,
      normalOxy: double.tryParse(_normOxy.text.trim()) ?? 98.0,
      normalTemp: double.tryParse(_normTemp.text.trim()) ?? 36.6,
      normalLat: double.tryParse(_normLat.text.trim()) ?? 21.020414,
      normalLon: double.tryParse(_normLon.text.trim()) ?? 105.791226,
      normalBattery: int.tryParse(_normBattery.text.trim()) ?? 90,

      highHr: int.tryParse(_highHr.text.trim()) ?? 145,
      lowHr: int.tryParse(_lowHr.text.trim()) ?? 42,
      highSys: int.tryParse(_highSys.text.trim()) ?? 185,
      highDia: int.tryParse(_highDia.text.trim()) ?? 125,
      lowSys: int.tryParse(_lowSys.text.trim()) ?? 85,
      lowDia: int.tryParse(_lowDia.text.trim()) ?? 55,
      lowOxy: double.tryParse(_lowOxy.text.trim()) ?? 88.0,
      highTemp: double.tryParse(_highTemp.text.trim()) ?? 39.2,
      lowTemp: double.tryParse(_lowTemp.text.trim()) ?? 34.5,
      alertLat: double.tryParse(_alertLat.text.trim()) ?? 21.218712,
      alertLon: double.tryParse(_alertLon.text.trim()) ?? 105.804176,
      lowBattery: int.tryParse(_lowBattery.text.trim()) ?? 10,

      autoIntervalSeconds: _autoIntervalSeconds,
      autoSimulateRandomWalk: _randomWalk,
    );

    widget.onSave(updated);
    Navigator.pop(context);
  }

  Widget _buildField(String label, TextEditingController controller, {String? hint}) {
    return SizedBox(
      width: 150,
      child: TextFormField(
        controller: controller,
        style: const TextStyle(fontSize: 12, fontFamily: 'monospace'),
        decoration: InputDecoration(
          labelText: label,
          labelStyle: const TextStyle(fontSize: 11),
          hintText: hint,
          contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          border: const OutlineInputBorder(),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: const Color(0xFF161B22),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Container(
        width: 720,
        height: 600,
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.tune, color: Color(0xFF58A6FF)),
                const SizedBox(width: 8),
                const Text(
                  'Cấu hình thông số Kịch bản & Tự động gửi',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.white),
                ),
                const Spacer(),
                IconButton(
                  icon: const Icon(Icons.close, size: 20),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const Divider(color: Color(0xFF30363D)),
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Section 1: Normal Values
                    const Text(
                      '🟢 1. Chỉ số Bình thường (Healthy Baseline)',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF3FB950)),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      children: [
                        _buildField('Nhịp tim (bpm)', _normHr),
                        _buildField('Huyết áp Trên (Sys)', _normSys),
                        _buildField('Huyết áp Dưới (Dia)', _normDia),
                        _buildField('Oxy SpO2 (%)', _normOxy),
                        _buildField('Thân nhiệt (°C)', _normTemp),
                        _buildField('Pin mặc định (%)', _normBattery),
                        _buildField('Vĩ độ Nhà (Lat)', _normLat),
                        _buildField('Kinh độ Nhà (Lon)', _normLon),
                      ],
                    ),
                    const SizedBox(height: 20),

                    // Section 2: Alert Triggers
                    const Text(
                      '🚨 2. Ngưỡng Kích hoạt Cảnh báo (Alert Values)',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFFF85149)),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      children: [
                        _buildField('SpO2 Thấp (<92%)', _lowOxy),
                        _buildField('Sốt cao (>=38.5°C)', _highTemp),
                        _buildField('Hạ thân nhiệt (<35°C)', _lowTemp),
                        _buildField('Nhịp tim nhanh (>120)', _highHr),
                        _buildField('Nhịp tim chậm (<50)', _lowHr),
                        _buildField('H.Áp cao Trên (Sys)', _highSys),
                        _buildField('H.Áp cao Dưới (Dia)', _highDia),
                        _buildField('H.Áp thấp Trên (Sys)', _lowSys),
                        _buildField('H.Áp thấp Dưới (Dia)', _lowDia),
                        _buildField('Pin yếu (%)', _lowBattery),
                        _buildField('Lat Rời vùng an toàn', _alertLat),
                        _buildField('Lon Rời vùng an toàn', _alertLon),
                      ],
                    ),
                    const SizedBox(height: 20),

                    // Section 3: Auto Mode Config
                    const Text(
                      '⏱️ 3. Cấu hình Chế độ Tự động (Auto Mode)',
                      style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFFD29922)),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        const Text('Chu kỳ gửi định kỳ: ', style: TextStyle(fontSize: 12)),
                        DropdownButton<int>(
                          value: _autoIntervalSeconds,
                          dropdownColor: const Color(0xFF21262D),
                          style: const TextStyle(fontSize: 12, color: Colors.white, fontFamily: 'monospace'),
                          items: const [
                            DropdownMenuItem(value: 5, child: Text('5 giây/lần')),
                            DropdownMenuItem(value: 10, child: Text('10 giây/lần (Khuyên dùng)')),
                            DropdownMenuItem(value: 30, child: Text('30 giây/lần')),
                            DropdownMenuItem(value: 60, child: Text('60 giây/lần')),
                          ],
                          onChanged: (v) {
                            if (v != null) setState(() => _autoIntervalSeconds = v);
                          },
                        ),
                        const SizedBox(width: 24),
                        Checkbox(
                          value: _randomWalk,
                          activeColor: const Color(0xFF58A6FF),
                          onChanged: (v) => setState(() => _randomWalk = v ?? true),
                        ),
                        const Text(
                          'Mô phỏng bước chân & di chuyển GPS ngẫu nhiên',
                          style: TextStyle(fontSize: 12),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const Divider(color: Color(0xFF30363D)),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                TextButton.icon(
                  onPressed: _resetDefaults,
                  icon: const Icon(Icons.refresh, size: 16),
                  label: const Text('Khôi phục Mặc định', style: TextStyle(fontSize: 12)),
                ),
                Row(
                  children: [
                    OutlinedButton(
                      onPressed: () => Navigator.pop(context),
                      child: const Text('Hủy', style: TextStyle(fontSize: 12)),
                    ),
                    const SizedBox(width: 10),
                    ElevatedButton.icon(
                      onPressed: _save,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF238636),
                        foregroundColor: Colors.white,
                      ),
                      icon: const Icon(Icons.check, size: 16),
                      label: const Text('Lưu Cấu Hình', style: TextStyle(fontSize: 12)),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
