# GIẢI THÍCH CƠ SỞ DỮ LIỆU — TRỌHUB

**Mục đích:** tài liệu tham khảo mang vào buổi bảo vệ để giải thích schema, ràng buộc và câu SQL mẫu của hệ thống TrọHub.  
**Nguồn:** introspect trực tiếp từ CSDL PostgreSQL `hethong_ql_nha_tro` (chạy cục bộ cổng 5432), **không đụng sửa file cũ, code hay DB**.

---

## Mục lục

1. [Tổng quan hệ thống & lý do chọn PostgreSQL](#1-tổng-quan-hệ-thống--lý-do-chọn-postgresql)
2. [Danh sách 28 bảng trong DB](#2-danh-sách-28-bảng-trong-db)
3. [Mối quan hệ dữ liệu chính](#3-mối-quan-hệ-dữ-liệu-chính)
4. [Ràng buộc DB có thật (chỉ nói cái có trong DB)](#4-ràng-buộc-db-có-thật-chỉ-nói-cái-có-trong-db)
5. [JSONB trong hệ thống](#5-jsonb-trong-hệ-thống)
6. [Phần service đang giữ (không phải ràng buộc DB)](#6-phần-service-đang-giữ-không-phải-ràng-buộc-db)
7. [Câu SQL mẫu cho buổi bảo vệ](#7-câu-sql-mẫu-cho-buổi-bảo-vệ)
8. [Câu hỏi thầy hay hỏi + câu trả lời ngắn](#8-câu-hỏi-thầy-hay-hỏi--câu-trả-lời-ngắn)
9. [Lưu ý viết SQL tay trên DB này](#9-lưu-ý-viết-sql-tay-trên-db-này)

---

## 1. Tổng quan hệ thống & lý do chọn PostgreSQL

| Mục | Nội dung |
|-----|----------|
| Hệ quản trị | PostgreSQL 18 (chạy cục bộ, cổng 5432, DB `hethong_ql_nha_tro`) |
| Số bảng | **28 bảng** cơ sở dữ liệu (không có view, không có trigger, không có stored procedure) |
| Khóa chính | Hầu hết là cột `id` kiểu `uuid`, sinh mặc định bằng `gen_random_uuid()` |
| Tên cột | Viết **camelCase** (ví dụ `roomId`, `landlordId`, `billingMonth`) → **bắt buộc phải ghi hoa `"..."` khi viết SQL tay** |
| ORM | SQLAlchemy (FastAPI backend). Code viết ORM, ít viết SQL thuần, nên SQL tay chỉ dùng khi kiểm tra/tra cứu thủ công |

### Tại sao chọn PostgreSQL? (lý do chính → lý do phụ)

**Lý do chính:** Dữ liệu của TrọHub là **quan hệ chặt, nhiều bảng liên kết, cần toàn vẹn giao dịch**.

- Chuỗi dữ liệu: `User` (chủ trọ) → `House` (dãy trọ) → `Room` (phòng) → `Contract` (hợp đồng) → `Invoice` (hóa đơn) → `InvoiceDetail`/`InvoicePayment` (chi tiết & thanh toán).
- Có 28 bảng, gần nửa số bảng có khóa ngoại liên kết với nhau. Việc lập hợp đồng, tạo hóa đơn, xác nhận thu tiền đều ghi nhiều bảng liên quan → cần **transaction (ACID)** để không bị dữ liệu nửa vời.
- Cần **khóa ngoại (FK), ràng buộc UNIQUE/CHECK/NOT NULL** để DB tự bảo vệ dữ liệu tài chính (ví dụ: không cho 2 hợp đồng active trên 1 phòng, không cho số tiền âm, không cho chỉ số mới nhỏ hơn cũ).
- Cần **JOIN + aggregate** cho báo cáo công nợ, dòng tiền, tỷ lệ lấp đầy theo dãy trọ.

**Lý do phụ (không lấy làm lý do chính):** PostgreSQL hỗ trợ **JSONB** cho dữ liệu bán cấu trúc. Trong hệ thống chỉ dùng JSONB ở 2 cột: `House.rules` (nội quy dãy trọ) và `Room.description` (mô tả phòng). Đọc/ghi nguyên khối qua ORM, chưa truy vấn sâu bên trong, chưa dùng index GIN.

**Không phải lý do:** "vì thầy dạy", "vì em quen", hay "vì có JSONB nên chọn PostgreSQL". JSONB chỉ là điểm cộng, không phải lý do chính.

**Đánh đổi:** PostgreSQL nặng hơn SQLite về cài đặt và vận hành; với quy mô đồ án thì hơi dư, nhưng đổi lại dữ liệu tài chính chính xác và dễ mở rộng khi nhiều chủ trọ hơn.

---

## 2. Danh sách 28 bảng trong DB

Dưới đây là danh sách đầy đủ 28 bảng (theo thứ tự bảng chữ cái), mô tả ngắn và cột chính. Tất cả bảng đều có cột `id` kiểu `uuid` làm PRIMARY KEY (trừ bảng nối dùng khóa ghép).

| # | Bảng | Mô tả ngắn | Cột chính / chú ý |
|---|------|------------|-------------------|
| 1 | `Amenity` | Tiện ích phòng (điều hòa, wifi…) | `name` (UNIQUE), `iconName` |
| 2 | `Contract` | Hợp đồng thuê phòng | `startDate`, `endDate`, `deposit`, `isActive`, `roomId` |
| 3 | `ContractTenant` | Bảng nối hợp đồng ↔ khách thuê | `contractId`, `tenantId`, `isMainTenant` (khóa ghép `contractId+tenantId`) |
| 4 | `Expense` | Chi phí chủ trọ nhập tay (/cashflow) | `landlordId`, `title`, `amount`, `category`, `expenseDate`, `roomId` (nullable) |
| 5 | `House` | Dãy trọ / nhà trọ | `name`, `address`, `rules` (jsonb), `landlord_id` |
| 6 | `Image` | Ảnh chung (avatar…) | `url`, `userId` |
| 7 | `Invoice` | Hóa đơn thuê phòng | `billingMonth`, `totalAmount`, `amountPaid`, `status` (InvoiceStatus), `contractId` |
| 8 | `InvoiceDetail` | Dòng chi tiết hóa đơn | `name`, `quantity`, `unitPrice`, `total`, `type`, `invoiceId`, `serviceId` |
| 9 | `InvoicePayment` | Bản ghi thanh toán hóa đơn | `invoiceId`, `amount`, `paymentMethod`, `paymentDate`, `status`, `proofUrl`, `createdBy` |
| 10 | `LandlordSetting` | Cấu hình chủ trọ (giá điện/nước, hạn chốt…) | `landlordId` (UNIQUE), `electricityPrice`, `waterPrice`, `cutoffDate`, `dueDate`, `lateFeeDaily`, `qrTransferPrefix` |
| 11 | `MeterReading` | Chỉ số đồng hồ điện/nước | `billingMonth`, `oldValue`, `newValue`, `roomId`, `serviceId` |
| 12 | `Notification` | Thông báo hệ thống | `title`, `content`, `type`, `isRead`, `senderId`, `receiverId` |
| 13 | `Package` | Gói dịch vụ chủ trọ mua | `name`, `price`, `durationDays`, `maxHouses`, `maxRooms` |
| 14 | `PaymentAccount` | Tài khoản nhận tiền chủ trọ | `bankName`, `accountNumber`, `accountName`, `qrCodeUrl`, `userId` |
| 15 | `Review` | Đánh giá phòng / dãy trọ | `rating` (1–5), `comment`, `tenantId`, `roomId`, `houseId` |
| 16 | `Room` | Phòng trọ | `name`, `status` (RoomStatus), `price`, `deposit`, `description` (jsonb), `houseId`, `categoryId`, `landlordId` |
| 17 | `RoomAmenity` | Bảng nối phòng ↔ tiện ích | `roomId`, `amenityId` (khóa ghép) |
| 18 | `RoomCategory` | Loại phòng (phòng đơn, phòng đôi…) | `name`, `descript`, `landlord_id` |
| 19 | `RoomImage` | Ảnh phòng | `url`, `isMain`, `roomId` |
| 20 | `Service` | Dịch vụ của một dãy trọ (điện, nước, dịch vụ…) | `name`, `unit`, `price`, `isMetered`, `houseId`, `isDefault` |
| 21 | `ServiceRegistration` | Đăng ký dịch vụ theo tháng của hợp đồng | `contractId`, `serviceId`, `billingMonth`, `quantity`, `status` |
| 22 | `Subscription` | Gói dịch vụ chủ trọ đã mua | `landlordId`, `packageId`, `startDate`, `endDate`, `status`, `autoRenew` |
| 23 | `SubscriptionPayment` | Thanh toán gói dịch vụ | `subscriptionId`, `amount`, `paymentDate`, `status`, `proofUrl` |
| 24 | `SystemConfig` | Cấu hình hệ thống (admin) | `systemName`, `companyName`, `hotline`, `email`, `website`, `address`, `fanpage` |
| 25 | `Ticket` | Vé sự cố / góp ý từ khách thuê | `title`, `description`, `status` (TicketStatus), `createdBy`, `roomId`, `assignedTo` |
| 26 | `TicketImage` | Ảnh đính kèm ticket hoặc phản hồi | `ticketId`, `replyId`, `url`, `uploadedBy` |
| 27 | `TicketReply` | Phản hồi xử lý ticket | `ticketId`, `authorId`, `authorRole`, `content` |
| 28 | `User` | Tài khoản người dùng (chủ trọ, khách thuê, admin) | `email` (UNIQUE), `password`, `name`, `phone`, `role`, `status`, `cccd`, `dob`, `gender` |

**Số lượng bản ghi hiện có trong DB demo** (để tham khảo, không bắt buộc nhớ):

`Contract 980`, `ContractTenant 980`, `Expense 923`, `House 189`, `Image 951`, `Invoice 6.842`, `InvoiceDetail 42.543`, `InvoicePayment 7.781`, `LandlordSetting 59`, `MeterReading 13.212`, `Notification 1.875`, `Package 3`, `PaymentAccount 61`, `Review 1.559`, `Room 1.410`, `RoomAmenity 6.638`, `RoomCategory 93`, `RoomImage 3.771`, `Service 1.116`, `ServiceRegistration 869`, `Subscription 516`, `SubscriptionPayment 516`, `SystemConfig 1`, `Ticket 279`, `TicketImage 54`, `TicketReply 518`, `User 970`, `Amenity 10`.

---

## 3. Mối quan hệ dữ liệu chính

Không vẽ UML, chỉ liệt kê đường đi dữ liệu để thầy dễ theo dõi khi bảo về.

### Chuỗi cốt lõi (tài sản → hợp đồng → tiền)

```
User (chủ trọ, landlord_id) 1—N House
House 1—N Room (houseId, landlordId → House.id, landlord_id)
Room 1—N Contract (roomId)
Contract 1—N Invoice (contractId)
Invoice 1—N InvoiceDetail (invoiceId, ON DELETE CASCADE)
Invoice 1—N InvoicePayment (invoiceId, ON DELETE CASCADE)
Contract N—N User qua ContractTenant (contractId, tenantId)
```

### Các nhánh khác

```
Room 1—N MeterReading (roomId, serviceId)
MeterReading N—1 Service (serviceId)
Service 1—N ServiceRegistration (houseId → House)
House 1—N Service (houseId)
User 1—N House (landlord_id → User.id)
User 1—N Room (landlordId → User.id)
User 1—N Expense (landlordId)
User 1—N Notification (receiverId, senderId)
User 1—N Ticket (createdBy, assignedTo)
Ticket 1—N TicketReply (ticketId, ON DELETE CASCADE)
Ticket 1—N TicketImage (ticketId, ON DELETE CASCADE)
TicketReply 1—N TicketImage (replyId, ON DELETE CASCADE)
Subscription 1—N SubscriptionPayment (subscriptionId, ON DELETE CASCADE)
Subscription N—1 Package (packageId)
Review N—1 User (tenantId), N—1 Room (roomId), N—1 House (houseId)
Room N—N Amenity qua RoomAmenity (roomId, amenityId)
Room 1—N RoomImage (roomId, ON DELETE CASCADE)
```

**Quan hệ phức tạp nhất nên nhớ:**

- `Room` có **hai cột liên kết `House`**: `houseId` (đến `House.id`) **và** cặp `(houseId, landlordId)` đến khóa duy nhất `(id, landlord_id)` của `House`. Điều này đảm bảo **phòng không thể bị gán nhầm vào dãy trọ của chủ trọ khác**.
- `RoomCategory` cũng có khóa duy nhất `(id, landlord_id)` và `Room` tham chiếu cặp `(categoryId, landlordId)` đến nó.
- `House(id, landlord_id)` và `RoomCategory(id, landlord_id)` đều có UNIQUE để làm mục tiêu cho khóa ngoại hợp hợp (composite FK).

---

## 4. Ràng buộc DB có thật (chỉ nói cái có trong DB)

Tổng số ràng buộc trong DB: **265** (28 PK, 45 FK, 19 CHECK, 164 NOT NULL, 9 UNIQUE) cộng **3 partial unique index**.

Dưới đây chỉ liệt kê **ràng buộc thực sự tồn tại trong DB**, không bao gồm luật kiểm tra ở service.

### 4.1 PRIMARY KEY (28)

Mỗi bảng có một khóa chính. Bảng nối dùng khóa ghép:

- `ContractTenant_pkey` → `(contractId, tenantId)`
- `RoomAmenity_pkey` → `(roomId, amenityId)`

Còn lại đều là `id` kiểu `uuid`, mặc định `gen_random_uuid()`.

### 4.2 FOREIGN KEY (45) — chặn dữ liệu mồ côi

| Bảng | Cột FK | Tham chiếu | Hành vi xóa cha |
|------|--------|------------|-----------------|
| `Contract` | `roomId` | `Room(id)` | — |
| `ContractTenant` | `contractId` | `Contract(id)` | CASCADE |
| `ContractTenant` | `tenantId` | `User(id)` | — |
| `Expense` | `landlordId` | `User(id)` | CASCADE |
| `Expense` | `roomId` | `Room(id)` | **SET NULL** (xóa phòng thì chi phí giữ lại, roomId = NULL) |
| `House` | `landlord_id` | `User(id)` | — |
| `Image` | `userId` | `User(id)` | CASCADE |
| `Invoice` | `contractId` | `Contract(id)` | — |
| `InvoiceDetail` | `invoiceId` | `Invoice(id)` | CASCADE |
| `InvoiceDetail` | `serviceId` | `Service(id)` | SET NULL |
| `InvoicePayment` | `createdBy` | `User(id)` | SET NULL |
| `InvoicePayment` | `invoiceId` | `Invoice(id)` | CASCADE |
| `LandlordSetting` | `landlordId` | `User(id)` | CASCADE |
| `MeterReading` | `roomId` | `Room(id)` | CASCADE |
| `MeterReading` | `serviceId` | `Service(id)` | — |
| `Notification` | `receiverId` | `User(id)` | CASCADE |
| `Notification` | `senderId` | `User(id)` | SET NULL |
| `PaymentAccount` | `userId` | `User(id)` | CASCADE |
| `Review` | `houseId` | `House(id)` | CASCADE |
| `Review` | `roomId` | `Room(id)` | CASCADE |
| `Review` | `tenantId` | `User(id)` | CASCADE |
| `Room` | `houseId` | `House(id)` | CASCADE |
| `Room` | `(houseId, landlordId)` | `House(id, landlord_id)` | CASCADE |
| `Room` | `categoryId` | `RoomCategory(id)` | — |
| `Room` | `(categoryId, landlordId)` | `RoomCategory(id, landlord_id)` | RESTRICT |
| `Room` | `landlordId` | `User(id)` | CASCADE |
| `RoomAmenity` | `amenityId` | `Amenity(id)` | CASCADE |
| `RoomAmenity` | `roomId` | `Room(id)` | CASCADE |
| `RoomCategory` | `landlord_id` | `User(id)` | — |
| `RoomImage` | `roomId` | `Room(id)` | CASCADE |
| `Service` | `houseId` | `House(id)` | CASCADE |
| `ServiceRegistration` | `contractId` | `Contract(id)` | CASCADE |
| `ServiceRegistration` | `requestedBy` | `User(id)` | SET NULL |
| `ServiceRegistration` | `serviceId` | `Service(id)` | CASCADE |
| `Subscription` | `landlordId` | `User(id)` | CASCADE |
| `Subscription` | `packageId` | `Package(id)` | — |
| `SubscriptionPayment` | `subscriptionId` | `Subscription(id)` | CASCADE |
| `Ticket` | `createdBy` | `User(id)` | CASCADE |
| `Ticket` | `roomId` | `Room(id)` | **SET NULL** |
| `Ticket` | `assignedTo` | `User(id)` | **SET NULL** |
| `TicketImage` | `ticketId` | `Ticket(id)` | CASCADE |
| `TicketImage` | `replyId` | `TicketReply(id)` | CASCADE |
| `TicketImage` | `uploadedBy` | `User(id)` | SET NULL |
| `TicketReply` | `authorId` | `User(id)` | CASCADE |
| `TicketReply` | `ticketId` | `Ticket(id)` | CASCADE |

**Ý nghĩa nói với thầy:** FK giúp dữ liệu không bị "mồ côi". Ví dụ xóa hóa đơn thì tự xóa chi tiết hóa đơn và bản ghi thanh toán liên quan; xóa phòng thì vé sự cố gắn phòng đó không bị xóa mà chỉ bỏ `roomId = NULL` để lịch sử sự cố vẫn còn.

### 4.3 UNIQUE (9 constraints) + 3 partial unique index

| Tên ràng buộc | Bảng | Cột | Ý nghĩa |
|---------------|------|-----|---------|
| `Amenity_name_key` | `Amenity` | `name` | Tên tiện ích không trùng |
| `ContractTenant_contractId_key` | `ContractTenant` | `contractId` | (unique constraint, kèm khóa chính ghép) |
| `House_id_landlord_key` | `House` | `(id, landlord_id)` | Đảm bảo cặp dùng làm mục tiêu composite FK |
| `Invoice_contractId_billingMonth_key` | `Invoice` | `(contractId, billingMonth)` | **1 hợp đồng chỉ có 1 hóa đơn cho 1 tháng** |
| `LandlordSetting_landlordId_key` | `LandlordSetting` | `landlordId` | 1 chủ trọ chỉ có 1 bản cấu hình |
| `MeterReading_unique_check` | `MeterReading` | `(roomId, serviceId, billingMonth)` | **Không ghi trùng chỉ số cùng phòng/dịch vụ/tháng** |
| `RoomCategory_id_landlord_key` | `RoomCategory` | `(id, landlord_id)` | Đảm bảo cặp dùng làm mục tiêu composite FK |
| `ServiceRegistration_unique` | `ServiceRegistration` | `(contractId, serviceId, billingMonth)` | 1 dịch vụ chỉ đăng ký 1 lần trong 1 tháng của 1 hợp đồng |
| `User_email_key` | `User` | `email` | Email đăng ký không trùng |

**3 partial unique index (ràng buộc có điều kiện, quan trọng nên nhớ):**

1. `Contract_one_active_per_room` trên `Contract("roomId") WHERE isActive = true`  
   → **Mỗi phòng chỉ có tối đa 1 hợp đồng đang active**, vẫn cho phép lưu lịch sử hợp đồng cũ đã tắt.

2. `ContractTenant_one_main_per_contract` trên `ContractTenant("contractId") WHERE isMainTenant = true`  
   → Mỗi hợp đồng chỉ có **1 người thuê chính**.

3. `Subscription_one_active_per_landlord` trên `Subscription("landlordId") WHERE status = 'ACTIVE'`  
   → Mỗi chủ trọ chỉ có **1 gói dịch vụ đang active**.

### 4.4 CHECK (19) — chặn giá trị sai miền

| Tên | Bảng | Điều kiện |
|-----|------|-----------|
| `check_positive_amounts` | `Invoice` | `totalAmount >= 0 AND amountPaid >= 0` |
| `check_invoicedetail_type` | `InvoiceDetail` | `type IN ('SERVICE','ROOM','PENALTY')` |
| `check_invoice_payment_amount` | `InvoicePayment` | `amount > 0` |
| `check_invoice_payment_status` | `InvoicePayment` | `status IN ('COMPLETED','PENDING','FAILED')` |
| `check_valid_reading` | `MeterReading` | `newValue IS NULL OR newValue >= oldValue` |
| `check_notification_type` | `Notification` | `type IN ('SYSTEM','BILLING','TICKET','ANNOUNCEMENT','SUPPORT_REQUEST')` |
| `Review_rating_check` | `Review` | `rating >= 1 AND rating <= 5` |
| `Review_target_check` | `Review` | `roomId IS NOT NULL OR houseId IS NOT NULL` |
| `check_service_registration_quantity` | `ServiceRegistration` | `quantity > 0` |
| `check_service_registration_status` | `ServiceRegistration` | `status IN ('ACTIVE','CANCELLED')` |
| `check_subscription_status` | `Subscription` | `status IN ('ACTIVE','EXPIRED','CANCELLED')` |
| `check_payment_status` | `SubscriptionPayment` | `status IN ('COMPLETED','FAILED','PENDING')` |
| `check_cccd_format` | `User` | `cccd IS NULL OR cccd ~ '^[0-9]{12}$'` |
| `check_dob_valid` | `User` | `dob IS NULL OR (dob <= today AND dob <= today - 16 years)` |
| `check_gender` / `check_gender_valid` | `User` | `gender IN ('Nam','Nữ','Khác')` (hoặc NULL) |
| `check_phone_format` | `User` | `phone IS NULL OR phone ~ '^0[0-9]{9}$'` |
| `check_user_role` | `User` | `role IN ('SUPER_ADMIN','LANDLORD','TENANT')` |
| `check_user_status` | `User` | `status IN ('ACTIVE','PENDING','SUSPENDED','BANNED')` |

### 4.5 NOT NULL (164)

Bắt buộc cột không được để trống. Ví dụ quan trọng: `Contract.roomId`, `startDate`, `endDate`, `deposit`; `Invoice.totalAmount`, `contractId`; `MeterReading.oldValue`, `roomId`, `serviceId`; `User.email`, `password`, `name`, `role`, `status`.

### 4.6 Composite FK (khóa ngoại hợp hợp)

- `Room(houseId, landlordId) → House(id, landlord_id)`: phòng phải thuộc đúng dãy trọ của cùng chủ trọ.
- `Room(categoryId, landlordId) → RoomCategory(id, landlord_id)`: loại phòng phải thuộc cùng chủ trọ.

---

## 5. JSONB trong hệ thống

Chỉ có **2 cột jsonb** trong toàn DB:

| Bảng | Cột | Dùng làm gì | Ví dụ nội dung |
|------|-----|-------------|----------------|
| `House` | `rules` | Nội quy từng dãy trọ (bán cấu trúc, mỗi dãy khác nhau) | `{"no_pet": true, "pay_before": 5, "quiet_after": "22:00", "note": "..."}` |
| `Room` | `description` | Mô tả phòng (giới thiệu, tiện ích, tầng, cửa sổ…) | `{"intro": "...", "features": "Cửa sổ thoáng, ban công", "floor": 2, "window": true}` |

**Cách dùng thực tế:** Backend đọc/ghi nguyên khối JSONB qua ORM, **không truy vấn sâu bên trong JSONB**, chưa dùng index GIN.  
Số bản ghi có dữ liệu: `House.rules` có 177/189, `Room.description` có 1408/1410.

**Tại sao dùng JSONB thay vì tách bảng phụ:** Nội quy và mô tả phòng không tham gia JOIN hay tính toán tài chính, mỗi dãy/phòng có thuộc tính khác nhau → để JSONB gọn hơn, sau này thêm thuộc tính không phải sửa schema nhiều.

**Lưu ý khi bảo vệ:** JSONB là **lý do phụ**, không phải lý do chọn PostgreSQL chính. Lý do chính vẫn là quan hệ chặt + ACID + FK/UNIQUE/CHECK.

---

## 6. Phần service đang giữ (không phải ràng buộc DB)

Phần dưới đây **chỉ để tham khảo khi thầy hỏi "luật này DB khóa hay code kiểm tra?"**. Đây **không phải** ràng buộc DB, đừng nói là DB constraint.

| Luật nghiệp vụ | DB có khóa cứng? | Nơi kiểm tra thực tế |
|----------------|------------------|----------------------|
| 1 khách thuê chỉ 1 phòng active | **Chưa** | `Contract_service.create_contract`, `Booking_service.instant_book_room` |
| 1 phòng chỉ 1 hợp đồng active | **Có** | `Contract_one_active_per_room` (partial unique index) |
| Mỗi hóa đơn chỉ thu 1 lần / UNPAID→PAID 1 lần | **Chưa** (chỉ CHECK `amount > 0`) | `Invoice_service.collect_invoice_payment`, `pay_current_invoice` |
| Chỉ chủ trọ/admin xác nhận thu tiền | **Chưa** (phân quyền backend) | `collect_invoice_payment` kiểm tra `house.landlord_id == actor_id` |
| Phòng phải `EMPTY` mới lập hợp đồng | **Chưa** | `Contract_service` kiểm tra `room.status != EMPTY` |
| Gói còn hạn mới lập hợp đồng; hết gói đóng băng phòng | **Chưa** | `Landlord_freeze_service.has_active_subscription`, `is_frozen_status` |
| `Ticket.status` chỉ nhận OPEN/IN_PROGRESS/RESOLVED/CLOSED | **Có** (cột kiểu enum `TicketStatus`) |DB enum đã khóa, code cũng theo |
| Tạo ticket mới không sinh thông báo; phản hồi/đổi trạng thái mới sinh | **Chưa** | Logic service `Ticket_service`, `TicketReply_service` |
| Đặt phòng tức thì không qua chủ trọ duyệt, mặc định 180 ngày, cọc = giá phòng | **Chưa** | `Booking_service.instant_book_room` |

**Cách nói với thầy:** *"Các luật phức tạp như mỗi khách một phòng active, thu tiền một lần, chỉ chủ trọ được xác nhận thu, phòng phải trống mới lập hợp đồng — hệ thống kiểm tra ở tầng service. DB chỉ khóa cứng những cái đơn giản, rõ ràng, ảnh hưởng trực tiếp đến toàn vẹn dữ liệu như khóa chính, khóa ngoại, unique, check."*

---

## 7. Câu SQL mẫu cho buổi bảo vệ

Tất cả tên cột camelCase đều được **ghi hoa `"..."`**. Thay `:landlord_id` bằng UUID thật khi chạy.

### SQL 1. Phòng trống theo dãy trọ của chủ trọ

```sql
SELECT h.name AS nha_tro, r.name AS phong, r.price, r.deposit, r.status
FROM "Room" r
JOIN "House" h ON h.id = r."houseId"
WHERE r.status = 'EMPTY'
  AND r."landlordId" = :landlord_id
ORDER BY h.name, r.name;
```

### SQL 2. Hợp đồng đang active (phòng + khách thuê chính)

```sql
SELECT h.name AS nha_tro, r.name AS phong, u.name AS khach_thue, u.phone,
       c."startDate", c."endDate", c.deposit
FROM "Contract" c
JOIN "Room" r ON r.id = c."roomId"
JOIN "House" h ON h.id = r."houseId"
JOIN "ContractTenant" ct ON ct."contractId" = c.id AND ct."isMainTenant" = true
JOIN "User" u ON u.id = ct."tenantId"
WHERE c."isActive" = true
  AND h.landlord_id = :landlord_id
ORDER BY h.name, r.name;
```

### SQL 3. Hóa đơn chưa thu tháng 12/2026 (công nợ)

```sql
SELECT h.name AS nha_tro, r.name AS phong, u.name AS khach_thue, i."billingMonth",
       i."totalAmount", i."amountPaid",
       (i."totalAmount" - i."amountPaid") AS con_no, i.status
FROM "Invoice" i
JOIN "Contract" c ON c.id = i."contractId"
JOIN "Room" r ON r.id = c."roomId"
JOIN "House" h ON h.id = r."houseId"
JOIN "ContractTenant" ct ON ct."contractId" = c.id AND ct."isMainTenant" = true
JOIN "User" u ON u.id = ct."tenantId"
WHERE i.status = 'UNPAID'
  AND i."billingMonth" = '2026-12'
  AND h.landlord_id = :landlord_id
ORDER BY con_no DESC;
```

### SQL 4. Tiền thực thu theo tháng (từ InvoicePayment COMPLETED, không lấy totalAmount)

```sql
SELECT i."billingMonth", COUNT(*) AS so_lan_thu, SUM(p.amount) AS thuc_thu
FROM "InvoicePayment" p
JOIN "Invoice" i ON i.id = p."invoiceId"
JOIN "Contract" c ON c.id = i."contractId"
JOIN "Room" r ON r.id = c."roomId"
WHERE p.status = 'COMPLETED'
  AND r."landlordId" = :landlord_id
GROUP BY i."billingMonth"
ORDER BY i."billingMonth" DESC;
```

### SQL 5. Công nợ theo từng dãy trọ (LEFT JOIN để xem cả dãy trọ không có nợ)

```sql
SELECT h.name AS nha_tro,
       COUNT(i.id) AS so_hoa_don,
       COALESCE(SUM(i."totalAmount" - i."amountPaid"), 0) AS tong_con_no
FROM "House" h
LEFT JOIN "Room" r ON r."houseId" = h.id
LEFT JOIN "Contract" c ON c."roomId" = r.id
LEFT JOIN "Invoice" i ON i."contractId" = c.id AND i.status = 'UNPAID'
WHERE h.landlord_id = :landlord_id
GROUP BY h.id, h.name
ORDER BY tong_con_no DESC;
```

### SQL 6. Phòng đang có hợp đồng active nhưng CHƯA có hóa đơn tháng 12/2026

```sql
SELECT h.name AS nha_tro, r.name AS phong, u.name AS khach_thue
FROM "Contract" c
JOIN "Room" r ON r.id = c."roomId"
JOIN "House" h ON h.id = r."houseId"
JOIN "ContractTenant" ct ON ct."contractId" = c.id AND ct."isMainTenant" = true
JOIN "User" u ON u.id = ct."tenantId"
LEFT JOIN "Invoice" i ON i."contractId" = c.id AND i."billingMonth" = '2026-12'
WHERE c."isActive" = true
  AND h.landlord_id = :landlord_id
  AND i.id IS NULL
ORDER BY h.name, r.name;
```

### SQL 7. Dòng tiền ròng theo tháng (thu thực tế − chi phí nhập tay − phí gói)

```sql
WITH thu AS (
  SELECT to_char(p."paymentDate", 'YYYY-MM') AS thang, SUM(p.amount) AS tien_vao
  FROM "InvoicePayment" p
  JOIN "Invoice" i ON i.id = p."invoiceId"
  JOIN "Contract" c ON c.id = i."contractId"
  JOIN "Room" r ON r.id = c."roomId"
  WHERE p.status = 'COMPLETED' AND r."landlordId" = :landlord_id
  GROUP BY 1
), chi AS (
  SELECT to_char(e."expenseDate", 'YYYY-MM') AS thang, SUM(e.amount) AS tien_ra
  FROM "Expense" e
  WHERE e."landlordId" = :landlord_id
  GROUP BY 1
), phi AS (
  SELECT to_char(sp."paymentDate", 'YYYY-MM') AS thang, SUM(sp.amount) AS phi_goi
  FROM "SubscriptionPayment" sp
  JOIN "Subscription" s ON s.id = sp."subscriptionId"
  WHERE sp.status = 'COMPLETED' AND s."landlordId" = :landlord_id
  GROUP BY 1
)
SELECT COALESCE(thu.thang, chi.thang, phi.thang) AS thang,
       COALESCE(thu.tien_vao, 0) AS tien_vao,
       COALESCE(chi.tien_ra, 0) AS tien_ra,
       COALESCE(phi.phi_goi, 0) AS phi_goi,
       COALESCE(thu.tien_vao, 0) - COALESCE(chi.tien_ra, 0) - COALESCE(phi.phi_goi, 0) AS dong_tien_rong
FROM thu FULL JOIN chi ON chi.thang = thu.thang
       FULL JOIN phi ON phi.thang = COALESCE(thu.thang, chi.thang)
ORDER BY 1 DESC;
```

### SQL 8. Vé sự theo trạng thái của một chủ trọ

```sql
SELECT h.name AS nha_tro, t.status, COUNT(*) AS so_ve
FROM "Ticket" t
JOIN "Room" r ON r.id = t."roomId"
JOIN "House" h ON h.id = r."houseId"
WHERE h.landlord_id = :landlord_id
GROUP BY h.id, h.name, t.status
ORDER BY h.name, t.status;
```

### SQL 9. Chỉ số điện/nước tháng 12/2026 của các phòng

```sql
SELECT h.name AS nha_tro, r.name AS phong, s.name AS dich_vu, s.unit,
       m."billingMonth", m."oldValue", m."newValue",
       (m."newValue" - m."oldValue") AS tieu_thu
FROM "MeterReading" m
JOIN "Room" r ON r.id = m."roomId"
JOIN "House" h ON h.id = r."houseId"
JOIN "Service" s ON s.id = m."serviceId"
WHERE h.landlord_id = :landlord_id
  AND m."billingMonth" = '2026-12'
ORDER BY h.name, r.name, s.name;
```

### SQL 10. Điểm đánh giá trung bình theo dãy trọ

```sql
SELECT h.name AS nha_tro,
       ROUND(AVG(rv.rating)::numeric, 2) AS diem_trung_binh,
       COUNT(*) AS so_danh_gia
FROM "Review" rv
JOIN "Room" r ON r.id = rv."roomId"
JOIN "House" h ON h.id = r."houseId"
WHERE h.landlord_id = :landlord_id
GROUP BY h.id, h.name
ORDER BY diem_trung_binh DESC;
```

### SQL 11 (thêm). Kiểm tra đối chiếu amountPaid trên Invoice vs tổng InvoicePayment

```sql
SELECT i.id, i."billingMonth", i."totalAmount", i."amountPaid",
       COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'COMPLETED'), 0) AS tong_thanh_toan
FROM "Invoice" i
LEFT JOIN "InvoicePayment" p ON p."invoiceId" = i.id
WHERE i."contractId" IN (
  SELECT c.id FROM "Contract" c JOIN "Room" r ON r.id = c."roomId"
  WHERE r."landlordId" = :landlord_id
)
GROUP BY i.id
HAVING i."amountPaid" <> COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'COMPLETED'), 0)
ORDER BY i."billingMonth" DESC;
```
*(Kết quả để trống là tốt: nghĩa là số tiền đã ghi trên hóa đơn khớp với tổng các bản ghi thanh toán.)*

---

## 8. Câu hỏi thầy hay hỏi + câu trả lời ngắn

**C1. Vì sao chọn PostgreSQL, không dùng SQLite/MySQL/MongoDB?**

> Dữ liệu của hệ thống có quan hệ chặt giữa 28 bảng (chủ trọ → dãy trọ → phòng → hợp đồng → hóa đơn → thanh toán), cần transaction ACID, khóa ngoại và ràng buộc UNIQUE/CHECK để dữ liệu tài chính không bị sai. PostgreSQL đáp ứng đủ. SQLite gọn nhưng yếu đồng thời và transaction nhiều người ghi; MySQL cũng được nhưng PostgreSQL mạnh hơn về CHECK, UUID/JSONB và truy vấn tổng hợp; MongoDB không hợp vì dữ liệu không phải tài liệu rời rạc, mà là quan hệ nhiều bảng cần JOIN.

**C2. JSONB dùng ở đâu? Tại sao không tách bảng?**

> Dùng ở `House.rules` (nội quy dãy trọ) và `Room.description` (mô tả phòng). Đây là dữ liệu bán cấu trúc, mỗi dãy/phòng khác nhau, không JOIN hay tính tiền nên để JSONB gọn, thêm thuộc tính không phải sửa schema. Đọc/ghi nguyên khối qua ORM, chưa truy vấn sâu.

**C3. Mỗi phòng chỉ 1 hợp đồng active — DB khóa chưa?**

> Có. Có `Contract_one_active_per_room` (partial unique index `WHERE isActive = true`). DB tự chặn, không cần service kiểm tra nữa về mặt này.

**C4. Mỗi khách thuê chỉ 1 phòng active — DB khóa chưa?**

> Chưa. DB không có ràng buộc chéo bảng này. Là service `Contract_service` kiểm tra khi tạo hợp đồng / đặt phòng tức thì.

**C5. Mỗi hóa đơn chỉ thu 1 lần — DB chặn chưa?**

> Chưa khóa cứng ở DB. DB chỉ CHECK `amount > 0` và status. Việc "UNPAID → PAID một lần, chỉ chủ trọ/admin xác nhận" được kiểm tra ở service (`collect_invoice_payment`, `pay_current_invoice`).

**C6. Xóa phòng thì dữ liệu con ra sao?**

> Tùy bảng: `MeterReview`, `InvoiceDetail`, `InvoicePayment`, `ContractTenant`, `RoomImage`, `RoomAmenity` đều xóa theo (CASCADE). `Expense` và `Ticket` chỉ đặt `roomId = NULL` (SET NULL) để giữ lịch sử chi phí/sự cố.

**C7. Tại sao dùng UUID thay vì ID số nguyên tự tăng?**

> Tránh trùng ID khi nhiều chủ trọ dùng cùng hệ thống, dễ合 nhất dữ liệu sau này, và không đoán được ID bản ghi từ bên ngoài (bảo mật nhẹ).

**C8. CHECK quan trọng nhất trong DB là cái nào?**

> `check_valid_reading` (`newValue >= oldValue`) trên `MeterReading` — chặn chỉ số mới nhỏ hơn cũ; `check_invoice_payment_amount` (`amount > 0`) — chặn thanh toán số âm; `Review_rating_check` (1–5); `check_phone_format` và `check_cccd_format` — chặn định dạng số điện thoại/CCCD sai.

**C9. `Invoice.totalAmount` có bằng số tiền thực thu không?**

> Không. `totalAmount` là **phải thu**. Số tiền thực thu lấy từ `InvoicePayment` có `status = 'COMPLETED'`. Công nợ = `totalAmount − amountPaid`.

**C10. Xử lý sự cố có tự sinh chi phí sửa chữa không?**

> Không. Tạo ticket và đổi trạng thái ticket không tự sinh `Expense`. Nếu muốn tính vào lời/lỗ, chủ trọ phải nhập chi phí thủ công ở trang `/cashflow` → Thêm chi phí.

---

## 9. Lưu ý viết SQL tay trên DB này

1. **Tên cột camelCase phải hoa `"..."`**, ví dụ `"roomId"`, `"landlordId"`, `"billingMonth"`, `"createdAt"`, `"totalAmount"`, `"amountPaid"`, `"paymentDate"`, `"isActive"`, `"isMainTenant"`.
2. **Tên bảng viết hoa chữ cái đầu** `"Room"`, `"House"`, `"Contract"`, `"User"`… (quy ước của DB này).
3. Enum trong DB: `InvoiceStatus` (`UNPAID`, `PAID`), `RoomStatus` (`EMPTY`, `RENTED`, `MAINTENANCE`, `FROZEN`, `EMPTY_FROZEN`, `RENTED_FROZEN`, `MAINTENANCE_FROZEN`), `TicketStatus` (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`). Khi so sánh viết chuỗi `'UNPAID'` gibi thường.
4. UUID là chuỗi, có thể gán trực tiếp hoặc dùng tham số `:landlord_id`.
5. `amountPaid` mặc định `0`; `status` hóa đơn mặc định `UNPAID`; `status` thanh toán mặc định `COMPLETED`.

---

**Kết luận:** File này chỉ giải thích DB thực tế hiện có (28 bảng, 265 ràng buộc, 3 partial unique index, JSONB ở 2 cột). Các luật nghiệp vụ phức tạp hơn do service giữ, **không gọi là ràng buộc DB**. Tài liệu này dùng cho buổi bảo vệ, **không sửa file cũ, không đụng code/DB**.
