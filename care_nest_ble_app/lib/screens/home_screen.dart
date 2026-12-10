import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/sync_config.dart';
import '../models/sync_log_entry.dart';
import '../providers/ble_app_provider.dart';
import '../services/ble_scanner_service.dart';
import 'settings_dialog.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _tabIndex = 0;

  @override
  Widget build(BuildContext context) {
    final vm = context.watch<BleAppProvider>();
    final isTcp = vm.config.mode == SyncTransportMode.tcpBridge;

    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('CareNest BLE Companion', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
            Text('Kết nối thiết bị IoT & Đồng hồ BLE', style: TextStyle(fontSize: 12)),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 6),
            child: Chip(
              avatar: Icon(
                isTcp ? Icons.lan : Icons.cloud_done,
                size: 16,
                color: Theme.of(context).colorScheme.primary,
              ),
              label: Text(
                isTcp
                    ? 'TCP ${vm.config.tcpHost}:${vm.config.tcpPort}'
                    : 'REST API',
                style: const TextStyle(fontSize: 12),
              ),
            ),
          ),
          IconButton(
            tooltip: 'Cấu hình Server / IMEI',
            icon: const Icon(Icons.settings_outlined),
            onPressed: () async {
              final updated = await showDialog<SyncConfig>(
                context: context,
                builder: (_) => SettingsDialog(initial: vm.config),
              );
              if (updated != null) {
                await vm.updateConfig(updated);
              }
            },
          ),
        ],
      ),
      body: IndexedStack(
        index: _tabIndex,
        children: [
          _DashboardTab(vm: vm),
          _ScannerTab(vm: vm),
          _ConsoleTab(vm: vm),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.monitor_heart_outlined),
            selectedIcon: Icon(Icons.monitor_heart),
            label: 'Sinh hiệu',
          ),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: vm.connectedDeviceId != null,
              child: const Icon(Icons.bluetooth_searching),
            ),
            selectedIcon: const Icon(Icons.bluetooth_connected),
            label: 'Quét BLE (${vm.devices.length})',
          ),
          NavigationDestination(
            icon: Badge(
              label: Text('${vm.logs.length}'),
              isLabelVisible: vm.logs.isNotEmpty,
              child: const Icon(Icons.terminal_outlined),
            ),
            selectedIcon: const Icon(Icons.terminal),
            label: 'Log giao thức',
          ),
        ],
      ),
    );
  }
}

