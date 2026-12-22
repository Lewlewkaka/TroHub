# HỆ THỐNG TRỌHUB — BÁO CÁO KIỂM THỬ E2E & KỊCH BẢN DEMO

- **Ngày kiểm thử:** 13/12/2026
- **Phạm vi:** Backend API thật (3 vai trò `SUPER_ADMIN`, `LANDLORD`, `TENANT`) + build/lint Frontend React.
- **Kết quả nhanh:** **163/163 kiểm tra E2E PASS, 0 FAIL** và **42/42 kiểm tra đóng băng gói dịch vụ PASS, 0 FAIL**. Dữ liệu test được dọn sạch, snapshot 27 bảng trước/sau **không thay đổi**. Frontend `npm run build` thành công, `npm run lint` **0 error** (32 warning không chặn build).
- **Nguyên tắc an toàn dữ liệu:** mọi bản ghi tạo ra đều có tiền tố `autotest_`; không sửa/xoá dữ liệu mẫu; SystemConfig chỉ PUT lại đúng giá trị cũ; cleanup chạy cả trước và sau test, kể cả khi test lỗi giữa chừng. Snapshot 27 bảng trước/sau không lệch.

---

## 1. Tóm tắt điều hành

Hệ thống đã được kiểm thử theo đúng luồng sử dụng thật: 3 vai trò đăng nhập bằng JWT, tương tác với nhau qua API, thay đổi trạng thái và gửi thông báo chéo. Các luồng chính gồm:

1. Đăng ký, đăng nhập, cập nhật hồ sơ, đổi mật khẩu.
2. Admin duyệt/tạm khoá chủ trọ, quản lý gói dịch vụ, cấu hình hệ thống, xem dashboard và dòng tiền.
3. Chủ trọ tạo khu trọ → phòng → dịch vụ → hợp đồng → chốt chỉ số → hoá đơn → ghi nhận thanh toán/chi phí.
4. Người thuê xem đúng hợp đồng/hoá đơn của mình, gửi sự cố, nhận thông báo, phản hồi, thanh toán và đánh giá.
5. Các chốt chặn lỗi: trùng email, sai mật khẩu, tài khoản chờ duyệt/bị khoá, trùng phòng đang thuê, chỉ số mới nhỏ hơn chỉ số cũ, thiếu chỉ số khi xuất hoá đơn, trùng hoá đơn, sửa chỉ số sau khi đã xuất hoá đơn, truy cập chéo dữ liệu (RBAC).
6. **Đóng băng dữ liệu khi gói dịch vụ hết hạn:** toàn bộ phòng của chủ trọ chuyển sang trạng thái `*_FROZEN`, mọi thao tác tạo mới bị chặn; khi gia hạn gói, hệ thống tự bỏ hậu tố `_FROZEN` để khôi phục trạng thái gốc.

Điểm đáng chú ý: bài test đã phát hiện và sửa một lỗi thật ở API danh sách hoá đơn của người thuê (`Invoice_service` dùng nhầm thuộc tính `payment.method` thay vì `payment.paymentMethod`), đồng thời bổ sung endpoint đổi mật khẩu và cơ chế đóng băng/gia hạn gói.

---

## 2. Môi trường & phương pháp kiểm thử

| Thành phần           | Giá trị                                                                                |
| -------------------- | -------------------------------------------------------------------------------------- |
| Backend              | FastAPI + SQLAlchemy, chạy tại `http://localhost:8000`                                 |
| Cơ sở dữ liệu        | PostgreSQL `hethong_ql_nha_tro`                                                        |
| Frontend             | React 19 + Vite 8 + Tailwind, thư mục `FE/my-react-app`                                |
| Kiểu test            | E2E qua HTTP thật (không mock), kết hợp kiểm tra DB bằng SQLAlchemy                    |
| Script               | `BE/backend/tests/autotest_full_flow.py` và `BE/backend/tests/autotest_freeze_flow.py` |
| Báo cáo chi tiết     | `BE/backend/tests/autotest_report.md`, `BE/backend/tests/autotest_freeze_report.md`    |
| Log lần chạy         | `BE/backend/tests/autotest_last_run.log`                                               |
| Tài khoản admin test | Tạo trực tiếp trong DB với email `autotest_admin_<timestamp>@example.com`              |
| Kỳ hoá đơn test      | `2026-12`                                                                              |
| Lần chạy cuối        | 13/12/2026 15:35:38 (163/163 PASS E2E + 42/42 PASS đóng băng gói)                      |
| Định dạng tiền       | VNĐ, làm tròn 2 chữ số thập phân ở tầng `Numeric(15,2)`                                |

### 2.1. Cách ly dữ liệu

- Mọi email, tên khu trọ, phòng, dịch vụ, gói, tiện ích, ticket, review… đều chứa `autotest_` + timestamp duy nhất.
- Trước khi test: gọi `cleanup_autotest_data()` để xoá dữ liệu sót từ lần chạy trước.
- Trong `finally`: luôn gọi cleanup lần cuối, kể cả khi test dừng do exception.
- Cleanup xoá theo thứ tự an toàn khoá ngoại: Review → Notification → TicketImage/TicketReply → Ticket → InvoicePayment → InvoiceDetail → Invoice → MeterReading → ServiceRegistration → ContractTenant → Contract → Expense → RoomImage → RoomAmenity → Room → Service → House → SubscriptionPayment → Subscription → Package → LandlordSetting → RoomCategory → Amenity → Image → PaymentAccount → User.
- Không xoá bảng `SystemConfig`; chỉ PUT lại đúng các giá trị đang có.

### 2.2. Bằng chứng không ảnh hưởng dữ liệu mẫu

Script chụp số dòng của 27 bảng trước và sau khi test. Kết quả cuối:

```text
Cleanup lần cuối: {'User': 0, 'Package': 0, 'Amenity': 0}
[PASS] Dữ liệu mẫu không thay đổi (snapshot trước/sau)
[PASS] Không còn thông báo gắn với dữ liệu autotest_
KẾT QUẢ: 163/163 PASS, 0 FAIL
```

Bảng `Notification` được kiểm tra riêng thay vì so tổng số dòng, vì người dùng thật có thể đang gửi thông báo song song trong lúc chạy test. Bài test xác nhận **không còn bản ghi thông báo nào gắn với user `autotest_`** sau khi dọn dẹp.

---

## 3. Kết quả kiểm thử thực tế

### 3.1. Tổng hợp theo nhóm

| Nhóm                                                 | Số kiểm tra |    PASS |  FAIL |
| ---------------------------------------------------- | ----------: | ------: | ----: |
| 1. Auth & Profile                                    |          23 |      23 |     0 |
| 2. Super Admin                                       |          30 |      30 |     0 |
| 3. Chủ trọ — House / Room / Service / Contract       |          26 |      26 |     0 |
| 4. Chốt chỉ số — Hoá đơn — Thanh toán — Chi phí      |          25 |      25 |     0 |
| 5. Người thuê — RBAC / Ticket / Thông báo / Đánh giá |          55 |      55 |     0 |
| 6. Dọn dữ liệu & kiểm tra an toàn                    |           4 |       4 |     0 |
| **Tổng E2E**                                         |     **163** | **163** | **0** |

**Bộ kiểm thử đóng băng gói dịch vụ (`autotest_freeze_flow.py`):**

