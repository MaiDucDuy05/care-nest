# 🏥 CARENEST — BÁO CÁO BUSINESS MODEL CANVAS
### *Cửa hàng y tế chính hãng trực tiếp (1P) tích hợp nền tảng giám sát IoT — không qua trung gian*

> **CareNest** — *"Buy right. Care always."*
> **Phiên bản:** v3.0 (Direct 1P Store + IoT BLE/TCP Integration) | **Ngày:** Tháng 12/2026
> **Mô hình:** Direct-to-Consumer (1P Official Store) + B2B Direct + IoT Health Monitoring SaaS

---

## MỤC LỤC

1. [Tổng quan Business Model Canvas](#1-tổng-quan-business-model-canvas)
2. [Khối 1 — Customer Segments](#2-khối-1--customer-segments-phân-khúc-khách-hàng)
3. [Khối 2 — Value Propositions](#3-khối-2--value-propositions-giá-trị-đề-xuất)
4. [Khối 3 — Channels](#4-khối-3--channels-kênh-tiếp-cận)
5. [Khối 4 — Customer Relationships](#5-khối-4--customer-relationships-quan-hệ-khách-hàng)
6. [Khối 5 — Revenue Streams](#6-khối-5--revenue-streams-dòng-doanh-thu)
7. [Khối 6 — Key Resources](#7-khối-6--key-resources-nguồn-lực-chính)
8. [Khối 7 — Key Activities](#8-khối-7--key-activities-hoạt-động-chính)
9. [Khối 8 — Key Partnerships](#9-khối-8--key-partnerships-đối-tác-chính)
10. [Khối 9 — Cost Structure](#10-khối-9--cost-structure-cơ-cấu-chi-phí)
11. [Tài chính & Break-even](#11-tài-chính--break-even)
12. [Go-to-Market Roadmap](#12-go-to-market-roadmap--lộ-trình-từ-số-0)
13. [KPI Dashboard](#13-kpi-dashboard)
14. [Rủi ro & Giảm thiểu](#14-rủi-ro--giảm-thiểu)
15. [Tech Stack & Kiến trúc](#15-tech-stack--kiến-trúc-xây-mới-hoàn-toàn)
16. [Executive Summary](#16-executive-summary)
17. [Phụ lục](#phụ-lục)

---

## 1. Tổng quan Business Model Canvas

### 1.1. Sơ đồ Canvas 9 khối

```
╔══════════════════╦═══════════════════════╦══════════════════════╦══════════════════════╦══════════════════════╗
║  KEY PARTNERS    ║  KEY ACTIVITIES       ║                      ║  VALUE PROPOSITIONS  ║  CUSTOMER            ║
║                  ║                       ║   KEY RESOURCES      ║                      ║  RELATIONSHIPS       ║
║ • Hãng SX & OEM  ║ • Nhập hàng trực tiếp ║                      ║ Người mua (B2C):     ║                      ║
║   thiết bị y tế  ║   từ hãng / OEM       ║ • Nguồn hàng chính   ║ • 100% chính hãng,   ║ • Bảo hành 1-đổi-1   ║
║   IoT (nhập gốc) ║ • Kiểm định BLE/SDK   ║   hãng không qua     ║   cửa hàng phân phối ║   trực tiếp từ hãng  ║
║ • Cổng thanh     ║   trước khi nhập lô   ║   trung gian         ║   trực tiếp          ║ • Onboarding wizard  ║
║   toán (VNPay,   ║ • Xây dựng Web + App  ║ • Kho vận & tồn kho  ║ • Kết nối BLE tự động║ • Hotline kích hoạt  ║
║   MoMo, ZaloPay) ║   Mobile (BLE bridge) ║ • Đội ngũ kỹ thuật   ║   vào App CareNest   ║ • Push alerts        ║
║ • GHN / GHTK    ║ • Vận hành kho & giao ║   Full-stack + Mobile║ • Giám sát chỉ số cơ ║ • Monthly report     ║
║ • Cloud AWS/GCP  ║   hàng trực tiếp      ║ • Giấy phép mua bán  ║   bản 24/7           ║ • Nhắc gia hạn & mua ║
║ • Viện dưỡng lão ║ • Marketing & Growth  ║   TTBYT (Sở Y tế)    ║ • Cảnh báo < 5 giây  ║   lại vật tư tiêu hao║
║ • Phòng khám     ║ • Hỗ trợ KH & bảo     ║ • Vốn lưu động &     ║                      ║                      ║
║ • Đơn vị         ║   hành trực tiếp      ║   seed funding       ║ Khách hàng B2B:      ║ Khách hàng B2B:      ║
║   kiểm định TTBYT║                       ║ • Thương hiệu        ║ • Thiết bị giá gốc + ║ • Triển khai tận nơi ║
║                  ║                       ║                      ║   Fleet Dashboard    ║ • Dedicated support  ║
╠══════════════════╩═══════════════════════╩══════════════════════╩══════════════════════╣  CUSTOMER SEGMENTS   ║
║  COST STRUCTURE                                                  REVENUE STREAMS       ║                      ║
║                                                                                        ║ • Gia đình có người  ║
║  Fixed: Nhân sự ~300–380tr/th, Cloud ~40tr/th,                   • Bán lẻ thiết bị y  ║   cao tuổi           ║
║         Kho bãi + Văn phòng, Legal                                 tế (Margin 22–32%)  ║ • Bệnh nhân mãn tính ║
║                                                                  • Thuê bao giám sát  ║ • Caregiver          ║
║  Variable: Giá vốn hàng bán (COGS 68–75%),                       • Vật tư tiêu hao    ║ • Viện dưỡng lão,    ║
║            Marketing CAC, Phí TT (1.5–2.5%), Ship                  định kỳ (que thử..) ║   phòng khám (B2B)   ║
║                                                                  • Hợp đồng B2B        ║                      ║
║  Vốn Year 1: ~7–9 tỷ (gồm vốn nhập hàng)  Break-even: Tháng 14–18                     ║                      ║
╚════════════════════════════════════════════════════════════════════════════════════════╩══════════════════════╝
```

### 1.2. Vòng giá trị khép kín — Mô hình 1P Direct + IoT của CareNest

```
                    ┌─────────────────────────────────────────┐
                    │         VÒNG GIÁ TRỊ KHÉP KÍN          │
                    └─────────────────────────────────────────┘
          ┌──────────────────────┐        ┌──────────────────────┐
          │  🛒 MUA HÀNG TRỰC TIẾP│        │  💡 GỢI Ý & UPSELL   │
          │  Thiết bị y tế chính │        │  Gia hạn gói,        │
          │  hãng từ kho CareNest│        │  vật tư tiêu hao     │
          │  (Không trung gian)  │        │  (que thử, pin...)   │
          └──────────┬───────────┘        └──────────▲───────────┘
                     │                               │
          ┌──────────▼───────────┐        ┌──────────┴───────────┐
          │  ⚡ KÍCH HOẠT BLE/QR │        │  🚨 CẢNH BÁO REALTIME│
          │  Mở App CareNest     ├───────►│  Chỉ số vượt ngưỡng  │
          │  Bắt sóng BLE thiết  │        │  Huyết áp / SpO2 /   │
          │  bị → đồng bộ server │◄───────┤  Đường huyết < 5 giây│
          └──────────┬───────────┘        └──────────▲───────────┘
                     │                               │
          ┌──────────▼───────────────────────────────┴───────────┐
          │              📊 GIÁM SÁT LIÊN TỤC 24/7              │
          │     Sinh hiệu cơ bản | Lịch sử đo | Dashboard       │
          └───────────────────────────────────────────────────────┘
```

> **Đối thủ (Shopee / Lazada / Tiki):** `[Bán hàng qua nhiều shop tạp nham] → [Không đồng bộ dữ liệu] → STOP`
> **Chuỗi nhà thuốc / cửa hàng TTBYT:** `[Bán hàng] → [Dùng app rời rạc của từng hãng] → STOP`
> **CareNest (1P):** `[Phân phối trực tiếp] → [1 App duy nhất kết nối BLE] → [Giám sát & Cảnh báo] → [Mua vật tư định kỳ]`

### 1.3. Ba trụ cột kinh doanh

```
TRỤ CỘT 1: PHÂN PHỐI TRỰC TIẾP (1P)   TRỤ CỘT 2: IOT BLE & CSSK        TRỤ CỘT 3: DATA & RETENTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━    ━━━━━━━━━━━━━━━━━━━━━━━━━━
Cửa hàng chính hãng, không trung gian  Tích hợp BLE trực tiếp vào App   Dữ liệu sức khỏe → insights
Kiểm soát 100% nguồn gốc & chất lượng  Thiết bị đo chỉ số cơ bản        Nhắc mua lại vật tư tiêu hao
Kho vận, thanh toán, giao hàng         (Huyết áp, SpO2, Đường huyết,    Báo cáo sức khỏe định kỳ
Bảo hành trực tiếp 1-đổi-1             Nhiệt độ, Cân, Nhịp tim)         Gợi ý nâng cấp thiết bị
Biên lợi nhuận bán lẻ 22–32%           Cảnh báo realtime < 5 giây       (Giai đoạn 2–3)
```

---

## 2. Khối 1 — Customer Segments (Phân Khúc Khách Hàng)

### 2.1. Bản đồ phân khúc tổng thể

| # | Phân khúc | Mô tả | Quy mô (VN 2026) | Ưu tiên |
|:--|:--|:--|:--|:--|
| 1 | **B2C — Gia đình người cao tuổi** | Con cái 30–55 tuổi, mua thiết bị đo cơ bản cho cha mẹ >60 tuổi, thu nhập trung lưu+, sống xa | ~12 triệu hộ | 🔴 MVP |
| 2 | **B2C — Người bệnh mãn tính** | Huyết áp, tiểu đường, tim mạch, COPD — cần đo và lưu chỉ số hàng ngày tại nhà | ~17 triệu người | 🔴 MVP |
| 3 | **B2C — Caregiver (người chăm sóc)** | Người thân trực tiếp theo dõi — nhận cảnh báo, xem biểu đồ sức khỏe của cha mẹ từ xa | ~8 triệu người | 🔴 MVP |
| 4 | **B2B — Viện dưỡng lão / Phòng khám** | Mua số lượng lớn trực tiếp từ CareNest (giá sỉ + hóa đơn VAT), quản lý nhiều bệnh nhân tập trung | ~600 viện + hàng nghìn PK | 🟡 Giai đoạn 2 |

> *Lưu ý: Do chuyển sang mô hình **cửa hàng chính phân phối trực tiếp (1P)**, CareNest **loại bỏ phân khúc Nhà bán thứ 3 (Sellers)** để tập trung toàn bộ nguồn lực vào chất lượng sản phẩm, trải nghiệm tích hợp IoT đồng nhất và tối ưu biên lợi nhuận.*

### 2.2. Bối cảnh thị trường Việt Nam — Tại sao NOW?

```
DÂN SỐ GIÀ HÓA:
  2020: Người >60 tuổi = 11,4 triệu (11,9% dân số)
  2026: Người >60 tuổi = ~14 triệu  (14,2% dân số)   ← Hiện tại
  2040: Người >60 tuổi = ~22 triệu  (21,0% dân số)   ← Dự báo

XU HƯỚNG HÀNH VI:
  ✅ 92% hộ gia đình VN có smartphone (2025)
  ✅ TMĐT y tế tăng 28%/năm (2023–2026)
  ✅ Con cái sống xa cha mẹ tăng do đô thị hóa
  ✅ Nhu cầu theo dõi chỉ số cơ bản tại nhà (huyết áp, đường huyết, SpO2) tăng mạnh

NỖI ĐAU CHƯA ĐƯỢC GIẢI QUYẾT:
  ❌ Mua thiết bị trên sàn TMĐT chung → sợ hàng giả, hàng trôi nổi, bảo hành đùn đẩy
  ❌ Mỗi thiết bị 1 app riêng của hãng (máy đo huyết áp 1 app, đường huyết 1 app) → rất rối
  ❌ Cha mẹ đo xong không ghi chép → con cái không biết chỉ số bất thường
  ❌ Không có cửa hàng chính hãng nào tích hợp sẵn IoT monitoring cho thiết bị phổ thông
```

### 2.3. Persona chi tiết — 2 nhân vật đại diện

#### 👩 Persona A — Chị Mai (B2C — Người mua chính)
```
Chị Nguyễn Thị Mai, 38 tuổi | Kế toán | TP.HCM | Thu nhập: 20 triệu/tháng
Hoàn cảnh: Cha mẹ 68 tuổi ở Đà Nẵng, sống một mình, cha bị huyết áp cao & tiểu đường
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PAIN POINTS:
  ❌ Lo cha bị tăng huyết áp hoặc hạ đường huyết không ai biết → gọi điện 5–6 lần/ngày
  ❌ Mua máy đo trên sàn TMĐT → sợ hàng nhái, sai số, hỏng không biết bắt đền ai
  ❌ Mua 3 máy (huyết áp, đường huyết, SpO2) phải cài 3 app khác nhau → cha mẹ không dùng nổi
  ❌ Khoảng cách HCM–Đà Nẵng → không thể theo dõi chỉ số hàng ngày

KỲ VỌNG:
  ✅ Mua trực tiếp từ cửa hàng chính hãng uy tín, bảo hành 1-đổi-1 rõ ràng
  ✅ Tất cả thiết bị (huyết áp, SpO2, đường huyết, cân) gom chung vào 1 App CareNest duy nhất
  ✅ Cha chỉ cần bấm nút đo, App tự bắt sóng BLE và gửi kết quả về điện thoại của chị Mai
  ✅ Tự động cảnh báo ngay khi chỉ số vượt ngưỡng nguy hiểm (< 5 giây)

HÀNH VI MUA:
  → Tìm kiếm Google: "máy đo huyết áp kết nối điện thoại cho người già"
  → Hỏi group Zalo "Chăm sóc bố mẹ ở quê"
  → Sẵn sàng trả 1,5–4 triệu cho bộ thiết bị cơ bản + 99k/tháng cho gói giám sát gia đình
```

#### 👩‍⚕️ Persona B — Bà Hoa (B2B Tổ chức)
```
Bà Lê Thị Hoa, 52 tuổi | GĐ viện dưỡng lão tư nhân | TP.HCM | 80 người cao tuổi
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PAIN POINTS:
  ❌ Quản lý chỉ số sinh hiệu của 80 cụ thủ công trên giấy/Excel → mất thời gian, dễ sai sót
  ❌ Mua thiết bị từ nhiều nguồn → không đồng bộ được dữ liệu, khó bảo hành tập trung
  ❌ Chưa có hệ thống cảnh báo tập trung khi chỉ số cụ nào đó bất thường

KỲ VỌNG:
  ✅ Mua trọn bộ thiết bị trực tiếp từ nhà phân phối chính (CareNest) có hóa đơn VAT đầy đủ
  ✅ Một dashboard quản lý tập trung tất cả 80 người cao tuổi
  ✅ Giá sỉ B2B ưu đãi + bảo hành/đổi thiết bị lỗi nhanh trong 24–48h
```

### 2.4. Customer Journey Map — B2C

```
GIAI ĐOẠN  │ Nhận biết    │ Cân nhắc      │ Quyết định    │ Kích hoạt     │ Giữ chân      │ Giới thiệu
───────────────────────────────────────────────────────────────────────────────────────────────────────────
HÀNH ĐỘNG  │ Thấy quảng   │ Xem chứng chỉ │ Đặt hàng      │ Nhận hàng →   │ Đo hàng ngày, │ Chia sẻ
           │ cáo, bài SEO │ chính hãng,   │ combo thiết   │ mở App Care-  │ nhận cảnh báo │ với anh chị
           │ video test   │ so sánh máy,  │ bị + gói      │ Nest kết nối  │ & báo cáo,    │ em, referral
           │ BLE thực tế  │ hỏi tư vấn    │ giám sát      │ BLE trong 30s │ mua que thử   │ code
───────────────────────────────────────────────────────────────────────────────────────────────────────────
CẢM XÚC   │ 😟 Lo lắng   │ 🤔 Cân nhắc   │ 😌 Tin tưởng  │ 😊 Hài lòng   │ 😍 Yên tâm    │ 🤩 Tự hào
           │ sức khỏe     │ độ chính xác  │ vì mua chính  │ vì kết nối    │ vì mọi chỉ số │ giới thiệu
           │ cha mẹ       │ & bảo hành    │ hãng 1P       │ cực nhanh     │ đều rõ ràng   │ người quen
───────────────────────────────────────────────────────────────────────────────────────────────────────────
ĐIỂM CHẠM  │ FB/Zalo Ads  │ Trang SP,     │ Checkout,     │ Hộp hàng có   │ App Push,     │ Referral
           │ SEO blog     │ video demo    │ voucher combo │ QR hướng dẫn, │ Zalo ZNS,     │ program,
           │ TikTok       │ app kết nối   │ COD / Online  │ Hotline hỗ trợ│ nhắc mua vật tư│ review quà
```

### 2.5. Quy mô thị trường (TAM → SAM → SOM)

```
TAM — Total Addressable Market:
  Thị trường thiết bị y tế gia đình & TMĐT y tế VN dự báo > $2 tỷ USD (2028)
  CAGR 2024–2028: ~22%/năm
  Dân số >60 tuổi: 14 triệu (2026) → 22 triệu (2040)

SAM — Serviceable Addressable Market:
  Hộ gia đình thành thị/cận thành thị có smartphone, nhu cầu thiết bị đo cơ bản tại nhà
  ~$350–500 triệu USD (2028)

SOM — Serviceable Obtainable Market (Mục tiêu CareNest 1P):
  Năm 1: ~20–25 tỷ doanh thu bán lẻ trực tiếp + dịch vụ (~800K–1M USD)
  Năm 3: ~150–250 tỷ doanh thu (~6–10M USD)
```

---

## 3. Khối 2 — Value Propositions (Giá Trị Đề Xuất)

### 3.1. Tuyên ngôn giá trị

> **"CareNest — Cửa hàng thiết bị y tế chính hãng tích hợp IoT thông minh, không qua trung gian."**
>
> Mọi thiết bị đo chỉ số cơ bản (huyết áp, đường huyết, SpO2, nhiệt độ, cân, nhịp tim) được CareNest nhập chính ngạch, kiểm định kết nối BLE sẵn và đồng bộ vào **một nền tảng duy nhất**.

### 3.2. Value Proposition Canvas

#### Cho Người Mua / Gia Đình

| Pain Points | Gain Goals | Pain Relievers | Gain Creators |
|:--|:--|:--|:--|
| Sợ mua nhầm hàng giả trên sàn tạp nham | Mua hàng chính hãng 100% giá gốc phân phối | CareNest nhập trực tiếp từ hãng/OEM, xuất hóa đơn đầy đủ | Tem xác thực CareNest + số lưu hành Bộ Y Tế minh bạch |
| Mỗi máy phải cài 1 app khác nhau | 1 App duy nhất quản lý mọi chỉ số | App CareNest đọc trực tiếp BLE GATT / SDK của tất cả máy bán ra | Dashboard tổng hợp: Huyết áp + Đường huyết + SpO2 + Cân |
| Không biết kịp khi người thân gặp sự cố | Biết ngay trong vòng 5 giây | App đẩy dữ liệu BLE qua HTTP/TCP lên Server → Push Alert <5s | Cảnh báo tức thì cho cả gia đình (Multi-caregiver) |
| Bảo hành rắc rối khi mua qua trung gian | Hậu mãi minh bạch, đổi trả nhanh | CareNest tự chịu trách nhiệm bảo hành, không đùn đẩy | Bảo hành 1-đổi-1 tại kho CareNest trong 7 ngày |

#### Cho Tổ Chức B2B (Viện dưỡng lão, Phòng khám)

| Pain Points | Gain Goals | Pain Relievers | Gain Creators |
|:--|:--|:--|:--|
| Mua thiết bị nhiều nơi, dữ liệu rời rạc | Giải pháp đồng bộ phần cứng + phần mềm | CareNest cung cấp trọn gói Thiết bị + Gateway BLE/App + Fleet Dashboard | 1 màn hình quản lý 80+ bệnh nhân |
| Chi phí trung gian cao | Giá sỉ trực tiếp từ nhà phân phối | Không qua sàn trung gian, chiết khấu theo số lượng | Hóa đơn VAT, hợp đồng bảo trì định kỳ |

### 3.3. So sánh cạnh tranh toàn diện

| Tiêu chí | Shopee / Lazada | Cửa hàng TTBYT truyền thống | **CareNest (1P + IoT)** |
|:--|:--|:--|:--|
| Nguồn gốc & chất lượng | ❌ Rất rủi ro (nhiều shop tạp) | ✅ | ✅✅ **100% chính hãng, nhập trực tiếp** |
| Giá & biên kiểm soát | Cạnh tranh phá giá | Cao (qua nhiều cấp) | ✅ Giá tốt, không qua trung gian |
| Đồng bộ nhiều máy vào 1 App | ❌ | ❌ (Mỗi hãng 1 app riêng) | ✅✅ **1 App duy nhất kết nối BLE** |
| Giám sát từ xa & Cảnh báo <5s | ❌ | ❌ | ✅✅ **Độc quyền phân khúc phổ thông** |
| Caregiver network (gia đình) | ❌ | ❌ | ✅ Multi-caregiver |
| Bảo hành trực tiếp 1 đầu mối | ❌ Đùn đẩy giữa sàn & shop | ✅ | ✅✅ 1-đổi-1 trực tiếp |

---

## 4. Khối 3 — Channels (Kênh Tiếp Cận)

### 4.1. Ma trận kênh theo giai đoạn

| Kênh | Giai đoạn | CAC Ước tính | Ghi chú |
|:--|:--|:--|:--|
| **Website CareNest (1P Store)** | MVP | Thấp | Kênh bán hàng chính, SEO & checkout |
| **App Mobile CareNest (iOS/Android)** | MVP | — | **Bắt buộc có sớm** vì là cầu nối BLE trực tiếp với thiết bị |
| **SEO Content Y tế** | MVP → T4+ | 50–150k (dài hạn) | Blog hướng dẫn đo huyết áp, tiểu đường, chọn máy chính hãng |
| **Facebook / TikTok / Reels** | MVP | 180–400k | Video thực tế: "Bấm nút đo huyết áp, 3 giây sau điện thoại con cái báo ngay" |
| **Zalo OA + Zalo Ads** | MVP | 150–300k | Tiếp cận nhóm 35–55 tuổi và gửi thông báo đơn hàng / cảnh báo |
| **Google Search Ads** | T4+ | 100–250k | High-intent: "máy đo huyết áp Omron/A&D chính hãng", "máy đo đường huyết" |
| **Referral Program** | T4+ | 50–100k | Tặng voucher mua vật tư tiêu hao (que thử, pin) khi giới thiệu người thân |
| **B2B Direct Sales** | Giai đoạn 2 | 2–8 triệu/deal | Tiếp cận trực tiếp viện dưỡng lão, phòng khám tư nhân |

### 4.2. AARRR Funnel chi tiết

```
A — ACQUISITION (Thu hút):   Target 3.000–5.000 visitors/ngày (T6)
  → Paid (FB/Zalo/Google 60%), Organic SEO/Video (25%), Referral (15%)

A — ACTIVATION (Kích hoạt):    Target >80% kết nối BLE thiết bị trong 7 ngày
  → Hộp sản phẩm có tờ hướng dẫn khổ lớn + mã QR tải App CareNest
  → Mở App → Bật Bluetooth → Bấm nút trên máy → Tự nhận diện & đồng bộ

R — RETENTION (Giữ chân):      Target D30 >60%, D90 >45%
  → Push cảnh báo chỉ số bất thường + Báo cáo sức khỏe tuần/tháng (PDF)
  → Nhắc mua lại vật tư tiêu hao (que thử đường huyết hết sau 30–60 ngày)

R — REFERRAL (Giới thiệu):     Target K-factor > 0.25
  → Mời thêm người thân làm Caregiver → tự thấy tiện và mua thêm cho gia đình bên ngoại/nội

R — REVENUE (Doanh thu):       Target AOV 1.8–2.5tr/đơn + ARPU SaaS 99–199k/tháng
  → Bán combo thiết bị (Huyết áp + SpO2 + Nhiệt kế)
  → Upsell gói giám sát 6/12 tháng + vật tư tiêu hao định kỳ
```

---

## 5. Khối 4 — Customer Relationships (Quan Hệ Khách Hàng)

### 5.1. Ma trận quan hệ theo vòng đời

| Giai đoạn | Trigger | Kênh | Nội dung | Mục tiêu |
|:--|:--|:--|:--|:--|
| **Pre-purchase** | Ghé web/inbox | Live chat / Zalo | Tư vấn chọn máy đúng bệnh lý, cam kết chính hãng | Tăng conversion |
| **Purchase** | Đặt hàng | Zalo ZNS / Email | Xác nhận đơn, mã vận đơn từ kho CareNest | Tin tưởng |
| **Onboarding D+1** | Giao hàng thành công | App + Hotline | Video 60 giây hướng dẫn ghép đôi BLE lần đầu | Activation >80% |
| **Engagement** | Mỗi lần đo | App Push | Ghi nhận chỉ số, cảnh báo ngay nếu vượt ngưỡng | Tăng DAU |
| **Monthly** | Ngày 1/tháng | Email / App | Gửi PDF báo cáo xu hướng huyết áp/đường huyết | Giữ gói thuê bao |
| **Replenishment** | Theo chu kỳ | Zalo ZNS / Push | "Que thử đường huyết sắp hết, đặt lại giao trong 2h" | Tăng Repeat Purchase |
| **Renewal D-15/7** | Trước hết hạn gói | App + Zalo | Nhắc gia hạn gói giám sát | Renewal >68% |

### 5.2. CRM KPIs mục tiêu

| Metric | T6 | T12 |
|:--|:--|:--|
| Activation Rate (kết nối BLE trong 7 ngày) | > 75% | > 85% |
| D30 Retention | > 58% | > 68% |
| Subscription Renewal Rate | > 60% | > 72% |
| Repeat Purchase Rate (vật tư/mua thêm máy) | > 25% | > 38% |
| NPS | > 42 | > 55 |

---

## 6. Khối 5 — Revenue Streams (Dòng Doanh Thu)

### 6.1. Tổng quan 4 dòng doanh thu (Mô hình 1P — Không thu hoa hồng trung gian)

```
STREAM 1: Bán lẻ trực tiếp thiết bị y tế IoT (Core Revenue)
  ├── Sản phẩm: Máy đo huyết áp, đường huyết, SpO2, nhiệt kế, cân thông minh, vòng đeo cơ bản
  ├── Biên lợi nhuận gộp (Gross Margin): 22–32% (nhập trực tiếp từ hãng / OEM)
  └── Đặc điểm: Tạo dòng tiền lớn ngay từ tháng đầu, không phụ thuộc vào phí sàn

STREAM 2: Gói thuê bao giám sát & lưu trữ sức khỏe (Subscription SaaS)
  ├── FREE: Lưu lịch sử đo 7 ngày trên điện thoại (1 người dùng)
  ├── CARE BASIC: 79k/tháng — 790k/năm (Lưu trữ cloud không giới hạn, 2 caregiver, cảnh báo tức thì)
  ├── CARE FAMILY: 169k/tháng — 1.690k/năm (Không giới hạn thiết bị & caregiver, PDF báo cáo bác sĩ)
  └── Đặc điểm: Biên lợi nhuận gộp >80%, tạo Recurring Revenue

STREAM 3: Bán lặp lại vật tư tiêu hao định kỳ (Consumables)
  ├── Sản phẩm: Que thử đường huyết, kim lấy máu, bao đo huyết áp thay thế, pin chuyên dụng
  ├── Biên lợi nhuận gộp: 25–40%
  └── Đặc điểm: Tỷ lệ mua lại tự nhiên cao (chu kỳ 1–3 tháng)

STREAM 4: Hợp đồng B2B trực tiếp (Viện dưỡng lão, Phòng khám)
  ├── Bán sỉ trọn bộ thiết bị + Phí phần mềm quản lý tập trung (Fleet Dashboard)
  └── Giá trị hợp đồng: 30–300 triệu/năm
```

### 6.2. Dự báo tài chính 12 tháng đầu (Mô hình 1P)

| Tháng | Số đơn | Doanh thu Bán lẻ (1P) | Lợi nhuận gộp Bán lẻ (~26%) | Subscription SaaS | B2B Direct | Tổng Lợi nhuận gộp + SaaS |
|:--|:--|:--|:--|:--|:--|:--|
| T1 | 40 | 80M | 20.8M | 0 | 0 | **20.8M** |
| T2 | 90 | 180M | 46.8M | 3M | 0 | **49.8M** |
| T3 | 160 | 320M | 83.2M | 8M | 0 | **91.2M** |
| T4 | 260 | 520M | 135.2M | 15M | 25M | **175.2M** |
| T5 | 380 | 760M | 197.6M | 24M | 40M | **261.6M** |
| T6 | 520 | 1.04B | 270.4M | 36M | 60M | **366.4M** |
| T7 | 650 | 1.30B | 338.0M | 50M | 80M | **468.0M** |
| T8 | 780 | 1.56B | 405.6M | 65M | 100M | **570.6M** |
| T9 | 900 | 1.80B | 468.0M | 82M | 120M | **670.0M** |
| T10 | 1.050 | 2.10B | 546.0M | 100M | 140M | **786.0M** |
| T11 | 1.200 | 2.40B | 624.0M | 120M | 160M | **904.0M** |
| T12 | 1.400 | 2.80B | 728.0M | 145M | 200M | **1.07B** |
| **Năm 1** | **7.430** | **~14.86B** | **~3.86B** | **~648M** | **~925M** | **~5.43B** |

> 💡 *So với sàn trung gian chỉ ăn hoa hồng 10%, mô hình 1P giữ lại **25–30% biên lợi nhuận bán lẻ trực tiếp** trên mỗi đơn hàng, giúp tiến tới điểm hòa vốn nhanh hơn đáng kể dù cần thêm vốn lưu động nhập hàng.*

---

## 7. Khối 6 — Key Resources (Nguồn Lực Chính)

### 7.1. Tài nguyên kỹ thuật — Tinh gọn vì không còn Multi-vendor

```
Do bỏ hoàn toàn phần Multi-vendor (Seller onboarding, tách đơn nhiều shop, đối soát T+7),
kiến trúc kỹ thuật tinh gọn và tập trung vào trải nghiệm Mua hàng + App BLE:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

LAYER 1 — Core & Commerce (Tháng 1–3):
  🔨 Auth & User        — JWT, refresh token, phân quyền Buyer / Caregiver / Admin / B2B
  🔨 Product & Inventory— Danh mục, SKU, quản lý tồn kho thực tại kho CareNest (WMS cơ bản)
  🔨 Cart & Checkout    — Giỏ hàng 1 cửa hàng (single-vendor), combo thiết bị + gói SaaS
  🔨 Payment & Shipping — VNPay/MoMo + COD, tích hợp API GHN/GHTK từ kho CareNest

LAYER 2 — Mobile App & IoT BLE Bridge (Tháng 2–5) [TRỌNG TÂM]:
  🔨 Mobile App (Flutter / React Native) — Giao diện thân thiện người lớn tuổi
  🔨 BLE Engine         — Kết nối trực tiếp Bluetooth SIG GATT (0x1810, 0x1808, 0x1809,
                          0x181D, 0x1822, 0x180D) & SDK của các dòng máy OEM
  🔨 Data Sync          — App nhận dữ liệu BLE → đóng gói → đẩy qua HTTP/TCP/MQTT lên Server

LAYER 3 — Backend IoT & Alerting (Tháng 3–5):
  🔨 IoT Ingestion      — Nhận dữ liệu từ App Mobile (HTTP/TCP) & từ Gateway/4G OEM (TCP/MQTT)
  🔨 TimescaleDB        — Lưu chuỗi thời gian chỉ số sức khỏe (huyết áp, đường huyết, SpO2...)
  🔨 Alert Engine       — Kiểm tra ngưỡng an toàn → Kafka → Push Notification / Zalo ZNS < 5s
  🔨 Caregiver System   — Mời người thân xem dashboard, phân quyền nhận cảnh báo

LAYER 4 — Frontend Web (Tháng 3–5):
  🔨 web-storefront     — Cửa hàng trực tuyến CareNest (Next.js, tối ưu SEO)
  🔨 web-admin          — Quản lý đơn hàng, tồn kho, bảo hành (RMA), thiết bị & khách hàng B2B
```

### 7.2. Kafka Topics — Tinh gọn & Hiệu quả

| Topic | Partition Key | Events | Consumer |
|:--|:--|:--|:--|
| `order.events` | `order_id` | created, confirmed, packed, shipped, delivered, cancelled, warranty_claim | Order / WMS Consumer |
| `payment.events` | `order_id` | initiated, paid, failed, refunded | Payment Consumer |
| `inventory.events` | `sku_id` | stock_in, reserved, deducted, low_stock_alert | Inventory Consumer |
| `notification.requests` | `user_id` | email, push_mobile, push_web, zalo_zns, sms | Notification Consumer |
| `subscription.events` | `subscription_id` | created, renewed, expired, cancelled | Subscription Consumer |
| `device.vitals` | `device_id` | blood_pressure, glucose, spo2, temperature, weight, heart_rate | TimescaleDB Consumer |
| `device.alerts` | `device_id` | threshold_exceeded, sos, low_battery | Alert Consumer |

### 7.3. Team MVP (11–12 người — Gọn hơn ~30% so với làm sàn đa người bán)

| Vai trò | Số lượng | Lương Range | Kỹ năng |
|:--|:--|:--|:--|
| **CEO / Co-founder** | 1 | Equity | Chiến lược, đàm phán hãng/OEM, tài chính |
| **CTO / Tech Lead** | 1 | Equity + 35–50tr | System design, Backend/IoT architecture |
| **Backend Engineer** | 2 | 20–30tr/th | NestJS, PostgreSQL, TimescaleDB, Kafka, TCP/HTTP |
| **Mobile Engineer (BLE/IoT)** | 2 | 20–30tr/th | Flutter/React Native, BLE GATT, tích hợp SDK thiết bị |
| **Frontend Engineer** | 1 | 18–25tr/th | Next.js (Web bán hàng + Web Admin) |
| **UI/UX Designer** | 1 | 15–20tr/th | UX tối ưu cho người lớn tuổi & caregiver |
| **Supply Chain & Kho vận** | 1 | 12–18tr/th | Nhập hàng OEM/hãng, quản lý kho, đóng gói, bảo hành |
| **Marketing & Content** | 1 | 12–18tr/th | Performance Ads, SEO, video demo thiết bị |
| **Customer Support & Kích hoạt** | 2 | 8–12tr/th | Tư vấn bán hàng, gọi hỗ trợ kết nối BLE qua điện thoại |
| **Tổng** | **12 người** | **~220–290tr/th** | *(Tiết kiệm ~80–100tr/th so với team 16–17 người)* |

### 7.4. Tài nguyên pháp lý cần có (Đơn giản hơn sàn TMĐT)

| Giấy phép / Đăng ký | Cơ quan | Timeline | Chi phí | Ghi chú thay đổi |
|:--|:--|:--|:--|:--|
| Thành lập công ty TNHH / Cổ phần | Sở KH&ĐT | 3–5 ngày | ~1 triệu | — |
| **Thông báo Website TMĐT bán hàng** | Bộ Công Thương | 1–2 tuần | ~1 triệu | **Không cần xin phép Sàn giao dịch TMĐT phức tạp** |
| **Công bố đủ điều kiện mua bán TTBYT** | Sở Y tế | 1–2 tháng | 15–35 triệu | Bắt buộc vì CareNest trực tiếp bán TTBYT |
| Đăng ký bảo hộ nhãn hiệu "CareNest" | Cục SHTT | 12–18 tháng | 10–20 triệu | — |
| Tuân thủ NĐ 13/2023/NĐ-CP (DLCN/Sức khỏe) | Nội bộ + tư vấn | 1 tháng | 15–25 triệu | Bảo vệ dữ liệu sinh hiệu người dùng |

---

## 8. Khối 7 — Key Activities (Hoạt Động Chính)

### 8.1. Sprint Roadmap — Tinh gọn còn 22–24 tuần đến MVP

| Sprint | Tuần | Tập trung | Deliverable |
|:--|:--|:--|:--|
| **S0** | 1–2 | Setup & Architecture | Monorepo, DB schema, CI/CD, Docker/Cloud |
| **S1** | 3–4 | Auth + Catalog + Inventory | JWT, danh mục sản phẩm, quản lý kho (WMS cơ bản) |
| **S2** | 5–6 | Cart, Checkout & Payment | Giỏ hàng 1P, VNPay/MoMo/COD, API giao hàng GHN/GHTK |
| **S3** | 7–10 | **Mobile App + BLE Engine** | Kết nối BLE trực tiếp (Huyết áp, SpO2, Đường huyết, Cân, Nhiệt độ) |
| **S4** | 11–12 | Backend IoT Ingestion + TimescaleDB | App đẩy dữ liệu qua HTTP/TCP lên Server, lưu time-series |
| **S5** | 13–14 | Alert Engine + Caregiver | Cảnh báo vượt ngưỡng < 5s, luồng mời người thân |
| **S6** | 15–17 | Web Storefront + Web Admin | Giao diện mua hàng Next.js + trang quản trị kho/đơn/bảo hành |
| **S7** | 18–20 | Subscription & Activation | Link đơn hàng/QR thiết bị, gói thuê bao, nhắc gia hạn |
| **S8** | 21–22 | QA + Pilot Test thực tế | Test với 50 khách hàng đầu tiên & kiểm thử độ ổn định BLE |
| **LAUNCH** | 23–24 | Official Launch | Mở bán chính thức 5–8 mã thiết bị chủ lực |

### 8.2. Quy trình Tuyển chọn & Kiểm định thiết bị trước khi nhập kho (Device Onboarding)

```
BƯỚC 1 — Chọn mẫu thiết bị đo chỉ số cơ bản từ Hãng / OEM:
  → Máy đo huyết áp, SpO2, đường huyết, nhiệt kế, cân thông minh, vòng đeo

BƯỚC 2 — Kiểm tra pháp lý & nguồn gốc:
  → Có số lưu hành / công bố TTBYT hợp lệ tại Việt Nam (csdl.byt.gov.vn)
  → Có CO/CQ, chính sách bảo hành & cung ứng vật tư tiêu hao ổn định

BƯỚC 3 — Kiểm thử kỹ thuật BLE / TCP (Dev test với 1 mẫu trước khi nhập lô):
  → Dùng nRF Connect kiểm tra Bluetooth SIG GATT Services (0x1810, 0x1808, 0x1809, 0x181D, 0x1822)
  → Hoặc nhận tài liệu giao thức BLE / Android-iOS SDK / TCP từ nhà sản xuất
  → Dev tích hợp vào App CareNest & test độ ổn định kết nối trên cả iOS và Android

BƯỚC 4 — Nhập kho & Dán mã định danh CareNest:
  → Dán tem bảo hành + tờ hướng dẫn kết nối App bằng tiếng Việt cỡ chữ lớn
  → Nhập vào kho WMS và mở bán trên Website
```

### 8.3. Daily Operations Checklist

```
09:00 AM DAILY:
  □ Kiểm tra đơn hàng mới cần đóng gói & bàn giao GHN/GHTK trong ngày
  □ Cảnh báo tồn kho thấp (đặc biệt vật tư tiêu hao như que thử đường huyết)
  □ Ticket hỗ trợ khách hàng kết nối BLE / yêu cầu bảo hành đổi trả
  □ Alert latency trung bình < 5 giây, API error rate < 0.1%
  □ Thiết bị bất thường hoặc mất đồng bộ > 48h (nhắc nhẹ qua App/Zalo)
```

---

## 9. Khối 8 — Key Partnerships (Đối Tác Chính)

### 9.1. Phân loại đối tác

#### 🔴 Critical — Không có không chạy được

| Đối tác | Giá trị | Rủi ro mất | Chiến lược |
|:--|:--|:--|:--|
| **Hãng thiết bị y tế & Nhà SX OEM** (A&D, Contec, BerryMed, Taidoc, Omron...) | Cung cấp hàng giá gốc + mở chuẩn BLE GATT / SDK / TCP | Đứt nguồn hàng hoặc thay đổi firmware | Ký hợp đồng phân phối trực tiếp; luôn có 2 nguồn dự phòng cho mỗi nhóm chỉ số |
| **VNPay / MoMo** | Thanh toán online phổ biến nhất VN | Mất kênh thanh toán | Tích hợp cả 2 + COD |
| **GHN / GHTK** | Giao hàng toàn quốc từ kho CareNest | Chậm giao hàng | Hợp đồng cả 2 đơn vị |
| **AWS / GCP (Region gần VN)** | Lưu trữ dữ liệu sức khỏe an toàn | Downtime | Multi-AZ, daily backup |

#### 🟡 Important & Future

| Đối tác | Giá trị |
|:--|:--|
| Đơn vị kiểm định & tư vấn pháp lý TTBYT | Đảm bảo hồ sơ lưu hành, công bố đủ điều kiện mua bán |
| Viện dưỡng lão / Phòng khám | Khách hàng B2B mua số lượng lớn + dùng Fleet Dashboard |
| Nền tảng Telemedicine (Jio Health, Doctor Anywhere) | Giai đoạn 2+: Kết nối bác sĩ tư vấn khi chỉ số trên App CareNest báo động |

---

## 10. Khối 9 — Cost Structure (Cơ Cấu Chi Phí)

### 10.1. Chi phí cố định hàng tháng

| Hạng mục | Chi tiết | Range (triệu đ/tháng) |
|:--|:--|:--|
| **Nhân sự** | 12 người (Core Tech + Mobile BLE + Kho + CS + Marketing) | 220–290 |
| **Hạ tầng Cloud** | K8s/ECS, PostgreSQL, TimescaleDB, Kafka, Redis, S3 | 25–45 |
| **Kho bãi & Văn phòng** | Văn phòng kết hợp kho lưu trữ thiết bị y tế đạt chuẩn | 20–35 |
| **Phần mềm & SaaS** | GitHub, Sentry, Figma, công cụ quản lý kho/CRM | 8–12 |
| **Legal & Bảo mật** | Tư vấn pháp lý, SSL, WAF | 8–12 |
| **Tổng Fixed** | | **281–394 tr/tháng** |

### 10.2. Chi phí biến đổi & Vốn lưu động nhập hàng

| Hạng mục | Cơ chế | Ước tính |
|:--|:--|:--|
| **Giá vốn hàng bán (COGS)** | Nhập trực tiếp thiết bị & vật tư từ hãng/OEM | 68–75% doanh thu bán lẻ |
| **Marketing & CAC** | FB/Zalo/Google Ads | 60–180 tr/tháng (tăng theo quy mô) |
| **Phí cổng thanh toán & Ship** | ~2% phí TT + phí ship hỗ trợ | Biến đổi theo đơn |
| **Zalo ZNS / SMS / Push** | Thông báo đơn hàng & cảnh báo | 3–8 tr/tháng |

### 10.3. Budget tổng Year 1

| Danh mục | Budget Year 1 |
|:--|:--|
| Nhân sự (12 tháng) | 2.6–3.5 tỷ |
| Hạ tầng cloud & Kho/Văn phòng | 550–950 triệu |
| Marketing (12 tháng) | 800 triệu – 1.4 tỷ |
| **Vốn lưu động nhập hàng ban đầu (Inventory)** | **1.2–1.8 tỷ** *(quay vòng vốn)* |
| Pháp lý, kiểm định & chi phí một lần | 200–350 triệu |
| Dự phòng (10%) | 500–700 triệu |
| **TỔNG VỐN CẦN YEAR 1** | **~6.0–8.7 tỷ đồng (~240K–350K USD)** |

---

## 11. Tài Chính & Break-even

### 11.1. Unit Economics (Mô hình 1P)

| Chỉ số | Công thức | Target |
|:--|:--|:--|
| **CAC** | Marketing spend / Số khách mới | 200.000 – 400.000 đ |
| **AOV** | Doanh thu bán lẻ / Số đơn | 1.800.000 – 2.200.000 đ |
| **Biên LN gộp Bán lẻ** | (Giá bán – Giá vốn) / Giá bán | 24% – 30% (~450k–600k/đơn) |
| **LTV (24 tháng)** | LN gộp đơn đầu + LN mua vật tư + LN gói SaaS | 1.500.000 – 3.500.000 đ |
| **LTV / CAC** | LTV / CAC | **> 4.5x** |

### 11.2. Break-even Analysis

```
INPUT (Cơ cấu tinh gọn hơn):
  Chi phí cố định/tháng:    ~340 triệu (Nhân sự + Cloud + Kho/VP + Legal)
  Marketing/tháng (ổn định):~120 triệu
  Tổng chi phí cần bù:      ~460 triệu/tháng

ĐÓNG GÓP LỢI NHUẬN GỘP:
  • Bán lẻ 1P (Margin ~26%): Doanh thu 1.4 tỷ/tháng → ~364 triệu LN gộp
  • Subscription SaaS + B2B:                         → ~120 triệu LN gộp
  → Tổng LN gộp đạt ~484 triệu/tháng → ✅ VƯỢT ĐIỂM HÒA VỐN

THỜI ĐIỂM ĐẠT BREAK-EVEN:
  Dự kiến từ Tháng 14–18 (nhanh hơn 4–6 tháng so với mô hình sàn đa nhà bán
  nhờ giữ trọn biên lợi nhuận 26% thay vì chỉ thu hoa hồng 10%).
```

---

## 12. Go-to-Market Roadmap — Lộ Trình Từ Số 0

### 12.1. Phase 0 — Pháp lý & Tuyển chọn thiết bị (Tháng 1–2)
* Xin công bố đủ điều kiện mua bán TTBYT & thông báo website TMĐT bán hàng.
* Đặt mua mẫu 5–8 dòng thiết bị đo chỉ số cơ bản (Huyết áp, SpO2, Đường huyết, Nhiệt kế, Cân) từ hãng/OEM.
* Dev dùng **nRF Connect** & tài liệu SDK kiểm thử khả năng kết nối BLE trực tiếp vào hệ thống.

### 12.2. Phase 1 — Xây dựng Core Commerce + App Mobile BLE (Tháng 2–5)
* Hoàn thiện Backend (Auth, Kho/Đơn hàng, Thanh toán, IoT Ingestion, Alert Engine).
* Hoàn thiện Mobile App CareNest kết nối thành công tối thiểu 5 model thiết bị qua BLE và đẩy dữ liệu về Server.
* Hoàn thiện Web bán hàng & Web Admin.

### 12.3. Phase 2 — Nhập lô hàng đầu tiên & Pilot (Tháng 6–7)
* Nhập lô thiết bị đầu tiên về kho CareNest, dán tem & hướng dẫn kích hoạt tiếng Việt.
* Chạy Pilot với 50–100 khách hàng đầu tiên (tặng 3 tháng gói CARE BASIC khi mua máy).
* Đo lường tỷ lệ kết nối BLE thành công và độ ổn định đẩy dữ liệu về Server.

### 12.4. Phase 3 — Mở rộng B2C & B2B (Tháng 8–18)
* Đẩy mạnh bán combo thiết bị gia đình + bán lặp lại vật tư tiêu hao (que thử đường huyết).
* Mở rộng kênh B2B (cung cấp trọn bộ thiết bị + Dashboard cho viện dưỡng lão, phòng khám).
* Tối ưu dòng tiền để đạt Break-even vào tháng 14–18.

---

## 13. KPI Dashboard

### 13.1. North Star Metric

> **"Số hộ gia đình có thiết bị kết nối đồng bộ hàng tuần (Weekly Active Connected Households)"**
>
> Phản ánh đồng thời: Doanh số bán thiết bị thực + Tỷ lệ kích hoạt BLE thành công + Giá trị duy trì gói SaaS & mua lại vật tư.

### 13.2. KPI theo tháng

| KPI | T3 (Pilot) | T6 | T9 | T12 |
|:--|:--|:--|:--|:--|
| Doanh thu bán lẻ 1P / tháng | 320M | 1.04B | 1.80B | 2.80B |
| Số đơn hàng / tháng | 160 | 520 | 900 | 1.400 |
| Số thiết bị đang kết nối BLE | 120 | 900 | 2.400 | 4.500 |
| Subscription MRR | 8M | 36M | 82M | 145M |
| Tỷ lệ kích hoạt BLE (7 ngày) | > 75% | > 80% | > 85% | > 88% |
| Alert latency (App → Server → Push) | < 5s | < 5s | < 5s | < 3s |

---

## 14. Rủi Ro & Giảm Thiểu

| # | Rủi ro | Mức độ | Phương án giảm thiểu |
|:--|:--|:--|:--|
| **R1** | **Thiết bị nhập về bị hãng khóa BLE hoặc đổi firmware** | 🔴 Critical | Luôn test mẫu kỹ (nRF Connect / SDK) trước khi ký hợp đồng nhập lô; ký cam kết kỹ thuật với OEM và luôn có 2 nguồn thay thế. |
| **R2** | **Tồn kho & chôn vốn lưu động** | 🔴 Critical | Giai đoạn đầu chỉ tập trung 5–8 SKU chủ lực có vòng quay nhanh (huyết áp, đường huyết, SpO2, nhiệt kế, cân); nhập hàng theo đợt nhỏ. |
| **R3** | **Pháp lý TTBYT & bảo mật dữ liệu sức khỏe** | 🔴 Critical | Làm hồ sơ công bố mua bán TTBYT ngay tháng 1; chỉ bán TTBYT loại A/B phổ thông; mã hóa TLS 1.3 & AES-256. |
| **R4** | **Người cao tuổi không biết thao tác BLE trên điện thoại** | 🟠 High | Thiết kế App tự động bắt sóng khi mở app, chữ to ≥16px; ưu tiên máy hỗ trợ Bluetooth pairing 1 lần duy nhất; có tổng đài hỗ trợ kích hoạt. |
| **R5** | **Lỗi kết nối BLE trên các dòng điện thoại Android giá rẻ** | 🟠 High | Lập danh sách thiết bị/OS test chuẩn; hỗ trợ cơ chế lưu đệm cục bộ (offline queue) trên app rồi đồng bộ lại khi có mạng. |

---

## 15. Tech Stack & Kiến Trúc — Xây Mới Hoàn Toàn

### 15.1. Tech Stack chi tiết

| Layer | Technology | Vai trò |
|:--|:--|:--|
| **Mobile App (BLE Bridge)** | Flutter hoặc React Native | Kết nối BLE GATT (`0x1810`, `0x1808`, `0x1809`, `0x181D`, `0x1822`) / SDK OEM, hiển thị chỉ số & đẩy dữ liệu lên Server |
| **Web Storefront & Admin** | Next.js (App Router) | Cửa hàng TMĐT chính hãng + Portal quản trị kho, đơn hàng, bảo hành, B2B |
| **Backend API & IoT Server** | NestJS (TypeScript) | Thương mại điện tử, quản lý thiết bị, nhận dữ liệu HTTP/TCP/MQTT |
| **Message Broker** | Apache Kafka (KRaft) | Xử lý luồng sự kiện đơn hàng, tồn kho, chỉ số sinh hiệu và cảnh báo |
| **Databases** | PostgreSQL + TimescaleDB | PostgreSQL cho đơn hàng/kho/user; TimescaleDB cho chuỗi thời gian sức khỏe |
| **Cache & Realtime** | Redis + Socket.IO | Cache giỏ hàng/session, đẩy cảnh báo realtime lên Web/App |
| **Notification** | FCM/APNs + Zalo ZNS + Email | Cảnh báo khẩn cấp, xác nhận đơn hàng, nhắc mua vật tư |

### 15.2. Kiến trúc tổng thể (1P Store + Mobile BLE → Server)

```
KHÁCH HÀNG & THIẾT BỊ:
  [Thiết bị Y tế cơ bản] ──(BLE GATT / SDK)──► [CareNest Mobile App]
  (Huyết áp, Đường huyết,                        │
   SpO2, Nhiệt kế, Cân)                          │ HTTPS / TCP / MQTT
                                                 ▼
  [Người mua / Caregiver / Admin] ──► [Cloudflare WAF/CDN] ──► [Load Balancer]
                                                                     │
                                            ┌────────────────────────┴──────────────────────┐
                                            ▼                                               ▼
                                   [Backend API (NestJS)]                         [IoT Ingestion Service]
                                   • Catalog & Inventory (WMS)                    • Parse & Validate vitals
                                   • Cart, Order, Payment                         • Push to Kafka
                                   • Subscription & Warranty                                │
                                            │                                               │
                                            ╚═══════════════════╤═══════════════════════════╝
                                                                ▼
                                                    [Apache Kafka (KRaft)]
                                            ┌───────────────────┴───────────────────┐
                                            ▼                                       ▼
                                    [PostgreSQL]                            [TimescaleDB]
                                    (Orders, SKU, Kho,                      (Huyết áp, Đường huyết,
                                     Users, Subs)                            SpO2, Alerts History)
                                                                                    │
                                                                                    ▼
                                                                           [Alert Engine < 5s]
                                                                       Push Mobile / Zalo ZNS / Email
```

---

## 16. Executive Summary

### 16.1. CareNest — One-Pager (Mô hình 1P Direct + IoT)

| | |
|:--|:--|
| **Tên** | CareNest |
| **Slogan** | *"Buy right. Care always."* |
| **Mô hình** | Cửa hàng phân phối trực tiếp thiết bị y tế chính hãng (1P) + Nền tảng giám sát IoT qua BLE |
| **Khác biệt cốt lõi** | Không qua trung gian / không mở sàn đa người bán; kiểm soát 100% nguồn gốc, bảo hành & trải nghiệm kết nối 1 App duy nhất |
| **Sản phẩm trọng tâm** | Thiết bị đo chỉ số cơ bản (Huyết áp, Đường huyết, SpO2, Nhiệt kế, Cân, Nhịp tim) + Vật tư tiêu hao |
| **Vốn cần Year 1** | ~6.0–8.7 tỷ đồng (đã bao gồm 1.2–1.8 tỷ vốn nhập hàng quay vòng) |
| **Break-even dự kiến** | Tháng 14–18 |
| **Doanh thu mục tiêu T12** | ~2.8 tỷ/tháng (Bán lẻ 1P) + ~345 triệu/tháng (SaaS + B2B) |
| **Team MVP** | 12 người |
| **Timeline đến launch** | ~5.5–6 tháng (22–24 tuần) |

### 16.2. Tại sao mô hình 1P Direct thắng thế?
1. **Kiểm soát 100% chất lượng & khả năng tích hợp BLE:** Không bị rủi ro shop bên thứ 3 bán hàng nhái hoặc bán model không tương thích với App CareNest.
2. **Biên lợi nhuận cao hơn gấp 2.5–3 lần sàn trung gian:** Thu trọn biên lợi nhuận bán lẻ 24–30% cộng thêm doanh thu SaaS và vật tư tiêu hao định kỳ, giúp đạt điểm hòa vốn nhanh hơn nhiều.
3. **Pháp lý & kỹ thuật tinh gọn:** Không cần xin giấy phép Sàn giao dịch TMĐT phức tạp, không cần xây hệ thống KYC seller, tách đơn nhiều shop hay đối soát T+7.

---

## Phụ lục

### A. Glossary

| Thuật ngữ | Giải thích |
|:--|:--|
| **1P (First-Party)** | Mô hình bán hàng trực tiếp: CareNest tự nhập hàng, lưu kho, bán và bảo hành trực tiếp cho khách hàng |
| **BLE GATT** | Chuẩn giao tiếp Bluetooth Low Energy cho phép App đọc dữ liệu trực tiếp từ thiết bị y tế |
| **COGS** | Cost of Goods Sold — Giá vốn hàng bán |
| **AOV / CAC / LTV** | Giá trị đơn trung bình / Chi phí thu hút 1 khách / Giá trị vòng đời khách hàng |
| **MRR / ARR** | Doanh thu định kỳ hàng tháng / hàng năm từ gói thuê bao |
| **TTBYT** | Trang thiết bị y tế |
| **WMS / RMA** | Hệ thống quản lý kho / Quy trình xử lý đổi trả & bảo hành |
| **OEM / ODM** | Nhà sản xuất thiết bị gốc |

### B. Văn bản pháp lý cần tuân thủ

| Văn bản | Nội dung liên quan |
|:--|:--|
| Luật Thương mại 2005 | Hoạt động mua bán hàng hóa trực tiếp |
| Nghị định 52/2013 (sửa đổi 85/2021) | Thông báo Website TMĐT bán hàng (mô hình 1P) |
| Nghị định 98/2021/NĐ-CP | Quản lý trang thiết bị y tế & công bố đủ điều kiện mua bán |
| Nghị định 13/2023/NĐ-CP | Bảo vệ dữ liệu cá nhân & dữ liệu sức khỏe |
| Nghị định 181/2013/NĐ-CP | Quảng cáo trong lĩnh vực y tế |

### C. Danh mục Thiết bị IoT Đề xuất & Tài liệu Tích hợp Kỹ thuật (BLE / SDK)

Danh sách các dòng thiết bị đo chỉ số cơ bản dễ nhập phân phối trực tiếp (1P) và có sẵn chuẩn mở Bluetooth SIG GATT hoặc SDK/tài liệu chính thức từ nhà sản xuất:

| Nhóm chỉ số | Hãng & Model đề xuất (Link sản phẩm) | Chuẩn kết nối / Giao thức | Tài liệu tích hợp & Code mẫu chính thức | Ghi chú triển khai |
|:--|:--|:--|:--|:--|
| **Huyết áp** | **[A&D Medical UA-651BLE](https://medical.andonline.com/product/connected-blood-pressure-monitor-bluetooth/)** | Bluetooth SIG GATT `0x1810` (Characteristic `0x2A35`) | • iOS: [BLE_iOS_SampleApp](https://github.com/andengineering/BLE_iOS_SampleApp)<br>• Android: [AndroidSampleCode](https://github.com/andengineering/AndroidSampleCode) | Cần xử lý BLE Bonding tầng OS & đánh thức máy trước khi quét. |
| **Cân thông minh** | **[A&D Medical UC-352BLE](https://medical.andonline.com/product/premium-wireless-weight-scale/)** | Bluetooth SIG GATT `0x181D` (Characteristic `0x2A9D`) | Dùng chung bộ Sample Code chính thức của A&D ở trên | Tuân thủ chuẩn Continua/PCHA, độ ổn định cao. |
| **Nhiệt kế** | **[A&D Medical UT-201BLE-A](https://asia.aandd.jp/product/ut-201ble-a/)** | Bluetooth SIG GATT `0x1809` (Characteristic `0x2A1C`) | Dùng chung chuẩn Health Thermometer Service (`0x1809`) | Phù hợp bán kèm combo gia đình có trẻ nhỏ/người cao tuổi. |
| **Huyết áp (Phổ thông)** | **Omron Healthcare** (Dòng HEM có Bluetooth) | Omron Connectivity Library (BLE SDK) / DSP API | • Developer Portal: [Omron Connect Create](https://omron-connect-create.readme.io/docs/getting-started) | Thương hiệu dễ bán nhất VN; nên dùng SDK chính hãng thay vì tự parse GATT. |
| **SpO2 & Nhịp tim** | **[BerryMed BM1000C](https://www.shberrymed.com/products/fingertip-pulse-oximeter-bm1000c)** (BM1000C / BM1000E) | **BCI Protocol** (5-byte packet qua BLE UART) | • Spec PDF: [BCI_Protocol](https://github.com/zh2x/BCI_Protocol)<br>• Sample: [berrymed-pulseox](https://github.com/jpoles1/berrymed-pulseox) | Giá nhập sỉ tốt, giao thức mở dễ parse trong 1–2 ngày. |
| **Đường huyết** | **[Ascensia Contour Next One](https://www.ascensiadiabetes.com/products/contour-next-one/)** / **[Roche Accu-Chek Instant](https://www.accu-chek.com.vn/may-do-duong-huyet/instant)** | Bluetooth SIG GATT `0x1808` (`0x2A18` + RACP `0x2A52`) | • iOS: [GlucometerBluetoothToHealthKit](https://github.com/LiamsGitHub/GlucometerBluetoothToHealthKit)<br>• Python: [py-accu-chek](https://github.com/victoradrianjimenez/py-accu-chek) | Dễ bán lặp lại que thử đường huyết định kỳ hàng tháng. |
| **Nhịp tim / ECG** | **[Polar H10](https://www.polar.com/en/sensors/h10-heart-rate-sensor)** | Bluetooth SIG GATT `0x180D` + Polar BLE SDK (ECG 130Hz) | • Official SDK: [polar-ble-sdk](https://github.com/polarofficial/polar-ble-sdk) | Phù hợp phân khúc bệnh nhân tim mạch cần độ chính xác cao. |
| **Đồng hồ 4G (Người già)** | **Đồng hồ 4G GPS + SOS OEM** (chuẩn Concox/GT06/H02/Wonlex) | **TCP Socket trực tiếp** (GT06 hex `78 78` hoặc H02 ASCII) | • Parser TCP Node.js: [gps-tracking-nodejs](https://github.com/freshworkstudio/gps-tracking-nodejs)<br>• Decoder: [GPS-Tracker](https://github.com/eusonlito/GPS-Tracker) | **Kết nối TCP thẳng từ đồng hồ về Server** (gửi SOS, té ngã, GPS, nhịp tim), không cần qua điện thoại. |
| **Đồng hồ BLE (Mở)** | **[PineTime (InfiniTime)](https://pine64.org/pinetime/)** / **[Bangle.js 2](https://www.espruino.com/Bangle.js)** | BLE GATT `0x180D` (PineTime) hoặc Nordic UART (Bangle.js) | • PineTime: [InfiniTime Docs](https://infinitime.io/) & [GitHub](https://github.com/InfiniTimeOrg/InfiniTime)<br>• Bangle.js: [BLE UART Docs](https://www.espruino.com/BLE+UART) | Hoàn toàn mã nguồn mở, dev tùy biến firmware & giao thức BLE thoải mái. |
| **Đồng hồ OEM (Phổ thông)** | **Đồng hồ OEM** (nền tảng Veepoo / FitCloudPro / Moyoung) | BLE GATT riêng + **Android/iOS SDK** của xưởng | • Tham khảo parser cộng đồng: [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge) (hoặc xin SDK trực tiếp từ xưởng OEM) | Mẫu mã đẹp, đo nhịp tim/SpO2/giấc ngủ giá rẻ, phù hợp bán kèm combo. |
| **Đa thiết bị (OEM)** | **TaiDoc** ([TD-3128](https://taidoc.com/wp-content/uploads/2020/07/TD-3128.pdf), [TD-4277](https://taidoc.com/wp-content/uploads/2019/08/TD-4277.pdf)) / **[Contec CMS50D-BT](https://www.contechealth.com/products/fingertip-pulse-oximeter-usb-version-cms50d-bt-function-spo2-monitor-blood-oxygen-24hours-record)** | BLE GATT / Proprietary UART + Mobile SDK | • Liên hệ trực tiếp TaiDoc hoặc nhà phân phối Contec để nhận SDK theo NDA | Phù hợp nếu muốn nhập giá gốc hoặc làm thương hiệu riêng (White-label). |

> **Combo 5 SKU khởi đầu tối ưu cho CareNest (chỉ cần tích hợp 3 giao thức):**
> 1. **A&D Medical (`UA-651BLE`, `UC-352BLE`, `UT-201BLE`)**: Dùng chung chuẩn Bluetooth SIG GATT mở, dev viết 1 lần chạy cả 3 máy.
> 2. **BerryMed `BM1000C/E`**: Đo SpO2 & nhịp tim qua BCI Protocol mở.
> 3. **Accu-Chek Instant** hoặc **Contour Next One**: Đo đường huyết chuẩn `0x1808` kết hợp bán que thử định kỳ.

---

*📌 Tài liệu v3.0 — CareNest chuyển đổi sang mô hình 1P Direct Store + IoT BLE Integration (không qua trung gian).*
*Phiên bản: Tháng 12/2026 | Cập nhật theo định hướng mới.*