class _DashboardTab extends StatelessWidget {
  final BleAppProvider vm;
  const _DashboardTab({required this.vm});

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final bpText = (vm.latestSystolic != null && vm.latestDiastolic != null)
        ? '${vm.latestSystolic}/${vm.latestDiastolic}'
        : '--/--';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          color: cs.surfaceContainerHighest.withOpacity(0.45),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Icon(
                  vm.connectedDeviceId != null
                      ? Icons.bluetooth_connected
                      : Icons.bluetooth_disabled,
                  color: vm.connectedDeviceId != null ? Colors.teal : Colors.grey,
                  size: 28,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        vm.connectedDeviceId != null
                            ? 'Đang kết nối BLE: ${vm.lastReading?.deviceName ?? vm.connectedDeviceId}'
                            : 'Chưa kết nối thiết bị BLE',
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'IMEI đích: ${vm.config.deviceImei} • Auto-sync: ${vm.config.autoSync ? "BẬT" : "TẮT"}',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
                if (vm.connectedDeviceId != null)
                  TextButton(
                    onPressed: vm.disconnectDevice,
                    child: const Text('Ngắt'),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        GridView.count(
          crossAxisCount: MediaQuery.of(context).size.width > 900 ? 4 : 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
          childAspectRatio: MediaQuery.of(context).size.width > 640 ? 2.5 : 1.45,
          children: [
            _VitalCard(
              title: 'Nhịp tim',
              value: vm.latestHeartRate?.toString() ?? '--',
              unit: 'bpm',
              icon: Icons.favorite,
              color: Colors.redAccent,
            ),
            _VitalCard(
              title: 'Huyết áp',
              value: bpText,
              unit: 'mmHg',
              icon: Icons.speed,
              color: Colors.indigo,
            ),
            _VitalCard(
              title: 'SpO2',
              value: vm.latestSpo2?.toString() ?? '--',
              unit: '%',
              icon: Icons.air,
              color: Colors.teal,
            ),
            _VitalCard(
              title: 'Thân nhiệt',
              value: vm.latestTemperature?.toStringAsFixed(1) ?? '--',
              unit: '°C',
              icon: Icons.thermostat,
              color: Colors.deepOrange,
            ),
          ],
        ),
        const SizedBox(height: 16),
        const Text('Điều khiển nhanh', style: TextStyle(fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            FilledButton.icon(
              onPressed: vm.toggleScan,
              icon: Icon(vm.isScanning ? Icons.stop : Icons.bluetooth_searching),
              label: Text(vm.isScanning ? 'Dừng quét BLE' : 'Quét thiết bị BLE'),
            ),
            if (vm.connectedDeviceId != null)
              FilledButton.tonalIcon(
                onPressed: vm.toggleBleSubMode,
                icon: const Icon(Icons.swap_horiz),
                label: Text(
                  vm.preferNotify ? 'Đang nghe: Notify (Đổi Indicate)' : 'Đang nghe: Indicate (Đổi Notify)',
                ),
              ),
            OutlinedButton.icon(
              onPressed: vm.triggerSos,
              style: OutlinedButton.styleFrom(foregroundColor: Colors.red),
              icon: const Icon(Icons.sos),
              label: const Text('Gửi SOS khẩn cấp'),
            ),
            if (!vm.config.autoSync && vm.lastReading != null)
              OutlinedButton.icon(
                onPressed: vm.syncLastReadingNow,
                icon: const Icon(Icons.sync),
                label: const Text('Đồng bộ ngay'),
              ),
          ],
        ),
        if (vm.lastReading != null) ...[
          const SizedBox(height: 16),
          Card(
            child: ListTile(
              leading: const Icon(Icons.code),
              title: Text('Gói BLE gần nhất (${vm.lastReading!.protocol})'),
              subtitle: Text('HEX: ${vm.lastReading!.rawHex}\n${vm.lastReading!.summary}'),
              isThreeLine: true,
            ),
          ),
        ],
      ],
    );
  }
}

class _VitalCard extends StatelessWidget {
  final String title;
  final String value;
  final String unit;
  final IconData icon;
  final Color color;

  const _VitalCard({
    required this.title,
    required this.value,
    required this.unit,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 1,
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                Icon(icon, color: color, size: 20),
                const SizedBox(width: 6),
                Expanded(
                  child: Text(
                    title,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                ),
              ],
            ),
            FittedBox(
              fit: BoxFit.scaleDown,
              alignment: Alignment.centerLeft,
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.baseline,
                textBaseline: TextBaseline.alphabetic,
                children: [
                  Text(
                    value,
                    style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: color),
                  ),
                  const SizedBox(width: 4),
                  Text(unit, style: Theme.of(context).textTheme.bodySmall),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ScannerTab extends StatelessWidget {
  final BleAppProvider vm;
  const _ScannerTab({required this.vm});

  @override
  Widget build(BuildContext context) {
    final devices = vm.devices;
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: Wrap(
            spacing: 12,
            runSpacing: 8,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              FilledButton.icon(
                onPressed: vm.toggleScan,
                icon: Icon(vm.isScanning ? Icons.stop : Icons.bluetooth_searching),
                label: Text(vm.isScanning ? 'Dừng quét' : 'Quét thiết bị BLE'),
              ),
              FilterChip(
                label: const Text('Chỉ máy y tế (180D/1810/1809/1822)'),
                selected: vm.onlyHealthDevices,
                onSelected: vm.setOnlyHealthDevices,
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: devices.isEmpty
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Text(
                      vm.isScanning
                          ? 'Đang quét sóng Bluetooth LE xung quanh...\nHãy bật đồng hồ / máy đo hoặc nRF Connect Advertiser.'
                          : 'Bấm "Quét thiết bị BLE" để tìm đồng hồ / máy đo thật hoặc điện thoại giả lập nRF Connect.',
                      textAlign: TextAlign.center,
                    ),
                  ),
                )
              : ListView.separated(
                  itemCount: devices.length,
                  separatorBuilder: (_, __) => const Divider(height: 1),
                  itemBuilder: (context, idx) => _DeviceTile(device: devices[idx], vm: vm),
                ),
        ),
      ],
    );
  }
}

