import 'package:flutter_test/flutter_test.dart';
import 'package:care_nest_device_simulator/services/ble_peripheral_service.dart';

void main() {
  group('BlePacketEncoder', () {
    test('encodes 8-bit Heart Rate 0x2A37', () {
      expect(BlePacketEncoder.encodeHeartRate(75), [0x00, 75]);
    });

    test('encodes Blood Pressure 0x2A35 with pulse rate flag', () {
      final bytes = BlePacketEncoder.encodeBloodPressure(120, 80, 72);
      expect(bytes.length, 9);
      expect(bytes[0], 0x04);
      expect(bytes[1], 120);
      expect(bytes[3], 80);
      expect(bytes[7], 72);
      expect(BlePacketEncoder.formatHex(bytes), '04 78 00 50 00 5D 00 48 00');
    });

    test('encodes Temperature 0x2A1C Celsius FLOAT', () {
      final bytes = BlePacketEncoder.encodeTemperature(37.4);
      expect(bytes, [0x00, 0x76, 0x01, 0x00, 0xFF]);
    });

    test('encodes 5-byte BerryMed SpO2 BCI packet', () {
      final bytes = BlePacketEncoder.encodeBerryMedSpo2(98, 76);
      expect(bytes, [0x80, 0x32, 0x00, 98, 76]);
    });
  });
}
