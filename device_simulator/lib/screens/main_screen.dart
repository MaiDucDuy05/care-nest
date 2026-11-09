import 'package:flutter/material.dart';
import 'widgets/status_header.dart';
import 'widgets/smart_watch_device.dart';
import 'widgets/developer_console.dart';

class MainScreen extends StatelessWidget {
  const MainScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            StatusHeader(),
            Expanded(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Left Pane: Interactive Realistic Smart Watch
                  SizedBox(
                    width: 380,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        color: Color(0xFF090D13),
                        border: Border(
                          right: BorderSide(color: Color(0xFF30363D), width: 1),
                        ),
                      ),
                      child: SmartWatchDevice(),
                    ),
                  ),

                  // Right Pane: Developer Console, 1-Click Presets & Live Logs
                  Expanded(
                    child: DeveloperConsole(),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
