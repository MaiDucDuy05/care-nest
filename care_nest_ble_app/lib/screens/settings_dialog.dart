import 'package:flutter/material.dart';
import '../models/sync_config.dart';

class SettingsDialog extends StatefulWidget {
  final SyncConfig initial;
  const SettingsDialog({super.key, required this.initial});

  @override
  State<SettingsDialog> createState() => _SettingsDialogState();
}

class _SettingsDialogState extends State<SettingsDialog> {
  late final TextEditingController _imeiCtrl;
  late final TextEditingController _tcpHostCtrl;
  late final TextEditingController _tcpPortCtrl;
  late final TextEditingController _apiUrlCtrl;
  late final TextEditingController _jwtCtrl;
  late SyncTransportMode _mode;
  late bool _autoSync;

  @override
  void initState() {
    super.initState();
    _imeiCtrl = TextEditingController(text: widget.initial.deviceImei);
    _tcpHostCtrl = TextEditingController(text: widget.initial.tcpHost);
    _tcpPortCtrl = TextEditingController(text: widget.initial.tcpPort.toString());
    _apiUrlCtrl = TextEditingController(text: widget.initial.apiBaseUrl);
    _jwtCtrl = TextEditingController(text: widget.initial.jwtToken);
    _mode = widget.initial.mode;
    _autoSync = widget.initial.autoSync;
  }

  @override
  void dispose() {
    _imeiCtrl.dispose();
    _tcpHostCtrl.dispose();
    _tcpPortCtrl.dispose();
    _apiUrlCtrl.dispose();
    _jwtCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Cấu hình đồng bộ CareNest'),
      content: SizedBox(
        width: 440,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextField(
                controller: _imeiCtrl,
                decoration: const InputDecoration(
                  labelText: 'Device IMEI (10–15 số)',
                  helperText: 'Mã thiết bị đã gắn với người dùng trên CareNest',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 14),
              const Text('Phương thức đẩy lên Server:', style: TextStyle(fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              SegmentedButton<SyncTransportMode>(
                segments: const [
                  ButtonSegment(
                    value: SyncTransportMode.tcpBridge,
                    label: Text('TCP Bridge (:18800)'),
                    icon: Icon(Icons.lan_outlined),
                  ),
                  ButtonSegment(
                    value: SyncTransportMode.restApi,
                    label: Text('REST API (:8080)'),
                    icon: Icon(Icons.cloud_upload_outlined),
                  ),
                ],
                selected: {_mode},
                onSelectionChanged: (s) => setState(() => _mode = s.first),
              ),
              const SizedBox(height: 14),
              if (_mode == SyncTransportMode.tcpBridge) ...[
                Row(
                  children: [
                    Expanded(
                      flex: 2,
                      child: TextField(
                        controller: _tcpHostCtrl,
                        decoration: const InputDecoration(
                          labelText: 'IoT Gateway Host',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextField(
                        controller: _tcpPortCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(
                          labelText: 'Port',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(
                  'Chế độ TCP Bridge tự chuyển đổi dữ liệu BLE sang gói Wonlex [3G*IMEI*...] gửi thẳng vào iot-gateway.',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ] else ...[
                TextField(
                  controller: _apiUrlCtrl,
                  decoration: const InputDecoration(
                    labelText: 'API Gateway Base URL',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _jwtCtrl,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Bearer JWT Token',
                    helperText: 'Lấy từ đăng nhập web-buyer hoặc /auth/login',
                    border: OutlineInputBorder(),
                  ),
                ),
              ],
              const SizedBox(height: 12),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Tự động đồng bộ ngay khi đọc BLE'),
                value: _autoSync,
                onChanged: (v) => setState(() => _autoSync = v),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Hủy'),
        ),
        FilledButton(
          onPressed: () {
            final port = int.tryParse(_tcpPortCtrl.text.trim()) ?? 18800;
            Navigator.pop(
              context,
              widget.initial.copyWith(
                deviceImei: _imeiCtrl.text.trim(),
                mode: _mode,
                tcpHost: _tcpHostCtrl.text.trim(),
                tcpPort: port,
                apiBaseUrl: _apiUrlCtrl.text.trim(),
                jwtToken: _jwtCtrl.text.trim(),
                autoSync: _autoSync,
              ),
            );
          },
          child: const Text('Lưu cấu hình'),
        ),
      ],
    );
  }
}
