import 'dart:math' as math;
import '../models/vital_reading.dart';

/// Standard Bluetooth SIG Health Service & Characteristic short UUIDs.
class BleHealthUuids {
  static const String heartRateService = '180d';
  static const String heartRateMeasurement = '2a37';

  static const String bloodPressureService = '1810';
  static const String bloodPressureMeasurement = '2a35';

  static const String healthThermometerService = '1809';
  static const String temperatureMeasurement = '2a1c';

  static const String pulseOximeterService = '1822';
  static const String plxSpotCheck = '2a5e';
  static const String plxContinuous = '2a5f';

  /// BerryMed / Transparent UART characteristic commonly used by BM1000 oximeters.
  static const String berryMedUartRx = '49535343-1e4d-4bd9-ba61-23c647249616';

  static const Set<String> supportedHealthServices = {
    heartRateService,
    bloodPressureService,
    healthThermometerService,
    pulseOximeterService,
  };

  /// Extract 4-char lowercase short UUID when given a standard 128-bit Bluetooth
  /// Base UUID (`0000xxxx-0000-1000-8000-00805f9b34fb`), otherwise lowercase full UUID.
  static String normalizeUuid(String uuid) {
    final lower = uuid.trim().toLowerCase();
    if (lower.length == 4) return lower;
    if (lower.length == 8 && lower.startsWith('0000')) {
      return lower.substring(4);
    }
    if (lower.length == 36 &&
        lower.startsWith('0000') &&
        lower.endsWith('-0000-1000-8000-00805f9b34fb')) {
      return lower.substring(4, 8);
    }
    return lower;
  }
}

String formatHex(List<int> bytes) => bytes
    .map((b) => (b & 0xff).toRadixString(16).padLeft(2, '0').toUpperCase())
    .join(' ');

/// Decode IEEE-11073 16-bit SFLOAT (little-endian: [b0, b1]).
double? decodeSfloat(int b0, int b1) {
  final raw = (b0 & 0xff) | ((b1 & 0xff) << 8);
  // Special IEEE-11073 values: NaN (0x07FF), NRes (0x0800), +INF (0x07FE), -INF (0x0802)
  if (raw == 0x07ff || raw == 0x0800 || raw == 0x07fe || raw == 0x0802 || raw == 0x0801) {
    return null;
  }
  int mantissa = raw & 0x0fff;
  if ((mantissa & 0x0800) != 0) {
    mantissa -= 0x1000; // 12-bit two's complement
  }
  int exponent = (raw >> 12) & 0x0f;
  if ((exponent & 0x08) != 0) {
    exponent -= 0x10; // 4-bit two's complement
  }
  return mantissa * math.pow(10, exponent).toDouble();
}

/// Decode IEEE-11073 32-bit FLOAT (little-endian: [b0, b1, b2, b3]).
double? decodeFloat(int b0, int b1, int b2, int b3) {
  final mantissaRaw = (b0 & 0xff) | ((b1 & 0xff) << 8) | ((b2 & 0xff) << 16);
  if (mantissaRaw == 0x7fffff || mantissaRaw == 0x800000 || mantissaRaw == 0x7ffffe || mantissaRaw == 0x800002) {
    return null;
  }
  int mantissa = mantissaRaw;
  if ((mantissa & 0x800000) != 0) {
    mantissa -= 0x1000000; // 24-bit two's complement
  }
  int exponent = b3 & 0xff;
  if ((exponent & 0x80) != 0) {
    exponent -= 0x100; // 8-bit two's complement
  }
  return mantissa * math.pow(10, exponent).toDouble();
}

/// Parse Bluetooth SIG Heart Rate Measurement (`0x2A37`).
VitalReading? parseHeartRateMeasurement(
  List<int> bytes, {
  String deviceName = 'BLE Heart Rate',
  DateTime? measuredAt,
}) {
  if (bytes.length < 2) return null;
  final flags = bytes[0] & 0xff;
  final isUint16 = (flags & 0x01) != 0;
  int hr;
  if (isUint16) {
    if (bytes.length < 3) return null;
    hr = (bytes[1] & 0xff) | ((bytes[2] & 0xff) << 8);
  } else {
    hr = bytes[1] & 0xff;
  }
  if (hr < 20 || hr > 260) return null;

  return VitalReading(
    protocol: 'BLE_GATT_0x180D',
    deviceName: deviceName,
    rawHex: formatHex(bytes),
    measuredAt: measuredAt ?? DateTime.now(),
    heartRate: hr,
  );
}