| Nhóm                                                | Số kiểm tra |   PASS |  FAIL |
| --------------------------------------------------- | ----------: | -----: | ----: |
| 1. Chưa có gói — chặn tạo dữ liệu                   |           7 |      7 |     0 |
| 2. Gia hạn gói — mở dữ liệu                         |           7 |      7 |     0 |
| 3. Gói hết hạn — đóng băng toàn bộ phòng            |           8 |      8 |     0 |
| 4. Gia hạn lại — mở lại trạng thái gốc              |           4 |      4 |     0 |
| 5. Hết hạn khi đang cho thuê — tenant vẫn dùng được |           6 |      6 |     0 |
| 6. Phòng đóng thủ công không bị mở lại              |           6 |      6 |     0 |
| 7. Dọn dữ liệu & kiểm tra an toàn                   |           4 |      4 |     0 |
| **Tổng đóng băng**                                  |      **42** | **42** | **0** |

### 3.2. Bằng chứng nghiệp vụ nổi bật (giá trị thật từ lần chạy)

| Luồng                              | Kết quả thực tế                                                |
| ---------------------------------- | -------------------------------------------------------------- |
| Đăng ký tenant                     | `201`, tài khoản `ACTIVE` ngay                                 |
| Đăng ký trùng email                | `400` — chặn đúng                                              |
| Đăng ký landlord                   | `201`, trạng thái `PENDING`                                    |
| Login landlord khi `PENDING`       | `403` — chặn đúng                                              |
| Admin duyệt landlord               | `PATCH /admin/user/{id}/status` → `ACTIVE`                     |
| Admin tạm khoá landlord            | Chuyển `SUSPENDED`; login trả `403`                            |
| Tạo gói dịch vụ                    | `200`, giá `550.000`                                           |
| Tạo khu trọ / phòng                | `201`, phòng mới `EMPTY`                                       |
| Tạo dịch vụ trùng tên              | `409` — chặn đúng                                              |
| Lập hợp đồng                       | `201`; phòng tự chuyển `RENTED`                                |
| Lập hợp đồng trùng phòng           | `409` — chặn đúng                                              |
| Chốt chỉ số điện + nước            | `200`, lưu `2` chỉ số                                          |
| Chỉ số mới < chỉ số cũ             | `400` — chặn đúng                                              |
| Xuất hoá đơn khi thiếu chỉ số      | `409`, thông báo “Chưa chốt chỉ số…”                           |
| Tổng tiền hoá đơn                  | **3.400.000 đ** (đúng công thức)                               |
| Xuất trùng hoá đơn cùng kỳ         | `409` — chặn đúng                                              |
| Sửa chỉ số sau khi có hoá đơn      | `400` — khoá đúng                                              |
| Tenant ghi chi phí                 | `403` — chặn đúng                                              |
| Dòng tiền trước thanh toán         | Tổng chi `750.000` = gói `550.000` + chi phí `200.000`         |
| Tenant xem dữ liệu người khác      | `403` ở hợp đồng, hoá đơn, ticket, hồ sơ, API admin            |
| Tenant tự đổi trạng thái ticket    | `403` — chặn đúng                                              |
| Landlord đổi trạng thái ticket     | `200`; tenant nhận thông báo `senderRole = LANDLORD`           |
| Landlord phản hồi ticket           | `201`; tenant nhận thông báo “Phản hồi mới”                    |
| Tenant thanh toán hoá đơn          | `200`, hoá đơn chuyển `PAID`, ghi `InvoicePayment` `3.400.000` |
| Landlord nhận thông báo thanh toán | Có, `senderRole = TENANT`                                      |
| Dòng tiền sau thanh toán           | Thu `3.400.000`; lợi nhuận `2.650.000`                         |
| Tenant đánh giá phòng đang thuê    | `200`                                                          |
| Đánh giá trùng phòng               | `409` — chặn đúng                                              |
| Đánh giá phòng không thuê          | `403` — chặn đúng                                              |
| Chưa có gói dịch vụ                | Tạo khu trọ bị chặn `403`                                      |
| Gói hết hạn khi phòng trống        | `EMPTY → EMPTY_FROZEN`                                         |
| Gói hết hạn khi đang thuê          | `RENTED → RENTED_FROZEN`; tenant vẫn xem được hợp đồng         |
| Gói hết hạn — thao tác mới         | Tạo nhà/dịch vụ `403`; lập hợp đồng `409`                      |
| Gia hạn gói                        | `*_FROZEN →` trạng thái gốc; tạo hợp đồng lại được             |
| Thanh lý hợp đồng khi hết gói      | Phòng về `EMPTY_FROZEN` (không mở khoá)                        |
| Phòng đóng thủ công                | `FROZEN` giữ nguyên khi hết gói và khi gia hạn                 |
| Phòng tạm đóng                     | Không xuất hiện trong danh sách công khai                      |

---

## 4. Sơ đồ luồng nghiệp vụ

### 4.1. Luồng tổng thể 3 vai trò

```mermaid
flowchart LR
    A[Khách / Người thuê] -->|Đăng ký| B(Hệ thống TrọHub)
    C[Chủ trọ] -->|Đăng ký| B
    B -->|Tài khoản chủ trọ PENDING| D[Admin duyệt]
    D -->|ACTIVE| C
    D -->|SUSPENDED / BANNED| C
    C -->|Tạo khu trọ, phòng, dịch vụ| E[Dữ liệu cho thuê]
    C -->|Lập hợp đồng| F[Phòng chuyển RENTED]
    F --> A
    C -->|Chốt điện nước| G[Tính hoá đơn]
    G --> H[Hoá đơn UNPAID]
    H --> A
    A -->|Thanh toán| I[InvoicePayment + PAID]
    I --> C
    A -->|Gửi ticket sự cố| J[Ticket]
    J --> C
    C -->|Phản hồi / đổi trạng thái| K[Thông báo cho người thuê]
    K --> A
    A -->|Đánh giá phòng| E
```

### 4.2. Đăng ký — duyệt — đăng nhập

```mermaid
flowchart TD
    S[Bắt đầu] --> R{Chọn vai trò}
    R -->|TENANT| T1[Tạo tài khoản ACTIVE]
    R -->|LANDLORD| L1[Tạo tài khoản PENDING]
    L1 --> L2[Admin xem danh sách chờ duyệt]
    L2 --> L3{Quyết định}
    L3 -->|ACTIVE| L4[Chủ trọ đăng nhập được]
    L3 -->|SUSPENDED| L5[Chặn đăng nhập 403]
    T1 --> LG[POST /auth/login]
    L4 --> LG
    LG --> J[JWT access_token]
    J --> ME[GET /auth/me + phân quyền theo role]
    ME --> PASS[Vào đúng cổng: Admin / Landlord / Tenant]
```

### 4.3. Vòng đời thuê phòng & hợp đồng

```mermaid
flowchart TD
    A[Chủ trọ có gói ACTIVE] --> B[Tạo khu trọ]
    B --> C[Tạo phòng EMPTY]
    C --> D[Tạo dịch vụ: điện, nước, internet...]
    D --> E[Chọn phòng + người thuê ACTIVE]
    E --> F{Phòng đã có hợp đồng active?}
    F -->|Có| X1[409: Phòng đang có người thuê]
    F -->|Không| G{Người thuê đang thuê nơi khác?}
    G -->|Có| X2[409: Khách đang thuê phòng khác]
    G -->|Không| H{Tenant ACTIVE?}
    H -->|Không| X3[403: Khách không hợp lệ hoặc bị khoá]
    H -->|Có| I[Tạo Contract + ContractTenant]
    I --> J[Phòng chuyển RENTED]
    J --> K[Tenant xem hợp đồng qua /contract/me]
```

### 4.4. Chốt chỉ số → hoá đơn → thanh toán

