import 'dart:async';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../models/log_entry.dart';
import '../../providers/device_provider.dart';

class SmartWatchDevice extends StatefulWidget {
  const SmartWatchDevice({super.key});

  @override
  State<SmartWatchDevice> createState() => _SmartWatchDeviceState();
}

class _SmartWatchDeviceState extends State<SmartWatchDevice> {
  late Timer _clockTimer;
  DateTime _now = DateTime.now();

  @override
  void initState() {
    super.initState();
    _clockTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _now = DateTime.now());
    });
  }

  @override
  void dispose() {
    _clockTimer.cancel();
    super.dispose();
  }

  String _formatTime(DateTime dt) {
    final h = dt.hour.toString().padLeft(2, '0');
    final m = dt.minute.toString().padLeft(2, '0');
    return '$h:$m';
  }

  String _formatSeconds(DateTime dt) {
    return dt.second.toString().padLeft(2, '0');
  }

  String _formatDate(DateTime dt) {
    const days = ['Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'CN'];
    final dayStr = days[dt.weekday - 1];
    final d = dt.day.toString().padLeft(2, '0');
    final m = dt.month.toString().padLeft(2, '0');
    return '$dayStr, $d/$m';
  }

  @override
  Widget build(BuildContext context) {
    final p = context.watch<DeviceProvider>();
    final online = p.status == DeviceStatus.online;
    final connecting = p.status == DeviceStatus.connecting;

    // Check alert states for visual highlights on watch screen
    final isHrAlert = p.currentHr > 120 || p.currentHr < 50;
    final isOxyAlert = p.currentOxy < 92.0;
    final isTempAlert = p.currentTemp >= 38.5 || p.currentTemp < 35.0;
    final isBpAlert = p.currentSys >= 140 || p.currentSys < 90 || p.currentDia >= 90 || p.currentDia < 60;

    return Center(
      child: FittedBox(
        fit: BoxFit.scaleDown,
        child: SizedBox(
          width: 360,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Top Watch Strap
              _buildStrap(isTop: true),

              // Watch Body & Physical Buttons
              Row(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  // Left side: Speaker slits
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 4,
                        height: 22,
                        decoration: BoxDecoration(
                          color: const Color(0xFF30363D),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                      const SizedBox(height: 5),
                      Container(
                        width: 4,
                        height: 22,
                        decoration: BoxDecoration(
                          color: const Color(0xFF30363D),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(width: 4),

                  // Main Watch Chassis
                  Container(
                    width: 300,
                    height: 480,
                    decoration: BoxDecoration(
                      color: const Color(0xFF1C2128),
                      borderRadius: BorderRadius.circular(44),
                      gradient: const LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: [
                          Color(0xFF343A46),
                          Color(0xFF22272E),
                          Color(0xFF161B22),
                        ],
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withOpacity(0.6),
                          blurRadius: 24,
                          spreadRadius: 4,
                          offset: const Offset(0, 10),
                        ),
                        BoxShadow(
                          color: Colors.white.withOpacity(0.08),
                          blurRadius: 2,
                          offset: const Offset(-1, -1),
                        ),
                      ],
                      border: Border.all(
                        color: const Color(0xFF444C56),
                        width: 2.5,
                      ),
                    ),
                    padding: const EdgeInsets.all(12),
                    child: Container(
                      decoration: BoxDecoration(
                        color: Colors.black,
                        borderRadius: BorderRadius.circular(34),
                        border: Border.all(
                          color: const Color(0xFF2D333B),
                          width: 2,
                        ),
                      ),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          // 1. Status Bar (Time, Signal, Online Dot, Battery)
                          Row(
                            children: [
                              Text(
                                _formatTime(_now),
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  fontFamily: 'monospace',
                                ),
                              ),
                              const Spacer(),
                              // GSM 4G Icon
                              const Icon(Icons.signal_cellular_alt, size: 13, color: Colors.white70),
                              const SizedBox(width: 6),
                              // Online Status Badge
                              Container(
                                width: 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: online
                                      ? const Color(0xFF3FB950)
                                      : connecting
                                          ? const Color(0xFFD29922)
                                          : const Color(0xFFF85149),
                                  boxShadow: [
                                    if (online)
                                      const BoxShadow(
                                        color: Color(0xFF3FB950),
                                        blurRadius: 6,
                                        spreadRadius: 1,
                                      ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 8),
                              // Battery
                              Icon(
                                p.batteryLevel <= 20
                                    ? Icons.battery_alert
                                    : p.batteryLevel <= 50
                                        ? Icons.battery_3_bar
                                        : Icons.battery_full,
                                size: 14,
                                color: p.batteryLevel <= 20
                                    ? const Color(0xFFF85149)
                                    : const Color(0xFF3FB950),
                              ),
                              const SizedBox(width: 2),
                              Text(
                                '${p.batteryLevel}%',
                                style: TextStyle(
                                  color: p.batteryLevel <= 20
                                      ? const Color(0xFFF85149)
                                      : Colors.white70,
                                  fontSize: 10,
                                  fontWeight: FontWeight.bold,
                                  fontFamily: 'monospace',
                                ),
                              ),
                            ],
                          ),

                          const SizedBox(height: 8),

                          // 2. Large Digital Watch Face
                          Center(
                            child: Column(
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  crossAxisAlignment: CrossAxisAlignment.baseline,
                                  textBaseline: TextBaseline.alphabetic,
                                  children: [
                                    Text(
                                      _formatTime(_now),
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontSize: 38,
                                        fontWeight: FontWeight.w900,
                                        fontFamily: 'monospace',
                                        letterSpacing: -1,
                                      ),
                                    ),
                                    const SizedBox(width: 4),
                                    Text(
                                      _formatSeconds(_now),
                                      style: const TextStyle(
                                        color: Color(0xFF58A6FF),
                                        fontSize: 18,
                                        fontWeight: FontWeight.bold,
                                        fontFamily: 'monospace',
                                      ),
                                    ),
                                  ],
                                ),
                                Text(
                                  _formatDate(_now),
                                  style: const TextStyle(
                                    color: Color(0xFF8B949E),
                                    fontSize: 11,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ],
                            ),
                          ),

                          const SizedBox(height: 12),

                          // 3. Live Biometric Vitals 2x2 Grid
                          Expanded(
                            child: GridView.count(
                              crossAxisCount: 2,
                              childAspectRatio: 1.45,
                              crossAxisSpacing: 8,
                              mainAxisSpacing: 8,
                              physics: const NeverScrollableScrollPhysics(),
                              children: [
                                // Heart Rate
                                _VitalCard(
                                  icon: Icons.favorite,
                                  iconColor: isHrAlert ? const Color(0xFFF85149) : const Color(0xFFFF4D6D),
                                  label: 'Nhịp tim',
                                  value: '${p.currentHr}',
                                  unit: 'bpm',
                                  isAlert: isHrAlert,
                                  onTap: online ? () => p.sendBphrt(hr: p.currentHr) : null,
                                ),
                                // SpO2 Oxygen
                                _VitalCard(
                                  icon: Icons.air,
                                  iconColor: isOxyAlert ? const Color(0xFFF85149) : const Color(0xFF00B4D8),
                                  label: 'Oxy SpO2',
                                  value: p.currentOxy.toStringAsFixed(1),
                                  unit: '%',
                                  isAlert: isOxyAlert,
                                  onTap: online ? () => p.sendOxygen(oxy: p.currentOxy) : null,
                                ),
                                // Body Temperature
                                _VitalCard(
                                  icon: Icons.thermostat,
                                  iconColor: isTempAlert ? const Color(0xFFF85149) : const Color(0xFFFFB703),
                                  label: 'Thân nhiệt',
                                  value: p.currentTemp.toStringAsFixed(1),
                                  unit: '°C',
                                  isAlert: isTempAlert,
                                  onTap: online ? () => p.sendBtemp2(temp: p.currentTemp) : null,
                                ),
                                // Blood Pressure
                                _VitalCard(
                                  icon: Icons.bloodtype,
                                  iconColor: isBpAlert ? const Color(0xFFF85149) : const Color(0xFFFB5607),
                                  label: 'Huyết áp',
                                  value: '${p.currentSys}/${p.currentDia}',
                                  unit: 'mmHg',
                                  isAlert: isBpAlert,
                                  onTap: online ? () => p.sendBphrt(high: p.currentSys, low: p.currentDia, hr: p.currentHr) : null,
                                ),
                              ],
                            ),
                          ),

                          const SizedBox(height: 6),

                          // 4. Pedometer & Daily Goal Bar
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                            decoration: BoxDecoration(
                              color: const Color(0xFF161B22),
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(color: const Color(0xFF30363D)),
                            ),
                            child: Row(
                              children: [
                                const Icon(Icons.directions_walk, size: 16, color: Color(0xFF3FB950)),
                                const SizedBox(width: 6),
                                Text(
                                  '${p.simulatedSteps} bước',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    fontFamily: 'monospace',
                                  ),
                                ),
                                const Spacer(),
                                SizedBox(
                                  width: 65,
                                  child: ClipRRect(
                                    borderRadius: BorderRadius.circular(4),
                                    child: LinearProgressIndicator(
                                      value: (p.simulatedSteps % 10000) / 10000.0,
                                      backgroundColor: const Color(0xFF21262D),
                                      valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF3FB950)),
                                      minHeight: 5,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),

                          const SizedBox(height: 10),

                          // 5. Interactive Touch Bar (SOS & Fall on Screen)
                          Row(
                            children: [
                              // On-screen SOS Button
                              Expanded(
                                flex: 3,
                                child: InkWell(
                                  onTap: online ? p.sendSos : null,
                                  borderRadius: BorderRadius.circular(10),
                                  child: Container(
                                    height: 36,
                                    decoration: BoxDecoration(
                                      gradient: const LinearGradient(
                                        colors: [Color(0xFFDA3633), Color(0xFFB62324)],
                                      ),
                                      borderRadius: BorderRadius.circular(10),
                                      boxShadow: [
                                        BoxShadow(
                                          color: const Color(0xFFDA3633).withOpacity(0.4),
                                          blurRadius: 8,
                                          offset: const Offset(0, 2),
                                        ),
                                      ],
                                    ),
                                    child: const Row(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        Icon(Icons.emergency, color: Colors.white, size: 16),
                                        SizedBox(width: 4),
                                        Text(
                                          'SOS CỨU HỘ',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontWeight: FontWeight.w900,
                                            fontSize: 11,
                                            letterSpacing: 0.5,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              // On-screen Fall Detection Button
                              Expanded(
                                flex: 2,
                                child: InkWell(
                                  onTap: online ? p.sendFall : null,
                                  borderRadius: BorderRadius.circular(10),
                                  child: Container(
                                    height: 36,
                                    decoration: BoxDecoration(
                                      color: const Color(0xFF21262D),
                                      borderRadius: BorderRadius.circular(10),
                                      border: Border.all(color: const Color(0xFFD29922)),
                                    ),
                                    child: const Row(
                                      mainAxisAlignment: MainAxisAlignment.center,
                                      children: [
                                        Icon(Icons.warning_amber_rounded, color: Color(0xFFD29922), size: 15),
                                        SizedBox(width: 4),
                                        Text(
                                          'Báo Ngã',
                                          style: TextStyle(
                                            color: Color(0xFFD29922),
                                            fontWeight: FontWeight.bold,
                                            fontSize: 10,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),

                          const SizedBox(height: 8),

                          // 6. Watch Ticker (Last Action/Alert)
                          Container(
                            height: 20,
                            alignment: Alignment.center,
                            child: Text(
                              p.lastActionStatus,
                              style: TextStyle(
                                color: p.lastActionStatus.contains('CẢNH BÁO') ||
                                        p.lastActionStatus.contains('SOS')
                                    ? const Color(0xFFF85149)
                                    : const Color(0xFF58A6FF),
                                fontSize: 10,
                                fontWeight: FontWeight.w600,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(width: 4),

                  // Right side: Physical Crown & Physical SOS Button
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Digital Crown
                      Container(
                        width: 8,
                        height: 48,
                        decoration: BoxDecoration(
                          color: const Color(0xFF484F58),
                          borderRadius: const BorderRadius.horizontal(right: Radius.circular(5)),
                          gradient: const LinearGradient(
                            begin: Alignment.topCenter,
                            end: Alignment.bottomCenter,
                            colors: [Color(0xFF6E7681), Color(0xFF30363D), Color(0xFF6E7681)],
                          ),
                          border: Border.all(color: const Color(0xFF30363D)),
                        ),
                      ),
                      const SizedBox(height: 18),
                      // Physical SOS Emergency Crown Button
                      Tooltip(
                        message: 'Nút bấm cứng SOS vật lý bên sườn đồng hồ',
                        child: InkWell(
                          onTap: online ? p.sendSos : null,
                          borderRadius: const BorderRadius.horizontal(right: Radius.circular(8)),
                          child: Container(
                            width: 14,
                            height: 52,
                            decoration: BoxDecoration(
                              gradient: const LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [
                                  Color(0xFFF85149),
                                  Color(0xFFDA3633),
                                  Color(0xFFB62324),
                                ],
                              ),
                              borderRadius: const BorderRadius.horizontal(right: Radius.circular(8)),
                              boxShadow: [
                                BoxShadow(
                                  color: const Color(0xFFF85149).withOpacity(0.5),
                                  blurRadius: 8,
                                  offset: const Offset(2, 0),
                                ),
                              ],
                              border: Border.all(color: const Color(0xFFFFA198), width: 1),
                            ),
                            alignment: Alignment.center,
                            child: const RotatedBox(
                              quarterTurns: 1,
                              child: Text(
                                'SOS',
                                style: TextStyle(
                                  fontSize: 8,
                                  fontWeight: FontWeight.w900,
                                  color: Colors.white,
                                  letterSpacing: 1,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),

              // Bottom Watch Strap
              _buildStrap(isTop: false),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStrap({required bool isTop}) {
    return Container(
      width: 150,
      height: 45,
      decoration: BoxDecoration(
        color: const Color(0xFF161B22),
        borderRadius: BorderRadius.vertical(
          top: isTop ? const Radius.circular(16) : Radius.zero,
          bottom: !isTop ? const Radius.circular(16) : Radius.zero,
        ),
        gradient: LinearGradient(
          begin: isTop ? Alignment.topCenter : Alignment.bottomCenter,
          end: isTop ? Alignment.bottomCenter : Alignment.topCenter,
          colors: const [
            Color(0xFF0D1117),
            Color(0xFF21262D),
          ],
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.4),
            blurRadius: 10,
            offset: Offset(0, isTop ? -3 : 3),
          ),
        ],
        border: Border.all(color: const Color(0xFF30363D), width: 1.5),
      ),
      child: Center(
        child: Container(
          width: 80,
          height: 6,
          decoration: BoxDecoration(
            color: const Color(0xFF30363D),
            borderRadius: BorderRadius.circular(3),
          ),
        ),
      ),
    );
  }
}

class _VitalCard extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String label;
  final String value;
  final String unit;
  final bool isAlert;
  final VoidCallback? onTap;

  const _VitalCard({
    required this.icon,
    required this.iconColor,
    required this.label,
    required this.value,
    required this.unit,
    required this.isAlert,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(10),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        decoration: BoxDecoration(
          color: isAlert
              ? const Color(0xFFF85149).withOpacity(0.18)
              : const Color(0xFF161B22),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isAlert ? const Color(0xFFF85149) : const Color(0xFF30363D),
            width: isAlert ? 1.5 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                Icon(icon, size: 14, color: iconColor),
                const SizedBox(width: 4),
                Text(
                  label,
                  style: TextStyle(
                    color: isAlert ? const Color(0xFFFFA198) : const Color(0xFF8B949E),
                    fontSize: 9.5,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
            Row(
              crossAxisAlignment: CrossAxisAlignment.baseline,
              textBaseline: TextBaseline.alphabetic,
              children: [
                Text(
                  value,
                  style: TextStyle(
                    color: isAlert ? const Color(0xFFF85149) : Colors.white,
                    fontSize: 15,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'monospace',
                  ),
                ),
                const SizedBox(width: 3),
                Text(
                  unit,
                  style: const TextStyle(
                    color: Color(0xFF8B949E),
                    fontSize: 8.5,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
