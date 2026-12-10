# CareNest BLE Companion App (`care_nest_ble_app`)

Ứng dụng Flutter đơn giản kết nối trực tiếp với **đồng hồ/thiết bị y tế Bluetooth LE (BLE)** hoặc **điện thoại giả lập nRF Connect**, giải mã raw bytes và đẩy dữ liệu về hệ thống **CareNest**.

## 1. Tính năng chính
* **Quét & Kết nối BLE đa nền tảng** (Android, iOS, Windows, macOS) thông qua `universal_ble`.
* **Giải mã chuẩn BLE y tế thực tế (`lib/services/ble_parsers.dart`):**
  * `0x180D` / `0x2A37`: Đồng hồ & cảm biến nhịp tim (BPM).
  * `0x1810` / `0x2A35`: Máy đo huyết áp chuẩn Bluetooth SIG (Systolic / Diastolic / Pulse Rate).
  * `0x1809` / `0x2A1C`: Nhiệt kế điện tử (`°C`).
  * `BCI Protocol`: Máy đo SpO2 BerryMed (5-byte packet qua BLE UART).
* **2 chế độ đồng bộ lên CareNest (`lib/services/carenest_sync_service.dart`):**
  1. **TCP Bridge (`127.0.0.1:18800`):** Tự chuyển đổi chỉ số BLE thành gói Wonlex `[3G*IMEI*LLLL*...]` gửi thẳng vào `iot-gateway`.
  2. **REST API (`POST /api/v1/devices/:id/ble-telemetry`):** Đẩy JSON kèm JWT token qua `api-gateway` (`:8080`) / `device-service` (`:3003`).

## 2. Chạy kiểm thử & Chạy ứng dụng

```bash
cd d:\project\tmdt\care_nest_ble_app
flutter pub get
flutter analyze
flutter test
```

Chạy trên điện thoại Android (khuyên dùng để quét BLE):
```bash
flutter run
```

> **Lưu ý khi chạy trên Windows Desktop:** Windows yêu cầu bật **Developer Mode** (`start ms-settings:developers`) để Flutter tạo symlink cho plugins (`universal_ble`, `permission_handler`, `shared_preferences`). Nếu chưa bật Developer Mode trên Windows, bạn có thể chạy thẳng trên điện thoại Android hoặc giả lập Android.