```mermaid
flowchart TD
    A[Chủ trọ mở kỳ hoá đơn YYYY-MM] --> B[Chốt chỉ số điện/nước]
    B --> C{Chỉ số mới lớn hơn hoặc bằng chỉ số cũ?}
    C -->|Không| X1[400: Chỉ số mới nhỏ hơn chỉ số cũ]
    C -->|Có| D[Lưu MeterReading]
    D --> E{Đã có hoá đơn kỳ này?}
    E -->|Có| X2[400: Không sửa chỉ số được nữa]
    E -->|Chưa| F[Preview hoá đơn]
    F --> G{Đủ chỉ số mọi dịch vụ metered?}
    G -->|Không| X3[409: Chưa chốt chỉ số ...]
    G -->|Có| H[Tính tổng tiền]
    H --> I[Tạo Invoice UNPAID + InvoiceDetail]
    I --> J[Khoá chỉ số kỳ này]
    J --> K[Tenant xem hoá đơn của mình]
    K --> L[Tenant thanh toán]
    L --> M[Invoice PAID + InvoicePayment COMPLETED]
    M --> N[Thông báo cho chủ trọ]
    N --> O[Dòng tiền: In tăng, Profit = In - Out]
```

### 4.5. Ticket sự cố & thông báo

```mermaid
sequenceDiagram
    autonumber
    actor T as Người thuê
    actor L as Chủ trọ
    participant API as Backend API
    participant DB as PostgreSQL

    T->>API: POST /api/ticket (title, description, roomId)
    API->>DB: Ticket(status=OPEN, assignedTo=landlord)
    API-->>T: 201 Ticket
    L->>API: GET /api/ticket?status=OPEN
    API-->>L: Danh sách ticket thuộc khu trọ
    L->>API: PUT /api/ticket/{id} (status=IN_PROGRESS)
    API->>DB: Cập nhật trạng thái + Notification(receiver=tenant)
    API-->>L: 200 Ticket
    T->>API: GET /notifications
    API-->>T: Thông báo "Đang xử lý"
    L->>API: POST /api/ticket/{id}/replies
    API->>DB: TicketReply(authorRole=LANDLORD) + Notification
    API-->>L: 201 Reply
    T->>API: POST /api/ticket/{id}/replies
    API->>DB: TicketReply(authorRole=TENANT)
    L->>API: PUT /api/ticket/{id} (status=RESOLVED)
    API->>DB: Notification "Đã giải quyết"
    T->>API: GET /api/ticket/{id}
    API-->>T: Trạng thái RESOLVED + luồng phản hồi
```

### 4.6. Đánh giá phòng

```mermaid
flowchart TD
    A[Tenant đã đăng nhập] --> B{Có hợp đồng active với phòng?}
    B -->|Không| X1[403: Chỉ đánh giá phòng đang thuê]
    B -->|Có| C{Đã đánh giá phòng này?}
    C -->|Có| X2[409: Đã đánh giá rồi]
    C -->|Chưa| D[Tạo Review: rating + comment + roomId + houseId]
    D --> E[Công khai tại GET /review/room/:roomId]
    D --> F[Tenant xem tại GET /review/me]
```

### 4.7. Đóng băng dữ liệu khi gói dịch vụ hết hạn

```mermaid
flowchart TD
    A[Chủ trọ đăng nhập / gọi API] --> B{Gói ACTIVE còn hạn?}
    B -->|Có| C[Giữ nguyên dữ liệu]
    B -->|Không| D[Đánh dấu gói ACTIVE quá hạn thành EXPIRED]
    D --> E[Quét toàn bộ phòng của chủ trọ]
    E --> F{Trạng thái hiện tại}
    F -->|EMPTY| G1[EMPTY_FROZEN]
    F -->|RENTED| G2[RENTED_FROZEN]
    F -->|MAINTENANCE| G3[MAINTENANCE_FROZEN]
    F -->|FROZEN| G4[Giữ nguyên FROZEN]
    G1 --> H[Chặn tạo nhà/phòng/dịch vụ/hợp đồng mới]
    G2 --> H
    G3 --> H
    H --> I[Tenant vẫn xem hợp đồng, hoá đơn, ticket của mình]

    J[Chủ trọ gia hạn gói] --> K[Tạo Subscription ACTIVE + SubscriptionPayment]
    K --> L[Bỏ hậu tố _FROZEN trên toàn bộ phòng]
    L --> M1[EMPTY_FROZEN → EMPTY]
    L --> M2[RENTED_FROZEN → RENTED]
    L --> M3[MAINTENANCE_FROZEN → MAINTENANCE]
    L --> M4[FROZEN giữ nguyên - đóng thủ công]
    M1 --> N[Mở lại đầy đủ thao tác]
    M2 --> N
    M3 --> N
```

**Quy ước trạng thái:**

| Trạng thái gốc           | Khi gói hết hạn      | Khi gia hạn            |
| ------------------------ | -------------------- | ---------------------- |
| `EMPTY`                  | `EMPTY_FROZEN`       | `EMPTY`                |
| `RENTED`                 | `RENTED_FROZEN`      | `RENTED`               |
| `MAINTENANCE`            | `MAINTENANCE_FROZEN` | `MAINTENANCE`          |
| `FROZEN` (đóng thủ công) | `FROZEN`             | `FROZEN` (không tự mở) |

Cơ chế đồng bộ chạy ở 3 thời điểm: khi server khởi động, khi chủ trọ đăng nhập/gọi API, và khi gọi `GET /subscription/my` hoặc `POST /subscription/renew`.

---

## 5. Công thức tính toán

### 5.1. Các dòng của hoá đơn

Với mỗi hợp đồng và kỳ `billingMonth`:

```text
Tiền phòng        = room.price
Điện              = (newValue_điện - oldValue_điện) × đơn_giá_điện
Nước              = (newValue_nước - oldValue_nước) × đơn_giá_nước
Dịch vụ cố định   = đơn_giá_dịch_vụ × 1
Dịch vụ đăng ký   = quantity × đơn_giá_dịch_vụ
Tổng hoá đơn      = Σ tất cả các dòng trên
```

Quy tắc:

- Dịch vụ `isMetered = true` bắt buộc phải có `MeterReading` của đúng phòng + đúng kỳ; nếu thiếu → chặn xuất hoá đơn.
- Dịch vụ `isMetered = false` và `isDefault = true` được tự động cộng 1 đơn vị.
- Dịch vụ đăng ký thêm lấy từ `ServiceRegistration` đang `ACTIVE` của hợp đồng + kỳ.
- Mỗi hợp đồng chỉ có tối đa 1 hoá đơn cho mỗi `billingMonth`.

**Ví dụ thật trong bài test:**

```text
Phòng:              3.000.000
Điện:  50 kWh × 3.500  = 175.000
Nước:   5 m³ × 25.000  = 125.000
Internet cố định       = 100.000
----------------------------------
Tổng                   = 3.400.000 đ
```

### 5.2. Trạng thái hoá đơn

```text
UNPAID  : amountPaid = 0
PAID    : amountPaid = totalAmount
```

Luồng thanh toán hiện tại của tenant thanh toán **toàn bộ** hoá đơn: gán `amountPaid = totalAmount`, trạng thái `PAID`, tạo một `InvoicePayment` với `status = COMPLETED`.

### 5.3. Dòng tiền (Cash Flow)

**Chủ trọ:**

```text
Tiền vào  = Σ InvoicePayment.amount (status = COMPLETED, thuộc hợp đồng của chủ trọ)
Tiền ra   = Σ Expense.amount + Σ SubscriptionPayment.amount (gói dịch vụ)
Lợi nhuận = Tiền vào - Tiền ra
```

**Admin:**

