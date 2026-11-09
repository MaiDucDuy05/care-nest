# Initialize all Kafka topics for CareNest platform on Windows
$topics = @(
  "alert.triggered",
  "notification.requests",
  "notification.send",
  "notification.sent",
  "notification.failed",
  "order.created",
  "order.paid",
  "order.refunded",
  "order.ready_to_ship",
  "order.shipped",
  "order.delivered",
  "inventory.reserved",
  "inventory.released",
  "iot.device.registered",
  "iot.heartbeat.received",
  "iot.location.received",
  "iot.vitals.received",
  "iot.sos.received",
  "iot.fall.received",
  "subscription.created",
  "subscription.renewed",
  "subscription.cancelled",
  "subscription.expired",
  "activation.code.created",
  "device.activation.requested",
  "device.activated",
  "shipment.created",
  "shipment.status_changed",
  "shipment.failed",
  "imei.allocated"
)

Write-Host "Creating Kafka topics in carenest-kafka container..." -ForegroundColor Cyan

foreach ($t in $topics) {
  docker exec carenest-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic $t --partitions 1 --replication-factor 1
}

Write-Host "`nAll CareNest Kafka topics initialized successfully!" -ForegroundColor Green
