/// Parsed vital sign reading decoded from a BLE medical device or simulator.
class VitalReading {
  final String protocol;
  final String deviceName;
  final String rawHex;
  final DateTime measuredAt;
  final int? heartRate;
  final int? systolic;
  final int? diastolic;
  final int? spo2;
  final double? temperature;

  const VitalReading({
    required this.protocol,
    required this.deviceName,
    required this.rawHex,
    required this.measuredAt,
    this.heartRate,
    this.systolic,
    this.diastolic,
    this.spo2,
    this.temperature,
  });

  String get summary {
    final parts = <String>[];
    if (systolic != null && diastolic != null) {
      parts.add('BP $systolic/$diastolic mmHg');
    }
    if (heartRate != null) parts.add('HR $heartRate bpm');
    if (spo2 != null) parts.add('SpO2 $spo2%');
    if (temperature != null) {
      parts.add('Temp ${temperature!.toStringAsFixed(1)}°C');
    }
    return parts.isEmpty ? 'No vitals' : parts.join(' • ');
  }
}