```text
Tiền vào  = Σ SubscriptionPayment.amount (status = COMPLETED)
Tiền ra   = Σ Expense.amount do admin tạo
Lợi nhuận = Tiền vào - Tiền ra
```

**Ví dụ thật:**

```text
Trước thanh toán: Out = 550.000 (gói) + 200.000 (chi phí) = 750.000
Sau thanh toán : In  = 3.400.000
Lợi nhuận      = 3.400.000 - 750.000 = 2.650.000 đ
```

### 5.4. Dashboard Admin

```text
Tổng chủ trọ   = COUNT(User.role = LANDLORD AND status = ACTIVE)
Tổng người thuê= COUNT(User.role = TENANT   AND status = ACTIVE)
Tổng phòng     = COUNT(Room)
Doanh thu tháng= Σ SubscriptionPayment.amount
                 WHERE status = COMPLETED
                   AND MONTH(paymentDate) = tháng hiện tại
                   AND YEAR(paymentDate)  = năm hiện tại
```

Biểu đồ 6 tháng gần nhất:

```text
Doanh thu tháng = Σ SubscriptionPayment.amount (COMPLETED)
Chi phí tháng   = Σ Expense.amount (admin tạo)
Đơn vị hiển thị = triệu đồng (chia 1.000.000, làm tròn 2 chữ số)
```

Biểu đồ gói dịch vụ:

```text
percent(gói) = COUNT(Subscription ACTIVE của gói) / TỔNG * 100
TỔNG = Σ subscription ACTIVE + số landlord ACTIVE chưa có gói ACTIVE
```

Cảnh báo dashboard:

```text
pendingLandlords      = số landlord PENDING
openTickets           = số ticket OPEN
expiringSubscriptions = số gói ACTIVE hết hạn trong 7 ngày tới
```

### 5.5. Gói dịch vụ & hạn mức phòng

```text
usedRooms = COUNT(Room thuộc landlord)
canAdd    = usedRooms < package.maxRooms
```

Nếu không có gói `ACTIVE` còn hạn → `canAdd = false`, tạo phòng bị chặn với thông báo chưa có gói.

Nhắc hạn gói: kiểm tra các mốc còn `7`, `3`, `1`, `0` ngày; mỗi nội dung nhắc chỉ tạo một lần (chống trùng theo `receiverId + type + title + content`).

Nhắc hoá đơn quá hạn: hoá đơn `UNPAID` được coi là quá hạn từ **ngày đầu tiên của tháng kế tiếp** so với `billingMonth`.

### 5.6. Đóng băng & gia hạn gói

**Điều kiện gói còn hiệu lực:**

```text
active = EXISTS(Subscription
                WHERE landlordId = :id
                  AND status = 'ACTIVE'
                  AND endDate >= now())
```

**Ánh xạ trạng thái phòng:**

```text
freeze(EMPTY)       = EMPTY_FROZEN
freeze(RENTED)      = RENTED_FROZEN
freeze(MAINTENANCE) = MAINTENANCE_FROZEN
freeze(FROZEN)      = FROZEN            # đóng thủ công, không đụng tới

unfreeze(x_FROZEN)  = x                 # bỏ hậu tố _FROZEN
unfreeze(FROZEN)    = FROZEN            # giữ nguyên
```

**Gia hạn gói:**

```text
# Gia hạn cùng gói hiện tại (tạo bản ghi mới, cộng 6 tháng từ ngày hết hạn cũ)
startDate  = max(previous.endDate, ...)   # ưu tiên endDate của gói cũ
endDate    = startDate + 180 ngày
status     = 'ACTIVE'
autoRenew  = true
SubscriptionPayment(amount = package.price, status = 'COMPLETED')

# Đổi/nâng gói khác: hiệu lực từ hôm nay theo package.durationDays
startDate  = now()
endDate    = now() + package.durationDays ngày
```

Sau khi ghi nhận gia hạn, hệ thống gọi `unfreeze` cho toàn bộ phòng của chủ trọ. Các gói `ACTIVE` cũ được đánh dấu `EXPIRED` trước khi tạo gói mới để mỗi chủ trọ chỉ có một gói hiệu lực tại một thời điểm.

---

## 6. Danh sách chốt chặn (Guard Rails)

### 6.1. Xác thực & hồ sơ

| Chốt chặn             | Điều kiện                               | HTTP | Thông báo / hành vi                        |
| --------------------- | --------------------------------------- | ---: | ------------------------------------------ |
| Trùng email           | Email đã tồn tại                        |  400 | `Email này đã được đăng ký`                |
| Mật khẩu yếu          | `< 6` ký tự                             |  400 | `Mật khẩu tối thiểu 6 ký tự`               |
| Landlord chờ duyệt    | `status = PENDING`                      |  403 | Chặn đăng nhập                             |
| Tài khoản bị khoá     | `status = SUSPENDED/BANNED`             |  403 | Chặn đăng nhập                             |
| Sai role              | Gọi API không đúng vai trò              |  403 | `Chỉ ... mới được thực hiện`               |
| Thiếu/sai JWT         | Token rỗng, hết hạn, user không tồn tại |  401 | `Thiếu token` / `Token không hợp lệ`       |
| Đổi mật khẩu sai      | `currentPassword` không khớp            |  400 | `Mật khẩu hiện tại không đúng`             |
| Mật khẩu mới yếu      | `< 6` ký tự                             |  400 | `Mật khẩu mới tối thiểu 6 ký tự`           |
| Mật khẩu mới trùng cũ | `currentPassword == newPassword`        |  400 | `Mật khẩu mới phải khác mật khẩu hiện tại` |

### 6.2. Admin

| Chốt chặn                  | Điều kiện                             | HTTP |
| -------------------------- | ------------------------------------- | ---: |
| Không phải admin           | Role khác `SUPER_ADMIN`               |  403 |
| Tự khoá chính mình         | `user.id == current_user.id`          |  400 |
| Xoá gói đang có người dùng | Còn `Subscription ACTIVE`             |  400 |
| Trạng thái không hợp lệ    | Không thuộc `ACTIVE/SUSPENDED/BANNED` |  400 |

### 6.3. Chủ trọ — khu trọ, phòng, dịch vụ, hợp đồng

| Chốt chặn                     | Điều kiện                                 |    HTTP |
| ----------------------------- | ----------------------------------------- | ------: |
| Không sở hữu khu trọ/phòng    | Khu trọ/phòng không thuộc landlord        | 403/404 |
| Hết hạn mức phòng             | `usedRooms >= maxRooms` hoặc không có gói |     400 |
| Tên phòng rỗng                | Sau `strip()` không còn ký tự             |     400 |
| Dịch vụ trùng tên             | Cùng khu trọ, không phân biệt hoa/thường  |     409 |
| Giá dịch vụ âm                | `price < 0`                               |     409 |
| Ngày hợp đồng sai             | `endDate <= startDate`                    |     409 |
| Người thuê không hợp lệ       | Không phải `TENANT` hoặc không `ACTIVE`   |     403 |
| Phòng đang có người thuê      | Đã có `Contract.isActive = true`          |     409 |
| Người thuê đang thuê nơi khác | Có hợp đồng active khác                   |     409 |
| Phòng không thuộc landlord    | `house.landlord_id != landlord_id`        |     403 |
| Gói đã hết hạn                | Không có `Subscription ACTIVE` còn hạn    |     403 |
| Phòng đang tạm đóng           | Trạng thái `*_FROZEN`                     | 403/409 |

### 6.4. Chỉ số & hoá đơn

