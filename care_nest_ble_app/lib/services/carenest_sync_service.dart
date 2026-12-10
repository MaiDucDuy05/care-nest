import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import '../models/sync_config.dart';
import '../models/vital_reading.dart';

class SyncResult {
  final bool ok;
  final String transportSummary;
  final String? responseNote;

  const SyncResult({
    required this.ok,
    required this.transportSummary,
    this.responseNote,
  });
}

/// Syncs parsed BLE vital readings to CareNest Backend via either:
/// 1) TCP Bridge to iot-gateway (`[3G*IMEI*LLLL*...]`), or
/// 2) REST API (`POST /api/v1/devices/:id/ble-telemetry`).
class CareNestSyncService {
  static final _imeiRe = RegExp(r'^\d{10,15}$');

  /// Build Wonlex-compatible ASCII frame `[3G*{deviceId}*{LLLL}*{content}]`.
  static String buildWonlexPacket(String deviceImei, String content) {
    if (!_imeiRe.hasMatch(deviceImei)) {
      throw ArgumentError('IMEI must be 10-15 digits (got "$deviceImei")');
    }
    final byteLen = utf8.encode(content).length;
    final hexLen = byteLen.toRadixString(16).padLeft(4, '0').toUpperCase();
    return '[3G*$deviceImei*$hexLen*$content]';
  }

  /// Convert a [VitalReading] into one or more Wonlex telemetry commands.
  static List<String> toWonlexCommands(VitalReading reading) {
    final commands = <String>[];
    if (reading.systolic != null && reading.diastolic != null) {
      final hr = reading.heartRate ?? 75;
      commands.add('bphrt,${reading.systolic},${reading.diastolic},$hr,170,1,65,60');
    } else if (reading.heartRate != null && reading.spo2 == null) {
      commands.add('bphrt,120,80,${reading.heartRate},170,1,65,60');
    }
    if (reading.spo2 != null) {
      commands.add('oxygen,1,${reading.spo2}');
    }
    if (reading.temperature != null) {
      commands.add('btemp2,1,${reading.temperature!.toStringAsFixed(1)}');
    }
    return commands;
  }

  /// Build normalized JSON payload for `POST /api/v1/devices/:id/ble-telemetry`.
  static Map<String, dynamic> toRestPayload(VitalReading reading) {
    return {
      'type': 'BLE_VITALS',
      'protocol': reading.protocol,
      'rawHex': reading.rawHex,
      'measuredAt': reading.measuredAt.toUtc().toIso8601String(),
      if (reading.heartRate != null) 'heartRate': reading.heartRate,
      if (reading.systolic != null) 'systolic': reading.systolic,
      if (reading.diastolic != null) 'diastolic': reading.diastolic,
      if (reading.spo2 != null) 'spo2': reading.spo2,
      if (reading.temperature != null) 'temperature': reading.temperature,
    };
  }

  Future<SyncResult> syncReading(VitalReading reading, SyncConfig config) async {
    if (config.mode == SyncTransportMode.tcpBridge) {
      return _sendViaTcpBridge(reading, config);
    }
    return _sendViaRestApi(reading, config);
  }

  Future<SyncResult> sendSos(SyncConfig config) async {
    try {
      final packet = buildWonlexPacket(config.deviceImei, 'SOS');
      final ack = await _sendTcpPackets(config.tcpHost, config.tcpPort, [
        buildWonlexPacket(config.deviceImei, 'login'),
        packet,
      ]);
      return SyncResult(
        ok: true,
        transportSummary: packet,
        responseNote: ack.isEmpty ? 'Sent SOS via TCP' : 'ACK: $ack',
      );
    } catch (e) {
      return SyncResult(ok: false, transportSummary: 'SOS TCP error: $e');
    }
  }

  Future<SyncResult> _sendViaTcpBridge(VitalReading reading, SyncConfig config) async {
    final commands = toWonlexCommands(reading);
    if (commands.isEmpty) {
      return const SyncResult(ok: false, transportSummary: 'No vitals to transmit');
    }

    try {
      final packets = [
        buildWonlexPacket(config.deviceImei, 'login'),
        ...commands.map((c) => buildWonlexPacket(config.deviceImei, c)),
      ];
      final ack = await _sendTcpPackets(config.tcpHost, config.tcpPort, packets);
      return SyncResult(
        ok: true,
        transportSummary: packets.skip(1).join(' | '),
        responseNote: ack.isEmpty ? 'TCP delivered' : 'ACK: $ack',
      );
    } catch (e) {
      return SyncResult(
        ok: false,
        transportSummary: 'TCP ${config.tcpHost}:${config.tcpPort} failed: $e',
      );
    }
  }

  Future<String> _sendTcpPackets(String host, int port, List<String> packets) async {
    final socket = await Socket.connect(host, port, timeout: const Duration(seconds: 4));
    final buffer = StringBuffer();
    final sub = socket.listen((data) {
      buffer.write(utf8.decode(data, allowMalformed: true));
    });

    try {
      for (final p in packets) {
        socket.write(p);
        await socket.flush();
        await Future<void>.delayed(const Duration(milliseconds: 60));
      }
      await Future<void>.delayed(const Duration(milliseconds: 200));
      return buffer.toString().trim();
    } finally {
      await sub.cancel();
      socket.destroy();
    }
  }

  Future<SyncResult> _sendViaRestApi(VitalReading reading, SyncConfig config) async {
    final base = config.apiBaseUrl.replaceAll(RegExp(r'/+$'), '');
    final uri = Uri.parse('$base/devices/${config.deviceImei}/ble-telemetry');
    final payload = toRestPayload(reading);

    try {
      final headers = <String, String>{
        'Content-Type': 'application/json',
        if (config.jwtToken.trim().isNotEmpty)
          'Authorization': 'Bearer ${config.jwtToken.trim()}',
      };
      final res = await http
          .post(uri, headers: headers, body: jsonEncode(payload))
          .timeout(const Duration(seconds: 6));

      if (res.statusCode >= 200 && res.statusCode < 300) {
        return SyncResult(
          ok: true,
          transportSummary: 'POST $uri',
          responseNote: 'HTTP ${res.statusCode}: ${res.body}',
        );
      }
      return SyncResult(
        ok: false,
        transportSummary: 'POST $uri -> HTTP ${res.statusCode}',
        responseNote: res.body,
      );
    } catch (e) {
      return SyncResult(ok: false, transportSummary: 'REST error: $e');
    }
  }
}
