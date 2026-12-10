enum SyncTransportMode {
  /// Converts BLE readings into Wonlex `[3G*IMEI*LLLL*...]` TCP packets and sends
  /// them directly to CareNest iot-gateway (:18800). Zero auth setup needed for local dev.
  tcpBridge,

  /// Sends normalized JSON to `POST /api/v1/devices/:id/ble-telemetry` with JWT token.
  restApi,
}

class SyncConfig {
  final String deviceImei;
  final SyncTransportMode mode;
  final String tcpHost;
  final int tcpPort;
  final String apiBaseUrl;
  final String jwtToken;
  final bool autoSync;

  const SyncConfig({
    this.deviceImei = '1234567890',
    this.mode = SyncTransportMode.tcpBridge,
    this.tcpHost = '127.0.0.1',
    this.tcpPort = 18800,
    this.apiBaseUrl = 'http://127.0.0.1:8080/api/v1',
    this.jwtToken = '',
    this.autoSync = true,
  });

  SyncConfig copyWith({
    String? deviceImei,
    SyncTransportMode? mode,
    String? tcpHost,
    int? tcpPort,
    String? apiBaseUrl,
    String? jwtToken,
    bool? autoSync,
  }) {
    return SyncConfig(
      deviceImei: deviceImei ?? this.deviceImei,
      mode: mode ?? this.mode,
      tcpHost: tcpHost ?? this.tcpHost,
      tcpPort: tcpPort ?? this.tcpPort,
      apiBaseUrl: apiBaseUrl ?? this.apiBaseUrl,
      jwtToken: jwtToken ?? this.jwtToken,
      autoSync: autoSync ?? this.autoSync,
    );
  }
}