| Chốt chặn                       | Điều kiện                                | HTTP |
| ------------------------------- | ---------------------------------------- | ---: |
| Chỉ số không hợp lệ             | `newValue < oldValue`                    |  400 |
| Không có quyền ghi chỉ số       | Phòng/dịch vụ không thuộc landlord       |  403 |
| Dịch vụ không phải metered      | Ghi chỉ số cho dịch vụ cố định           |  403 |
| Kỳ sai định dạng                | Không khớp `YYYY-MM`                     |  400 |
| Đã có hoá đơn                   | Sửa chỉ số của kỳ đã xuất hoá đơn        |  400 |
| Thiếu chỉ số                    | Thiếu `MeterReading` của dịch vụ metered |  409 |
| Trùng hoá đơn                   | Đã có hoá đơn cùng hợp đồng + kỳ         |  409 |
| Thanh toán khi chưa có hợp đồng | Tenant không có hợp đồng active          |  409 |
| Thanh toán hoá đơn đã trả       | `status = PAID`                          |  409 |
| Hoá đơn 0 đồng                  | `totalAmount <= 0`                       |  409 |

### 6.5. Chi phí, ticket, đánh giá

| Chốt chặn                        | Điều kiện                                               | HTTP |
| -------------------------------- | ------------------------------------------------------- | ---: |
| Tenant ghi chi phí               | Role khác `LANDLORD`                                    |  403 |
| Chi phí cho phòng người khác     | Phòng không thuộc landlord                              |  400 |
| Xem/sửa ticket người khác        | Không phải creator, assignee, landlord của phòng, admin |  403 |
| Tenant tự đổi trạng thái ticket  | Tenant chỉ được sửa `title/description`                 |  403 |
| Đánh giá phòng không thuê        | Không có hợp đồng active với phòng                      |  403 |
| Đánh giá trùng                   | Đã có review cùng tenant + phòng                        |  409 |
| Người không phải tenant đánh giá | Role khác `TENANT`                                      |  403 |

### 6.6. Đóng băng gói dịch vụ

| Chốt chặn                           | Điều kiện                     | HTTP |
| ----------------------------------- | ----------------------------- | ---: |
| Tạo khu trọ khi hết gói             | Không có gói `ACTIVE` còn hạn |  403 |
| Tạo/sửa/xoá phòng khi hết gói       | Không có gói `ACTIVE` còn hạn |  403 |
| Tạo/sửa/xoá dịch vụ khi hết gói     | Không có gói `ACTIVE` còn hạn |  403 |
| Lập/sửa hợp đồng khi hết gói        | Không có gói `ACTIVE` còn hạn |  409 |
| Tự đổi trạng thái phòng khi hết gói | Phòng đang `*_FROZEN`         |  403 |
| Đăng tin cho thuê phòng tạm đóng    | Trạng thái `*_FROZEN`         |  403 |
| Gia hạn không hợp lệ                | `packageId` không tồn tại     |  404 |

Các luồng **được phép** khi gói hết hạn: người thuê xem hợp đồng/hoá đơn/ticket của mình, thanh toán hoá đơn, gửi sự cố; chủ trọ thanh lý hợp đồng (phòng chuyển `EMPTY_FROZEN`, không mở khoá).

---

## 7. Kiểm thử Frontend

### 7.1. Build production

```text
> vite build
✓ 2303 modules transformed.
dist/index.html                     1.77 kB │ gzip:   0.73 kB
dist/assets/index-BSGMcwih.css     90.59 kB │ gzip:  14.42 kB
dist/assets/index-B6Tv2v5Q.js   1,016.91 kB │ gzip: 250.54 kB
✓ built in 1.49s
```

**Kết luận:** build thành công, không có lỗi cú pháp/import. Vite chỉ cảnh báo bundle chính lớn hơn 500 kB (1.016 kB trước gzip) — không chặn chạy, có thể tối ưu sau bằng code-splitting.

### 7.2. Lint (oxlint)

```text
npm run lint
→ 0 error
→ 31 warning
```

Các warning chủ yếu:

- `react(set-state-in-effect)`: gọi `setState` đồng bộ trong `useEffect` ở nhiều trang (gợi ý tối ưu render).
- `eslint(no-unused-vars)`: một số import/parameter chưa dùng (`ServiceCard`, `GmailActionButtons`, `UserProfile`…).
- `react-hooks(exhaustive-deps)`: thiếu dependency trong `useEffect` (`Stat`, `TicketDetail`…).
- `react(purity)`: gọi `new Date()` trực tiếp trong render (`GmailMessage`, `CashFlow_page`).

Không có warning nào là lỗi chặn build hoặc lỗi logic nghiệp vụ.

---

## 8. Thay đổi so với luồng cũ

1. **Bổ sung endpoint `POST /auth/change-password`** (trước đây chưa có).
   - Body: `{ "currentPassword": "...", "newPassword": "..." }`.
   - Chặn sai mật khẩu hiện tại, mật khẩu mới `< 6` ký tự, hoặc trùng mật khẩu cũ.
   - Đã được kiểm thử: đổi thành công, login mật khẩu cũ bị `401`, login mật khẩu mới `200`.

2. **Sửa lỗi API hoá đơn của người thuê.**
   - `Invoice_service.get_tenant_invoices` dùng `payment.method` (không tồn tại trên model `InvoicePayment`) → đổi thành `payment.paymentMethod`.
   - Trước khi sửa, tenant xem hoá đơn đã có thanh toán sẽ bị `500`; sau khi sửa trả đúng `method` và test `PAID` PASS.

3. **Hoàn thiện cổng người thuê (đã làm ở bước trước, được demo lại trong báo cáo).**
   - `GET /api/ticket` được scope theo `createdBy = tenant`, không lộ ticket người khác.
   - Tự động tạo thông báo khi landlord đổi trạng thái ticket hoặc phản hồi.
   - `GET /contract/me` bổ sung `landlord.email` để tenant liên hệ.
   - Modal ticket dùng lại `TicketDetail`, có ô phản hồi ngay trong cổng tenant.

4. **Đóng băng dữ liệu khi gói dịch vụ hết hạn (mới).**
   - Thêm 3 trạng thái phòng: `EMPTY_FROZEN`, `RENTED_FROZEN`, `MAINTENANCE_FROZEN` (giữ nguyên `FROZEN` cho phòng đóng thủ công).
   - Service mới `Landlord_freeze_service` tự động: đánh dấu gói `ACTIVE` quá hạn thành `EXPIRED`, chuyển toàn bộ phòng sang `*_FROZEN`; khi có gói còn hạn thì bỏ hậu tố `_FROZEN`.
   - Đồng bộ chạy lúc server khởi động, khi chủ trọ đăng nhập/gọi API, và khi xem/gia hạn gói.
   - Chặn tạo/sửa khu trọ, phòng, dịch vụ, hợp đồng khi gói hết hạn; chặn tự đổi trạng thái phòng tạm đóng.
   - Thanh lý hợp đồng lúc hết gói trả phòng về `EMPTY_FROZEN` thay vì `EMPTY`.
   - Luồng tenant (xem hợp đồng/hoá đơn, thanh toán, ticket) vẫn hoạt động bình thường.

5. **Bổ sung luồng gia hạn gói (mới).**
   - Endpoint `POST /subscription/renew` nhận `{ packageId, paymentMethod }`.
   - Tạo `Subscription` mới + `SubscriptionPayment` trạng thái `COMPLETED` (hệ thống demo chưa tích hợp cổng thanh toán thật).
   - Gói `ACTIVE` cũ được chuyển `EXPIRED`; sau đó tự mở khoá toàn bộ phòng.
   - Gia hạn cùng gói: tạo `Subscription` mới bắt đầu từ ngày hết hạn của gói cũ và cộng thêm 180 ngày (6 tháng).
   - Frontend: tab Gói cước SaaS có nút **Gia hạn gói hiện tại** (cả khi đang hoạt động hoặc đã hết hạn).

