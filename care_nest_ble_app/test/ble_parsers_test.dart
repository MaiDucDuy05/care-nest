import 'package:flutter_test/flutter_test.dart';
import 'package:care_nest_ble_app/services/ble_parsers.dart';

void main() {
  group('BleHealthUuids.normalizeUuid', () {
    test('extracts 4-char short UUID from full 128-bit Bluetooth SIG UUID', () {
      expect(
        BleHealthUuids.normalizeUuid('00001810-0000-1000-8000-00805F9B34FB'),
        '1810',
      );
      expect(BleHealthUuids.normalizeUuid('2A35'), '2a35');
    });

    test('preserves custom 128-bit UUIDs unchanged in lowercase', () {
      expect(
        BleHealthUuids.normalizeUuid('49535343-1E4D-4BD9-BA61-23C647249616'),
        BleHealthUuids.berryMedUartRx,
      );
    });
  });

  group('parseHeartRateMeasurement (0x2A37)', () {
    test('parses 8-bit heart rate measurement', () {
      final reading = parseHeartRateMeasurement([0x00, 0x48]);
      expect(reading, isNotNull);
      expect(reading!.heartRate, 72);
      expect(reading.protocol, 'BLE_GATT_0x180D');
      expect(reading.rawHex, '00 48');
    });

    test('parses 16-bit heart rate measurement', () {
      final reading = parseHeartRateMeasurement([0x01, 0xC8, 0x00]);
      expect(reading, isNotNull);
      expect(reading!.heartRate, 200);
    });

    test('rejects malformed short packet', () {
      expect(parseHeartRateMeasurement([0x00]), isNull);
    });
  });

  group('parseBloodPressureMeasurement (0x2A35)', () {
    test('parses mmHg systolic, diastolic, and pulse rate', () {
      // 04 78 00 50 00 5F 00 48 00 -> 120/80 mmHg, MAP 95, HR 72
      final reading = parseBloodPressureMeasurement([
        0x04,
        0x78, 0x00,
        0x50, 0x00,
        0x5F, 0x00,
        0x48, 0x00,
      ]);
      expect(reading, isNotNull);
      expect(reading!.systolic, 120);
      expect(reading.diastolic, 80);
      expect(reading.heartRate, 72);
      expect(reading.protocol, 'BLE_GATT_0x1810');
    });

    test('dispatches 0x2A35 full 128-bit UUID high BP alert packet', () {
      // 168/102 mmHg, MAP 124, HR 118 -> [04, A8, 00, 66, 00, 7C, 00, 76, 00]
      final reading = parseBleCharacteristic(
        '00002a35-0000-1000-8000-00805f9b34fb',
        [0x04, 0xA8, 0x00, 0x66, 0x00, 0x7C, 0x00, 0x76, 0x00],
      );
      expect(reading, isNotNull);
      expect(reading!.systolic, 168);
      expect(reading.diastolic, 102);
      expect(reading.heartRate, 118);
    });
  });

  group('parseHealthThermometer (0x2A1C)', () {
    test('parses Celsius IEEE-11073 FLOAT', () {
      // 37.4 C = 374 * 10^-1 -> mantissa 0x000176, exponent 0xFF
      final reading = parseHealthThermometer([0x00, 0x76, 0x01, 0x00, 0xFF]);
      expect(reading, isNotNull);
      expect(reading!.temperature, 37.4);
      expect(reading.protocol, 'BLE_GATT_0x1809');
    });
  });

  group('parseBerryMedBci', () {
    test('parses valid 5-byte BerryMed SpO2 packet', () {
      final reading = parseBerryMedBci([0x80, 0x00, 0x00, 0x62, 0x4C]);
      expect(reading, isNotNull);
      expect(reading!.spo2, 98);
      expect(reading.heartRate, 76);
      expect(reading.protocol, 'BLE_BCI_SPO2');
    });

    test('returns null when finger is absent (bit 4 set)', () {
      final reading = parseBerryMedBci([0x90, 0x00, 0x00, 0x62, 0x4C]);
      expect(reading, isNull);
    });
  });
}