class _DeviceTile extends StatelessWidget {
  final DiscoveredBleDevice device;
  final BleAppProvider vm;

  const _DeviceTile({required this.device, required this.vm});

  @override
  Widget build(BuildContext context) {
    final isConnected = vm.connectedDeviceId == device.deviceId;
    return ListTile(
      leading: CircleAvatar(
        backgroundColor: device.hasHealthService ? Colors.teal.shade100 : Colors.grey.shade200,
        child: Icon(
          device.hasHealthService ? Icons.monitor_heart : Icons.bluetooth,
          color: device.hasHealthService ? Colors.teal.shade800 : Colors.grey.shade700,
        ),
      ),
      title: Text(device.name, style: const TextStyle(fontWeight: FontWeight.w600)),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('${device.deviceId} • RSSI ${device.rssi} dBm'),
          if (device.services.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Wrap(
                spacing: 4,
                children: device.services
                    .take(5)
                    .map((s) => Chip(
                          label: Text(s, style: const TextStyle(fontSize: 10)),
                          visualDensity: VisualDensity.compact,
                          padding: EdgeInsets.zero,
                        ))
                    .toList(),
              ),
            ),
        ],
      ),
      trailing: isConnected
          ? OutlinedButton(
              onPressed: vm.disconnectDevice,
              child: const Text('Ngắt'),
            )
          : FilledButton.tonal(
              onPressed: () => vm.connectDevice(device),
              child: const Text('Kết nối'),
            ),
    );
  }
}

class _ConsoleTab extends StatelessWidget {
  final BleAppProvider vm;
  const _ConsoleTab({required this.vm});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Nhật ký gói tin BLE & Đồng bộ Server', style: TextStyle(fontWeight: FontWeight.w600)),
              TextButton.icon(
                onPressed: vm.clearLogs,
                icon: const Icon(Icons.delete_outline, size: 18),
                label: const Text('Xóa log'),
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: vm.logs.isEmpty
              ? const Center(child: Text('Chưa có dữ liệu log.'))
              : ListView.builder(
                  padding: const EdgeInsets.all(12),
                  itemCount: vm.logs.length,
                  itemBuilder: (context, i) {
                    final log = vm.logs[i];
                    final time =
                        '${log.timestamp.hour.toString().padLeft(2, '0')}:${log.timestamp.minute.toString().padLeft(2, '0')}:${log.timestamp.second.toString().padLeft(2, '0')}';
                    final (tag, color) = switch (log.direction) {
                      LogDirection.bleRx => ('BLE RX', Colors.teal),
                      LogDirection.txServer => ('TX SRV', Colors.blue),
                      LogDirection.ack => ('ACK', Colors.green),
                      LogDirection.error => ('ERROR', Colors.red),
                      LogDirection.info => ('INFO', Colors.grey),
                    };
                    return Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3),
                      child: SelectableText.rich(
                        TextSpan(
                          style: const TextStyle(fontFamily: 'monospace', fontSize: 12),
                          children: [
                            TextSpan(text: '[$time] ', style: const TextStyle(color: Colors.grey)),
                            TextSpan(
                              text: '[$tag] ',
                              style: TextStyle(fontWeight: FontWeight.bold, color: color),
                            ),
                            TextSpan(
                              text: log.message,
                              style: TextStyle(
                                color: Theme.of(context).colorScheme.onSurface,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }
}
