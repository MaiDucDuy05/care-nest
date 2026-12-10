import 'package:flutter_test/flutter_test.dart';
import 'package:care_nest_ble_app/models/vital_reading.dart';
import 'package:care_nest_ble_app/services/carenest_sync_service.dart';

void main() {
  group('CareNestSyncService.buildWonlexPacket', () {
    test('builds valid Wonlex packet with 4-digit hex length', () {
      expect(
        CareNestSyncService.buildWonlexPacket('1234567890', 'login'),
        '[3G*1234567890*0005*login]',
      );
      expect(
        CareNestSyncService.buildWonlexPacket('1234567890', 'oxygen,1,98'),
        '[3G*1234567890*000B*oxygen,1,98]',
      );
    });

    test('rejects invalid IMEI format', () {
      expect(
        () => CareNestSyncService.buildWonlexPacket('abc', 'login'),
        throwsArgumentError,
      );
    });
  });

  group('CareNestSyncService.toWonlexCommands & toRestPayload', () {
    test('converts blood pressure + pulse reading to bphrt and REST payload', () {
      final reading = VitalReading(
        protocol: 'BLE_GATT_0x1810',
        deviceName: 'UA-651BLE',
        rawHex: '04 78 00 50 00 5F 00 48 00',
        measuredAt: DateTime.utc(2026, 12, 10, 7, 0),
        systolic: 120,
        diastolic: 80,
        heartRate: 72,
      );

      expect(
        CareNestSyncService.toWonlexCommands(reading),
        ['bphrt,120,80,72,170,1,65,60'],
      );

      final json = CareNestSyncService.toRestPayload(reading);
      expect(json['protocol'], 'BLE_GATT_0x1810');
      expect(json['systolic'], 120);
      expect(json['diastolic'], 80);
      expect(json['heartRate'], 72);
    });

    test('converts SpO2 and temperature readings into Wonlex commands', () {
      final spo2 = VitalReading(
        protocol: 'BLE_BCI_SPO2',
        deviceName: 'BM1000C',
        rawHex: '80 32 00 62 4C',
        measuredAt: DateTime.utc(2026, 12, 10, 7, 0),
        spo2: 98,
        heartRate: 76,
      );
      expect(CareNestSyncService.toWonlexCommands(spo2), ['oxygen,1,98']);

      final temp = VitalReading(
        protocol: 'BLE_GATT_0x1809',
        deviceName: 'UT-201BLE',
        rawHex: '00 76 01 00 FF',
        measuredAt: DateTime.utc(2026, 12, 10, 7, 0),
        temperature: 37.4,
      );
      expect(CareNestSyncService.toWonlexCommands(temp), ['btemp2,1,37.4']);
    });
  });
}