6. **Đồng bộ hiển thị trạng thái phòng ở Frontend.**
   - `RoomCard` map đúng các giá trị API viết hoa (`EMPTY`, `RENTED`, `MAINTENANCE`) và các biến thể `*_FROZEN`.
   - Bộ lọc trạng thái phòng bổ sung 4 lựa chọn tạm đóng/đã đóng.

7. **Bổ sung tab "Đã gửi" trong trang thông báo Admin / Chủ trọ.**
   - Thêm tab **Đã gửi** (`SENT`) vào bộ lọc thông báo, hiển thị chỉ những tin nhắn mà chính người dùng hiện tại đã gửi (`senderId === currentUserId`).
   - Ánh xạ `senderId` từ API vào model thông báo frontend (`mapNotification`).
   - Áp dụng cho cả trang `/notification` (Admin) và `/landlord/notifications` (Chủ trọ).

8. **Bổ sung ảnh minh chứng khi thanh toán (mới).**
   - Trang thanh toán của người thuê có ô chọn ảnh biên lai/chuyển khoản (JPG, PNG), xem trước và có thể bỏ ảnh trước khi gửi.
   - Ảnh được upload qua `POST /upload`, sau đó `POST /invoice/me/pay` nhận body tuỳ chọn `{ "proofUrl": "..." }`.
   - Ảnh được lưu ở cả `InvoicePayment.proofUrl` và `Invoice.paymentProof`; lịch sử hoá đơn hiển thị liên kết **Xem minh chứng**.
   - Ảnh minh chứng là tuỳ chọn: gọi `POST /invoice/me/pay` không có body vẫn hoạt động như cũ.

9. **Modal xem nhanh phòng trong trang Quản lý phòng (mới).**
   - Nút **Chi tiết** trên mỗi thẻ phòng mở modal xem nhanh, không điều hướng sang trang khác.
   - Modal gọi `GET /api/rooms/{id}/quick-view` (chỉ chủ sở hữu phòng) và hiển thị: giá thuê, tiền cọc, diện tích, thời hạn hợp đồng, người thuê hiện tại (kèm liên hệ) và tối đa 12 hoá đơn gần nhất kèm trạng thái, minh chứng.
   - Nút cũ đổi tên thành **Chế độ xem** (mở `/rooms-info/{id}`); modal cũng có lối tắt **Mở chế độ xem**.
   - Dữ liệu lấy theo từng phòng khi bấm nút nên không phát sinh N+1 khi tải danh sách.

11. **Sửa lỗi `GET /config/payment-account` trả `500` khi có tài khoản trùng (mới).**
    - Nguyên nhân: một số `userId` có nhiều dòng `PaymentAccount` nên `scalar_one_or_none()` ném `MultipleResultsFound`.
    - Cách sửa: sắp xếp `isActive DESC, updatedAt DESC` và lấy đúng 1 dòng mới nhất đang hoạt động, không sửa dữ liệu mẫu.

12. **Nút Đăng ký / Nâng cấp gói dịch vụ trên trang Bảng giá (mới).**
   - 3 thẻ gói (Cơ Bản, Pro, Enterprise) mỗi thẻ có nút hành động phù hợp: **"Đăng ký"** (chưa có gói), **"Nâng cấp"** (đã dùng gói khác), **"Gia hạn"** (đang dùng gói đó).
   - Bấm nút mở modal xác nhận gói đã chọn (tên, giá, ngày hạn, hạn mức phòng), sau đó gọi `POST /subscription/renew` với `{ packageId, paymentMethod: "Chuyển khoản" }`.
   - Chưa đăng nhập → điều hướng `/login`; không phải chủ trọ → báo lỗi; gói không tồn tại → `404`.
   - Thành công → hiển thị modal "Đăng ký thành công" (tên gói, ngày hết hạn, số tiền, hạn mức), đồng thời nút trên thẻ đổi thành "Gia hạn" và banner "Đang dùng ..." xuất hiện ở header danh sách gói.
   - Backend ghi nhận `Subscription` mới + `SubscriptionPayment` trạng thái `COMPLETED` và tự mở khoá toàn bộ phòng đang `*_FROZEN` qua `sync_landlord_freeze_state`. Gói `ACTIVE` cũ được chuyển `EXPIRED` trước khi tạo gói mới.

13. **Lọc & nhắc nợ người thuê theo trạng thái thanh toán (mới).**
   - Trang **Danh sách người thuê** (`/tenants`) đổi bộ lọc trạng thái tài khoản (Hoạt động/Đã khóa) thành bộ lọc **trạng thái thanh toán tiền nhà**: Tất cả / Đã thanh toán / Chưa thanh toán / Quá hạn, tính theo hoá đơn tháng hiện tại và tháng trước.
   - Bổ sung thẻ thống kê **"Còn nợ tiền nhà"** (số người thuê còn nợ).
   - Mỗi thẻ người thuê còn nợ (trạng thái `UNPAID` hoặc `OVERDUE`) hiển thị nút **Nhắc nợ**, gọi `POST /notifications` với loại `BILLING` để gửi thông báo nhắc nhắc thanh toán cho người thuê đó.
   - Trạng thái hiển thị trên thẻ (`Đã đóng tháng này` / `Chưa thanh toán · Nợ …`) giữ nguyên.

14. **Danh sách khách thuê khi tạo hợp đồng (mới).**
   - `GET /contract/tenants` chỉ trả về khách thuê **chưa có hợp đồng đang hoạt động** ở bất kỳ khu trọ nào, nên modal "Tạo hợp đồng mới" không còn hiện người đang thuê phòng khác.
   - Nếu chọn nhầm do dữ liệu vừa thay đổi, backend vẫn chặn `409 "Khách thuê ... đang thuê phòng khác"`; phòng đang thuê cũng bị chặn `409`.
   - Sau khi tạo/thanh lý hợp đồng, danh sách phòng trống và danh sách khách thuê được tải lại ngay, tránh dữ liệu cũ trong modal.

15. **Nhắc nợ chủ trọ từ trang quản trị (mới).**
   - Ở tab **Chủ trọ** của trang **Danh sách người dùng** (`/admin/usersmanage`), thẻ của chủ trọ chưa đóng phí gói hệ tháng này hiển thị nút **Nhắc nợ** (cùng kiểu nhỏ gọn với thẻ người thuê).
   - Bấm nút gọi `POST /notifications` với loại `BILLING`, người gửi là admin, người nhận là chủ trọ đó, nội dung nhắc đóng phí gói hệ thống tháng này. Các tab khác (Người dùng, Đang chờ duyệt) và chủ trọ đã đóng phí không hiển thị nút này.

16. **Không thay đổi** công thức tiền, luồng thanh toán hay phân quyền cốt lõi.

17. **Lọc phòng theo dãy trọ từ trang Dãy nhà trọ (mới).**
    - Nút **Xem phòng** trên thẻ dãy hoặc bảng dãy điều hướng sang `/rooms?houseId=<id>`; trang Quản lý phòng gọi `GET /api/rooms/landlord_get_room?houseId=<id>` (query tuỳ chọn) nên chỉ tải và hiển thị các phòng thuộc dãy đó, giữ nguyên tìm kiếm, lọc trạng thái, thao tác phòng và các modal.
    - Banner "Đang lọc theo dãy" có nút **Quay lại Dãy nhà trọ** đưa về `/room-types`; khi không truyền `houseId`, endpoint trả toàn bộ phòng của chủ trọ như cũ. Modal thêm phòng mặc định chọn sẵn dãy đang lọc.
    - Sidebar chủ trọ đổi thứ tự: **Dãy trọ** đứng trước, trang **Quản lý phòng** (hiển thị full danh sách phòng) nằm ngay sau.

