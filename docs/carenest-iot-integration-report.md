# 🔌 BÁO CÁO KỸ THUẬT TÍCH HỢP THIẾT BỊ IOT THỰC TẾ — CARENEST
### *Chi tiết kiến trúc, giao thức và quy trình kiểm thử theo 2 phương thức: TCP Trực tiếp & Bluetooth (BLE) qua Mobile App*

> **Tài liệu liên quan:** [carenest-bmc-report.md](file:///d:/project/tmdt/docs/carenest-bmc-report.md) | **Mã nguồn giả lập TCP:** [device_simulator](file:///d:/project/tmdt/device_simulator)
> **Ngày cập nhật:** Tháng 12/2026

---

## 1. Tổng quan 2 Phương thức Tích hợp IoT tại CareNest

Trong mô hình **Cửa hàng chính hãng 1P + Giám sát sức khỏe IoT**, các thiết bị y tế trên thị trường không dùng chung một chuẩn kết nối duy nhất. CareNest chia việc tích hợp phần cứng thành **2 luồng kiến trúc song song**:

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ HƯỚNG 1: TCP TRỰC TIẾP (Thiết bị có SIM 4G / Wi-Fi độc lập)                  │
│                                                                              │
│  [Đồng hồ 4G GPS + SOS] ────(TCP Socket)────► [IoT TCP Gateway]              │
│  (Wonlex / Concox GT06)                          │                           │
└──────────────────────────────────────────────────┼───────────────────────────┘
                                                   ▼
                                          [Apache Kafka (KRaft)]
                                      (device.vitals / device.alerts)
                                                   ▲
┌──────────────────────────────────────────────────┼───────────────────────────┐
│ HƯỚNG 2: BLUETOOTH (BLE) QUA APP MOBILE          │                           │
│                                                  │ (HTTPS REST / MQTT / TCP) │
│  [Máy đo Huyết áp, SpO2,  ] ──(BLE GATT/SDK)──► [CareNest Mobile App]        │
│  [Đường huyết, Cân, Nhiệt ]                     (Giải mã bytes → JSON)       │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Bảng so sánh nhanh 2 phương thức

| Tiêu chí | Hướng 1: TCP Trực tiếp (4G / Wi-Fi) | Hướng 2: Bluetooth (BLE) qua App Mobile |
|:--|:--|:--|
| **Thiết bị áp dụng** | Đồng hồ 4G GPS + SOS cho người cao tuổi, nút bấm SOS 4G | Máy đo huyết áp, SpO2, đường huyết, nhiệt kế, cân thông minh, đồng hồ BLE |
| **Phụ thuộc điện thoại** | **Không** — người già chỉ cần đeo/bấm nút | **Có** — cần smartphone mở App CareNest ở gần khi đo |
| **Dữ liệu gốc truyền lên** | Chuỗi ASCII / Binary framing qua TCP Socket | Raw binary bytes qua BLE GATT / UART hoặc SDK |
| **Chi phí duy trì** | Có phí SIM 4G (~20–30k/tháng/thiết bị) | **0đ** phí mạng (dùng Wi-Fi/4G sẵn có của điện thoại) |
| **Độ khó bảo mật** | Cần xác thực IMEI/Device ID, chống giả mạo gói tin trên TCP | Dùng sẵn HTTPS + JWT Token của người dùng trên App |

---

## 2. Phương thức 1: Tích hợp qua TCP Trực tiếp (Direct TCP Socket)

### 2.1. Thiết bị áp dụng & Cách trỏ về Server CareNest
* **Thiết bị:** Các dòng đồng hồ 4G GPS + SOS OEM cho người cao tuổi sử dụng chuẩn **Wonlex (`[3G*...]`)**, **Concox (`GT06`)**, hoặc **SinoTrack (`H02`)**.
* **Cách cấu hình thực tế khi nhập hàng:** Thiết bị mặc định trỏ về server Trung Quốc của xưởng. Trước khi giao cho khách, kỹ thuật viên CareNest (hoặc xưởng OEM cấu hình sẵn theo lô) gửi lệnh SMS/cấu hình để trỏ IP/Port về **IoT TCP Gateway** của CareNest (ví dụ: `pw,123456,ip,<CARE_NEST_IP>,<PORT>#`).

### 2.2. Đặc tả giao thức thực tế (Đối chiếu từ `device_simulator`)
Trong mã nguồn [wonlex_protocol.dart](file:///d:/project/tmdt/device_simulator/lib/services/wonlex_protocol.dart) và [tcp_client_service.dart](file:///d:/project/tmdt/device_simulator/lib/services/tcp_client_service.dart) của dự án, chuẩn gói tin Wonlex được định nghĩa như sau:

* **Cấu trúc khung gói tin (Packet Frame):**
  ```text
  [3G*{deviceId}*{LLLL}*{content}]
  ```
  * `3G`: Header cố định của giao thức.
  * `deviceId`: Mã định danh thiết bị (10–15 chữ số, thường là IMEI).
  * `LLLL`: Độ dài byte UTF-8 của `content`, viết dưới dạng **Hex 4 ký tự viết hoa** (ví dụ `0005` cho chữ `login`).
  * `content`: Lệnh và tham số phân tách bằng dấu phẩy `,`.

* **Các bản tin thực tế thiết bị gửi lên Server:**

| Lệnh (`command`) | Hàm trong `device_simulator` | Payload mẫu gửi lên Server | Ý nghĩa & Xử lý trên Backend |
|:--|:--|:--|:--|
| `login` | `sendLogin()` | `[3G*1234567890*0005*login]` | Thiết bị đăng nhập, Server lưu mapping `deviceId ↔ socket`. |
| `SOS` | `sendSOS()` | `[3G*1234567890*0003*SOS]` | **Khẩn cấp:** Bắn thẳng vào topic `device.alerts` → Push < 5s. |
| `fall` | `sendFall()` | `[3G*1234567890*0004*fall]` | **Té ngã:** Bắn thẳng vào topic `device.alerts` → Push < 5s. |
| `bphrt` | `sendBPHRT(...)` | `[3G*1234567890*001B*bphrt,120,80,75,170,1,65,60]` | Huyết áp tâm thu (120), tâm trương (80), nhịp tim (75) + thông số cơ thể. |
| `oxygen` | `sendOxygen(...)` | `[3G*1234567890*000B*oxygen,1,98]` | Chỉ số SpO2 (`98%`). |
| `btemp2` | `sendBtemp2(...)` | `[3G*1234567890*000B*btemp2,1,36.8]` | Nhiệt độ cơ thể (`36.8°C`). |
| `LK` | `sendLK(...)` | `[3G*1234567890*000B*LK,1500,0,85]` | Heartbeat định kỳ: số bước (`1500`), lật người (`0`), % pin (`85%`). |
| `UD` | `sendUD(...)` | `[3G*1234567890*...*UD,...]` | Dữ liệu tọa độ GPS (latitude, longitude, tốc độ, trạng thái fix). |

### 2.3. Yêu cầu kỹ thuật phía IoT TCP Gateway (Backend)
1. **Xử lý TCP Sticky/Fragmented Packets:** Một lần đọc `socket.on('data')` có thể nhận nửa gói tin hoặc 2–3 gói tin dính nhau. Server phải dùng buffer gom dữ liệu và tách theo cặp dấu `[` và `]`.
2. **Kiểm tra độ dài `LLLL` & Phản hồi ACK:** Server kiểm tra độ dài UTF-8 của `content` khớp với `LLLL`, sau đó gửi lại gói tin phản hồi (ví dụ `[3G*1234567890*0002*LK]` cho heartbeat) để đồng hồ biết đã gửi thành công và không gửi lại liên tục gây tốn pin/4G.
3. **Kiểm thử (Testing):** Chạy trực tiếp ứng dụng Flutter **`device_simulator`** kết nối tới `host:port` của IoT TCP Gateway để kiểm tra toàn bộ kịch bản bình thường và kịch bản báo động (`SOS`, `fall`, huyết áp cao, tụt SpO2).

---

## 3. Phương thức 2: Tích hợp qua Bluetooth (BLE) trên App Mobile CareNest

### 3.1. Luồng dữ liệu đầu-cuối (End-to-End Flow)
```text
[1. Máy đo BLE] ──(Bluetooth LE)──► [2. App CareNest] ──(HTTPS POST / MQTT)──► [3. Backend API]
   (Raw bytes)                       (Parse → JSON)                              (Kafka + DB)
```
Khác với đồng hồ 4G, các máy đo chỉ số cơ bản (huyết áp, đường huyết, SpO2, nhiệt kế, cân) chỉ có chip BLE tiết kiệm pin. **App Mobile CareNest** đóng vai trò là bộ chuyển đổi (BLE-to-Cloud Bridge).

### 3.2. Ba nhóm giao thức BLE thực tế cần triển khai trên App

#### Nhóm A: Chuẩn mở Bluetooth SIG GATT (A&D Medical, Accu-Chek, Contour, Polar)
Các thiết bị tuân thủ chuẩn quốc tế sử dụng các Service UUID và Characteristic UUID cố định:

| Loại thiết bị | Model tiêu biểu | Service UUID | Characteristic UUID | Ghi chú kỹ thuật quan trọng |
|:--|:--|:--|:--|:--|
| **Huyết áp** | A&D `UA-651BLE` | `0x1810` | `0x2A35` (Indicate/Notify) | Cần BLE Bonding lần đầu; đánh thức máy trước khi quét. |
| **Cân thông minh** | A&D `UC-352BLE` | `0x181D` | `0x2A9D` (Indicate) | Đọc flag để xác định đơn vị `kg` hay `lb`. |
| **Nhiệt kế** | A&D `UT-201BLE-A` | `0x1809` | `0x2A1C` (Indicate) | Giá trị nhiệt độ mã hóa dạng IEEE-11073 FLOAT. |
| **Đường huyết** | `Contour Next One` / `Accu-Chek Instant` | `0x1808` | `0x2A18` (Notify) + `0x2A52` (RACP) | Gửi `[0x01, 0x01]` vào `0x2A52` để kéo toàn bộ lịch sử đo. |
| **Nhịp tim** | `Polar H10` / PineTime | `0x180D` | `0x2A37` (Notify) | Byte 0 xác định giá trị BPM là 8-bit hay 16-bit. |

* **Ví dụ thực tế giải mã Characteristic `0x2A35` (Đo huyết áp):**
  Khi máy gửi mảng byte `04 78 00 50 00 5F 00 48 00`:
  * Byte `04`: Flags = `0x04` (đơn vị `mmHg`, có kèm trường Nhịp tim).
  * Byte `78 00`: `0x0078` = **120 mmHg** (Tâm thu / Systolic).
  * Byte `50 00`: `0x0050` = **80 mmHg** (Tâm trương / Diastolic).
  * Byte `5F 00`: `0x005F` = **95 mmHg** (Trung bình / MAP).
  * Byte `48 00`: `0x0048` = **72 bpm** (Nhịp tim / Pulse Rate).

#### Nhóm B: Giao thức nhị phân mở qua BLE UART (BerryMed `BM1000C/E`)
Máy đo SpO2 BerryMed truyền liên tục các gói **5 byte** theo tài liệu `BCI_Protocol`:
* **Byte 0:** Status (Bit 4 = `0` nghĩa là có ngón tay trong máy).
* **Byte 1:** Sóng Pleth (để vẽ đồ thị nhịp tim nếu cần).
* **Byte 2:** Cờ mở rộng.
* **Byte 3:** **SpO2 (%)** (lấy `bytes[3] & 0x7f`).
* **Byte 4:** **Pulse Rate (bpm)** (lấy `bytes[4] & 0x7f`).

```typescript
// Hàm giải mã 5 byte BCI Protocol trên App Mobile
function parseBerryMedPacket(bytes: Uint8Array) {
  if (bytes.length < 5) return null;
  const fingerPresent = (bytes[0] & 0x10) === 0;
  const spo2 = bytes[3] & 0x7f;
  const pulseRate = bytes[4] & 0x7f;
  if (!fingerPresent || spo2 === 127 || pulseRate === 127) return null;
  return { spo2, pulseRate };
}
```

#### Nhóm C: Tích hợp qua SDK chính hãng (Omron, Polar ECG, Đồng hồ OEM)
* Với **Omron** (huyết áp) hoặc **Đồng hồ OEM** (Veepoo/FitCloudPro), hãng khóa quy trình handshake riêng. Dev nhúng thư viện SDK Android (`.aar`) và iOS (`.xcframework`) vào dự án Flutter/React Native thông qua Native Bridge (MethodChannel / Native Module), sau đó gọi hàm kết nối có sẵn của SDK để nhận callback dữ liệu.

### 3.3. Chuẩn hóa Payload đẩy từ App Mobile lên Server CareNest
Sau khi giải mã từ BLE, App Mobile đóng gói thành JSON thống nhất (kèm **Offline Queue** bằng SQLite/Hive để lưu tạm nếu điện thoại mất mạng rồi tự động gửi lại khi có Wi-Fi/4G):

```json
POST /api/v1/devices/vitals
Authorization: Bearer <USER_JWT_TOKEN>

{
  "deviceId": "UA651BLE-001122",
  "protocol": "BLE_GATT_0x1810",
  "type": "BLOOD_PRESSURE",
  "data": {
    "systolic": 148,
    "diastolic": 94,
    "pulseRate": 82,
    "unit": "mmHg"
  },
  "measuredAt": "2026-12-09T15:10:00Z"
}
```

### 3.4. Quy trình Kiểm thử BLE không cần máy thật (dùng nRF Connect)
Khi chưa nhập thiết bị vật lý về kho, dev dùng **2 điện thoại**:
1. **Điện thoại A (Thiết bị giả):** Cài **nRF Connect for Mobile** $\rightarrow$ vào **Configure GATT Server** $\rightarrow$ thêm Service `0x1810` (hoặc `0x1808`, `0x1809`) và Characteristic tương ứng (`0x2A35` bật Indicate/Notify + Descriptor `0x2902`). Vào tab **Advertiser** bật phát sóng Service UUID đó.
2. **Điện thoại B (App CareNest):** Quét thấy thiết bị giả lập $\rightarrow$ Kết nối $\rightarrow$ Bật Notify/Indicate.
3. **Bắn dữ liệu test:** Trên Điện thoại A, bấm **Send** gửi chuỗi hex `04 78 00 50 00 5F 00 48 00` (bình thường) hoặc `04 A5 00 64 00 7A 00 6E 00` (165/100 mmHg, 110 bpm — vượt ngưỡng) để test toàn bộ luồng từ App lên Backend và cảnh báo Caregiver.

---

## 4. Lộ trình Triển khai Đề xuất cho Team Kỹ thuật CareNest

1. **Tuần 1–2 (Tận dụng `device_simulator` sẵn có):** Hoàn thiện **IoT TCP Gateway** & **Alert Engine** trên Backend để nhận trọn vẹn các bản tin Wonlex (`bphrt`, `oxygen`, `btemp2`, `SOS`, `fall`).
2. **Tuần 3–6 (Xây BLE Engine trên Mobile App):**
   * Viết trước bộ parser chuẩn Bluetooth SIG GATT (`0x1810`, `0x1808`, `0x1809`, `0x181D`, `0x180D`) và `BCI_Protocol`, test bằng **nRF Connect**.
   * Đặt mua **1 mẫu thật** của từng dòng máy chủ lực (A&D `UA-651BLE`, BerryMed `BM1000C`, `Accu-Chek Instant`, 1 đồng hồ 4G OEM) để verify thực tế trước khi nhập lô hàng đầu tiên.