/// Parse Bluetooth SIG Blood Pressure Measurement (`0x2A35`).
VitalReading? parseBloodPressureMeasurement(
  List<int> bytes, {
  String deviceName = 'BLE Blood Pressure',
  DateTime? measuredAt,
}) {
  if (bytes.length < 7) return null;
  final flags = bytes[0] & 0xff;
  final isKpa = (flags & 0x01) != 0;
  final hasTimestamp = (flags & 0x02) != 0;
  final hasPulseRate = (flags & 0x04) != 0;

  final sysRaw = decodeSfloat(bytes[1], bytes[2]);
  final diaRaw = decodeSfloat(bytes[3], bytes[4]);
  if (sysRaw == null || diaRaw == null) return null;

  final scale = isKpa ? 7.50062 : 1.0;
  final systolic = (sysRaw * scale).round();
  final diastolic = (diaRaw * scale).round();

  int offset = 7; // flags(1) + sys(2) + dia(2) + map(2)
  if (hasTimestamp) offset += 7;

  int? pulse;
  if (hasPulseRate && bytes.length >= offset + 2) {
    pulse = decodeSfloat(bytes[offset], bytes[offset + 1])?.round();
  }

  return VitalReading(
    protocol: 'BLE_GATT_0x1810',
    deviceName: deviceName,
    rawHex: formatHex(bytes),
    measuredAt: measuredAt ?? DateTime.now(),
    systolic: systolic,
    diastolic: diastolic,
    heartRate: pulse,
  );
}

/// Parse Bluetooth SIG Health Thermometer Measurement (`0x2A1C`).
VitalReading? parseHealthThermometer(
  List<int> bytes, {
  String deviceName = 'BLE Thermometer',
  DateTime? measuredAt,
}) {
  if (bytes.length < 5) return null;
  final flags = bytes[0] & 0xff;
  final isFahrenheit = (flags & 0x01) != 0;
  final rawTemp = decodeFloat(bytes[1], bytes[2], bytes[3], bytes[4]);
  if (rawTemp == null) return null;

  final tempC = isFahrenheit ? (rawTemp - 32.0) * 5.0 / 9.0 : rawTemp;
  if (tempC < 25.0 || tempC > 46.0) return null;

  return VitalReading(
    protocol: 'BLE_GATT_0x1809',
    deviceName: deviceName,
    rawHex: formatHex(bytes),
    measuredAt: measuredAt ?? DateTime.now(),
    temperature: double.parse(tempC.toStringAsFixed(1)),
  );
}

/// Parse BerryMed BM1000 5-byte BCI Protocol packet over BLE UART.
VitalReading? parseBerryMedBci(
  List<int> bytes, {
  String deviceName = 'BerryMed SpO2',
  DateTime? measuredAt,
}) {
  if (bytes.length < 5) return null;
  final statusByte = bytes[0] & 0xff;
  final fingerPresent = (statusByte & 0x10) == 0;
  final spo2 = bytes[3] & 0x7f;
  final pulseRate = bytes[4] & 0x7f;

  if (!fingerPresent || spo2 == 127 || pulseRate == 127) return null;
  if (spo2 < 50 || spo2 > 100 || pulseRate < 20 || pulseRate > 250) {
    return null;
  }

  return VitalReading(
    protocol: 'BLE_BCI_SPO2',
    deviceName: deviceName,
    rawHex: formatHex(bytes),
    measuredAt: measuredAt ?? DateTime.now(),
    spo2: spo2,
    heartRate: pulseRate,
  );
}

/// Dispatch raw BLE notification bytes by Characteristic UUID.
VitalReading? parseBleCharacteristic(
  String characteristicUuid,
  List<int> bytes, {
  String deviceName = 'BLE Device',
  DateTime? measuredAt,
}) {
  final norm = BleHealthUuids.normalizeUuid(characteristicUuid);
  switch (norm) {
    case BleHealthUuids.heartRateMeasurement:
      return parseHeartRateMeasurement(bytes, deviceName: deviceName, measuredAt: measuredAt);
    case BleHealthUuids.bloodPressureMeasurement:
      return parseBloodPressureMeasurement(bytes, deviceName: deviceName, measuredAt: measuredAt);
    case BleHealthUuids.temperatureMeasurement:
      return parseHealthThermometer(bytes, deviceName: deviceName, measuredAt: measuredAt);
    case BleHealthUuids.berryMedUartRx:
      return parseBerryMedBci(bytes, deviceName: deviceName, measuredAt: measuredAt);
    default:
      if (bytes.length == 5) {
        return parseBerryMedBci(bytes, deviceName: deviceName, measuredAt: measuredAt);
      }
      return null;
  }
}