18. **Chức năng Thu tiền trên trang Quản lý hoá đơn (mới).**
    - Nút **Thu tiền** trên bảng hoá đơn và nút **Xác nhận Đã thu tiền** trong modal chi tiết gọi `POST /invoice/{invoiceId}/pay` (chỉ chủ sở hữu hoá đơn).
    - Backend ghi nhận `InvoicePayment` trạng thái `COMPLETED` bằng toàn bộ số tiền, cập nhật hoá đơn sang `PAID`, gửi thông báo `BILLING` cho người thuê và chặn thu trùng (`409`).
    - Frontend cập nhật lại danh sách/thống kê sau khi thu thành công, hiển thị trạng thái đang xử lý và thông báo lỗi nếu có.

19. **Làm phong phú dữ liệu hoạt động mẫu (mới).**
    - Bổ sung chi phí/dòng tiền ra cho chủ trọ (sửa mái, máy bơm, sơn tường, bình nóng lạnh, PCCC, vệ sinh, quảng cáo...) và admin (thuê server, nâng cấp RAM/SSD, tên miền/SSL, CDN, SMS, văn phòng, nhân sự, marketing...).
    - Bổ sung ticket sự cố của người thuê kèm phản hồi/ảnh, ticket hỗ trợ chủ trọ gửi admin và thông báo đa dạng (`SYSTEM`, `ANNOUNCEMENT`, `BILLING`, `TICKET`) cho các vai trò.
    - Không thêm tài khoản mới và không thay đổi dữ liệu người dùng, khu trọ, phòng, hợp đồng, hoá đơn, thanh toán hay gói dịch vụ hiện có.
    - Bổ sung nhãn tiếng Việt cho loại chi phí mới trên trang Dòng tiền: `REPAIR` (Sửa chữa / Cải tạo), `MARKETING` (Marketing / Quảng cáo), `INFRASTRUCTURE` (Hạ tầng / Máy chủ).

---

## 9. Kịch bản demo 5–7 phút

> Mục tiêu: thể hiện đủ 3 vai trò, 1 vòng nghiệp vụ khép kín và các chốt chặn quan trọng. Tổng thời lượng khoảng **6 phút 50 giây**.

### Chuẩn bị trước khi demo

- Backend: `uvicorn main:app --port 8000` (đang chạy).
- Frontend: `npm run dev` tại `FE/my-react-app`.
- Đăng nhập sẵn 3 tab (hoặc 3 cửa sổ ẩn danh):
  - Admin: tài khoản `admin@trohub.vn` (hoặc admin hiện có).
  - Chủ trọ: `seed.landlord07@trohub.demo` — Bùi Thị Ngọc.
  - Người thuê: `huyhuy06@gmail.com` — Thầy Thức, phòng NK-01.
- Không xoá dữ liệu mẫu trong lúc demo. Nếu cần tạo mới, dùng tên có tiền tố `Demo_` và dọn sau.

### Timeline

| Thời gian | Màn hình                       | Thao tác                                                                  | Điểm nhấn                                                                              |
| --------- | ------------------------------ | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 0:00–0:30 | Trang chủ                      | Giới thiệu TrọHub: 3 vai trò, backend FastAPI, PostgreSQL, React.         | Nêu mục tiêu: quản lý phòng trọ khép kín từ hợp đồng đến hoá đơn.                      |
| 0:30–1:15 | Admin → Dashboard              | Đăng nhập admin, xem 4 thẻ thống kê, biểu đồ doanh thu 6 tháng, cảnh báo. | “Admin thấy toàn hệ thống, không thấy dữ liệu riêng của chủ trọ.”                      |
| 1:15–1:45 | Admin → Quản lý người dùng     | Mở danh sách chờ duyệt, duyệt một landlord `PENDING → ACTIVE`.            | Thử đăng nhập landlord trước khi duyệt để thấy `403` (tuỳ chọn).                       |
| 1:45–2:15 | Admin → Gói dịch vụ / Cấu hình | Xem gói, sửa mô tả/giá; mở cấu hình hệ thống.                             | Nêu guard: không xoá gói đang có người dùng.                                           |
| 2:15–2:45 | Chủ trọ → Khu trọ / Phòng      | Đăng nhập landlord, mở danh sách khu trọ, chi tiết phòng, hạn mức gói.    | “Số phòng bị giới hạn bởi gói đang active.”                                            |
| 2:45–3:15 | Chủ trọ → Dịch vụ              | Mở dịch vụ điện/nước/internet của khu trọ.                                | Điện/nước là dịch vụ metered; internet là cố định.                                     |
| 3:15–3:50 | Chủ trọ → Hợp đồng             | Tạo hợp đồng cho phòng trống + tenant.                                    | Phòng tự chuyển `RENTED`; thử tạo trùng để thấy `409`.                                 |
| 3:50–4:40 | Chủ trọ → Chốt chỉ số          | Nhập chỉ số điện/nước kỳ hiện tại; thử nhập `new < old`.                  | Bị chặn `400`; lưu đúng thì `2` chỉ số.                                                |
| 4:40–5:20 | Chủ trọ → Hoá đơn              | Preview hoá đơn, chỉ ra 4 dòng và tổng tiền; xuất hoá đơn.                | Ví dụ: 3.000.000 + 50×3.500 + 5×25.000 + 100.000 = **3.400.000 đ**.                    |
| 5:20–5:50 | Người thuê → Cổng tenant       | Xem hợp đồng, hoá đơn tháng này, bấm thanh toán.                          | Hoá đơn chuyển `PAID`; landlord nhận thông báo.                                        |
| 5:50–6:30 | Người thuê → Ticket            | Mở card “Yêu cầu sự cố”, gửi ticket; mở ticket để xem luồng.              | Landlord đổi trạng thái + phản hồi; tenant thấy thông báo và trả lời ngay trong modal. |
| 6:30–6:45 | Chủ trọ → Dòng tiền            | Mở Cash Flow: In 3.400.000, Out 750.000, Profit 2.650.000.                | “Mọi con số đến từ hoá đơn và chi phí thật, không nhập tay.”                           |
| 6:45–6:55 | Người thuê → Đánh giá          | Gửi đánh giá 5 sao cho phòng đang thuê.                                   | Thử đánh giá lần 2 để thấy `409`.                                                      |
| 6:55–7:00 | Kết luận                       | Tóm tắt 3 vai trò + 6 nhóm chốt chặn.                                     | “163/163 test E2E và 42/42 test đóng băng gói PASS, dữ liệu mẫu không đổi.”            |

### Demo nhanh cơ chế đóng băng gói (45 giây, tuỳ chọn)

> Dùng khi muốn thể hiện thêm tính năng mới mà vẫn giữ luồng chính dưới 7 phút. Chỉ chạy phần này nếu tài khoản chủ trọ demo đang ở trạng thái hết gói; nếu tài khoản vẫn còn hạn, bỏ qua để không phải chỉnh dữ liệu mẫu.

