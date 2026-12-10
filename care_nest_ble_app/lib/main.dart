import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'providers/ble_app_provider.dart';
import 'screens/home_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const CareNestBleApp());
}

class CareNestBleApp extends StatelessWidget {
  const CareNestBleApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => BleAppProvider(),
      child: MaterialApp(
        title: 'CareNest BLE Companion',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorSchemeSeed: Colors.teal,
          useMaterial3: true,
        ),
        home: const HomeScreen(),
      ),
    );
  }
}
