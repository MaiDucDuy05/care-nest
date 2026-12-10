enum LogDirection { bleRx, txServer, ack, error, info }

class SyncLogEntry {
  final DateTime timestamp;
  final LogDirection direction;
  final String message;

  const SyncLogEntry({
    required this.timestamp,
    required this.direction,
    required this.message,
  });
}