| Thời gian  | Màn hình                | Thao tác                                                                                  | Điểm nhấn                                                        |
| ---------- | ----------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| +0:00–0:15 | Chủ trọ → Gói dịch vụ   | Mở tab gói, chỉ ra gói đã hết hạn và nút **Gia hạn gói hiện tại**.                        | “Gói hết hạn thì dữ liệu phòng bị tạm đóng, không mất dữ liệu.”  |
| +0:15–0:30 | Chủ trọ → Quản lý phòng | Mở danh sách phòng, chỉ các nhãn `Tạm đóng · Trống/Đang thuê/Bảo trì`; thử tạo phòng mới. | API trả `403`: “Gói dịch vụ đã hết hạn…”                         |
| +0:30–0:45 | Chủ trọ → Gói dịch vụ   | Bấm gia hạn, quay lại danh sách phòng.                                                    | Phòng trở về `EMPTY`/`RENTED`/`MAINTENANCE`; tạo phòng lại được. |

### Câu nói gợi ý khi demo các chốt chặn

- **Trùng phòng:** “Hệ thống không cho tạo hợp đồng thứ hai trên cùng phòng khi hợp đồng cũ còn hiệu lực.”
- **Chỉ số:** “Chỉ số mới nhỏ hơn chỉ số cũ bị chặn ngay ở backend, không phụ thuộc UI.”
- **Hoá đơn:** “Nếu chưa chốt đủ điện/nước, API trả 409 và chỉ rõ tháng/dịch vụ còn thiếu.”
- **RBAC:** “Tenant chỉ thấy hợp đồng, hoá đơn, ticket của chính mình; gọi dữ liệu người khác trả 403.”
- **Đóng băng gói:** “Gói hết hạn không xoá dữ liệu — phòng chỉ chuyển sang trạng thái tạm đóng. Gia hạn xong, hệ thống tự bỏ hậu tố `_FROZEN` để trả phòng về đúng trạng thái cũ.”
- **Dữ liệu:** “Bài test dùng tiền tố `autotest_`, dọn sạch trong `finally`, snapshot 27 bảng không lệch.”

### Phương án dự phòng

- Nếu mạng/API chậm: dùng video/screenshot đã chuẩn bị cho bước thanh toán hoặc ticket, sau đó quay lại luồng chính.
- Nếu tài khoản demo bị đổi mật khẩu: dùng chức năng **Đổi mật khẩu** mới để khôi phục, hoặc đăng nhập bằng tài khoản dự phòng.
- Nếu muốn demo tạo dữ liệu mới: dùng tên `Demo_...`, ghi lại ID và xoá theo thứ tự hoá đơn → hợp đồng → phòng → khu trọ.

---

## 10. Phụ lục

### 10.1. Lệnh chạy lại bài test

```powershell
cd D:\Code\NienLuan\BE\backend
$env:PYTHONIOENCODING="utf-8"
$env:DEBUG="False"
python tests\autotest_full_flow.py
python tests\autotest_freeze_flow.py
```

Kết quả cuối:

```text
KẾT QUẢ: 163/163 PASS, 0 FAIL
KẾT QUẢ: 42/42 PASS, 0 FAIL
Cleanup lần cuối: {'User': 0, 'Package': 0, 'Amenity': 0}
```

### 10.2. Lệnh kiểm tra Frontend

```powershell
cd D:\Code\NienLuan\FE\my-react-app
npm run lint
npm run build
```

### 10.3. Ghi chú về tài khoản & dữ liệu

- Bài test **không** dùng mật khẩu của tài khoản mẫu; admin test được tạo riêng trong DB và xoá sau khi chạy.
- Không có bảng nào bị xoá hoặc sửa ngoài phạm vi bản ghi `autotest_`.
- `SystemConfig` được PUT lại đúng giá trị đọc được, không đổi nội dung cấu hình.
- Báo cáo chi tiết từng kiểm tra (163 dòng) nằm tại `BE/backend/tests/autotest_report.md`; báo cáo đóng băng gói (42 dòng) tại `BE/backend/tests/autotest_freeze_report.md`.

## 11. Tối ưu hóa hiệu năng: Xử lý lỗi N+1 Query trong cơ chế Đóng băng dữ liệu

### 11.1. Lỗi trước đó là gì? (Vấn đề N+1 Query)

Trong phiên bản đầu tiên của tính năng "Đóng băng dữ liệu khi hết hạn gói" (Freeze Service), cơ chế đồng bộ được viết bằng cách sử dụng vòng lặp duyệt qua từng chủ trọ (Landlord).
Cụ thể, hệ thống sẽ:

1. Lấy ra danh sách tất cả các Landlord (1 câu query).
2. Duyệt vòng lặp `for landlord in landlords:`
3. Với mỗi Landlord, lại thực hiện query kiểm tra Gói dịch vụ (Subscription) (N câu query).
4. Tiếp tục query danh sách Phòng (Room) của Landlord đó để kiểm tra và cập nhật trạng thái (N câu query).

👉 **Đây chính là lỗi N+1 Query kinh điển:** 1 câu query ban đầu + N câu query con phát sinh theo số lượng bản ghi. Với 51 chủ trọ trong dữ liệu test, hệ thống tốn tới hơn 100 câu query nhỏ lẻ. Nếu tương lai hệ thống có 10,000 chủ trọ, server sẽ bị treo, khởi động cực chậm hoặc sập do quá tải Database.

### 11.2. Cách fix (Giải pháp tối ưu)

Thay vì kéo dữ liệu lên bộ nhớ (RAM) của Python để xử lý vòng lặp, hệ thống đã được refactor để **đẩy toàn bộ logic xử lý xuống Database**.

- Sử dụng **Bulk Update** (Cập nhật hàng loạt).
- Sử dụng hàm `CASE WHEN` trong SQL: Kết hợp với truy vấn con (Subquery) để tìm ra những Landlord _không có_ gói ACTIVE, sau đó cập nhật trạng thái phòng của họ từ `EMPTY` thành `EMPTY_FROZEN` ngay trong 1 câu lệnh `UPDATE` duy nhất.
- Với cách này, độ phức tạp giảm từ **O(N)** xuống **O(1)**. Dù có 51 hay 100,000 chủ trọ, server cũng chỉ chạy đúng **2 đến 3 câu SQL**.

### 11.3. Flow hoạt động sau khi fix (O(1) Bulk Update)

Sau khi fix, mỗi khi Server khởi động (Startup) hoặc khi chủ trọ gọi API kiểm tra gói, luồng chạy diễn ra vô cùng tối ưu:

1. **Đồng bộ gói hết hạn (Bulk Update):** Chạy 1 câu SQL cập nhật tất cả các gói `ACTIVE` đã quá `endDate` thành `EXPIRED`.
2. **Đóng băng phòng (Bulk Update):** Chạy 1 câu SQL `UPDATE` tìm tất cả các phòng của những Landlord _không nằm trong danh sách_ có gói ACTIVE còn hạn, và chuyển trạng thái phòng sang `*_FROZEN`.
3. **Mở khóa phòng (Bulk Update):** Chạy 1 câu SQL tìm các phòng đang `*_FROZEN` của những Landlord _có gói ACTIVE_ (vừa gia hạn thành công) để trả về trạng thái gốc.
   _(Chỉ mất đúng 28 mili-giây để quét và đồng bộ cho toàn bộ 51 chủ trọ)._

```mermaid
flowchart TD
    A[Server Khởi động / Gọi API] --> B[BƯỚC 1: Bulk Update Gói hết hạn]
    B -->|1 câu SQL| C[BƯỚC 2: Bulk Update Đóng băng phòng]
    C -->|1 câu SQL| D[BƯỚC 3: Bulk Update Mở khóa phòng]
    D -->|1 câu SQL| E[Hoàn tất đồng bộ trong ~30ms]

    style A fill:#f9f,stroke:#333,stroke-width:2px
    style E fill:#bbf,stroke:#333,stroke-width:2px
```
