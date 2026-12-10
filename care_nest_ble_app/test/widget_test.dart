import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:care_nest_ble_app/main.dart';

void main() {
  testWidgets('CareNestBleApp renders vital cards and navigation tabs', (WidgetTester tester) async {
    SharedPreferences.setMockInitialValues({});
    await tester.pumpWidget(const CareNestBleApp());
    await tester.pumpAndSettle();

    expect(find.text('CareNest BLE Companion'), findsOneWidget);
    expect(find.text('Nhịp tim'), findsOneWidget);
    expect(find.text('Huyết áp'), findsOneWidget);
    expect(find.text('SpO2'), findsOneWidget);
    expect(find.text('Thân nhiệt'), findsOneWidget);
    expect(find.text('Gửi SOS khẩn cấp'), findsOneWidget);
  });
}
