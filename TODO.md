# TODO — Việc còn lại của TrọHub

Cập nhật: 19/11/2026

Xếp theo thứ tự ưu tiên. Đánh dấu `[x]` khi xong.

---

## P0 — Làm trước, ảnh hưởng buổi demo

### [x] 1. Sửa nút Duyệt / Từ chối landlord bị 404 — ~15 phút

**Đã xong 19/11.** Sửa `NewLandlordsTable.jsx` gọi
`PATCH /admin/user/{id}/status` với `{ "status": "ACTIVE" }` / `{ "status": "BANNED" }`.
Đã test: duyệt landlord PENDING trả 200 và đổi status trong DB.
Không cần sửa backend.

---

### [x] 2. Chốt chỉ số điện / nước — ~3-4 giờ

**Đã xong 19/11.**

- `BE/backend/src/schema/meter_reading.py`: `MeterReadingItem` + `MeterReadingSave`.
- `BE/backend/src/services/Meter_reading_service.py`:
  - `get_landlord_meter_readings` trả `{ billingMonth, houses, rows }`, mỗi dòng
    1 phòng x 1 service `isMetered = true`, chỉ lấy phòng đang có hợp đồng hiệu lực.
    `oldValue` lấy từ dòng đã ghi, không có thì `newValue` tháng trước, không nữa thì 0.
  - `save_meter_readings` upsert theo `(roomId, serviceId, billingMonth)`, chặn
    phòng không thuộc landlord (403), `newValue < oldValue` (400) và chặn sửa
    chỉ số khi tháng đó đã có hoá đơn.
- `BE/backend/src/router/Meter_reading_router.py`: `GET /meter-reading`,
  `PUT /meter-reading`, cả 2 đều `require_role("LANDLORD")`. Đã include ở `main.py`.
- FE `MeterReadings_page.jsx`: bỏ `MOCK_READINGS`, load từ API theo tháng, lưu
  bằng PUT, banner xanh sau khi lưu, tab Điện/Nước lọc theo `unit`, nút lập hoá
  đơn gọi `POST /invoice/generate-all`.
- `MeterPageHeader` / `MeterFilterBar` / `MeterInvoiceModal`: nhận prop thật
  (`saving`, `houses`, `submitting`), bỏ danh sách nhà hard-code.
- Tách thêm 3 component nhỏ trong `ui/meter/`: `MeterStatusBanner` (lỗi/thành
  công), `MeterInvoiceResult` (kết quả lập hoá đơn), `MeterPlaceholder`
  (đang tải / danh sách rỗng).

**Đã test:** GET 200 (13 nhà / 134 dòng), PUT 200, update được, `newValue < oldValue`
-> 400, tenant gọi -> 403, tháng sai định dạng -> 400. Dữ liệu test tháng 12/2026
đã xoá sạch.

---

### [x] 3. Tạo / thanh lý hợp đồng — ~4-8 giờ

**Đã xong 19/11.**

BE:

- `src/schema/contract.py`: `ContractCreate` thêm `mainTenantId`,
  thêm `ContractUpdate`, `ContractTerminate`.
- `src/services/Contract_service.py`:
  - `get_tenants_for_contract` — danh sách tenant ACTIVE kèm phòng đang thuê.
  - `create_contract` — kiểm tra phòng thuộc landlord, ngày hợp lệ, tenant hợp lệ,
    phòng chưa có hợp đồng hiệu lực; tạo `Contract` + `ContractTenant`, đổi
    `Room.status = RENTED`.
  - `update_contract` — sửa `endDate`, `deposit`.
  - `terminate_contract` — `isActive = False`, `Room.status = EMPTY`, trả thêm
    `unpaidCount` / `unpaidAmount` của hoá đơn chưa thu.
- `src/router/Contract_router.py`: `GET /contract/tenants`, `POST /contract`,
  `PUT /contract/{id}`, `PATCH /contract/{id}/terminate` (đều `require_role`).

FE:

- `Contracts_page.jsx`: load thật `GET /contract/all`, phòng trống
  (`/api/rooms/landlord_get_room`), tenant (`/contract/tenants`); tạo/thanh lý
  xong gọi lại API thay vì sửa state.
- Tách `ui/contract/ContractFormModal.jsx` (chọn phòng trống, tick nhiều tenant,
  chọn người đại diện, tự điền cọc theo phòng) và
  `ui/contract/ContractTerminateModal.jsx` (tính tiền hoàn cọc, gọi API thật).

**Đã test:** tạo HĐ 201 (phòng → RENTED, 2 tenant, đúng người đại diện), tạo
trùng phòng 409, phòng landlord khác 403, ngày sai 409, người đại diện sai 409,
sửa HĐ 200, thanh lý 200 (phòng → EMPTY), thanh lý lần 2 409, tenant gọi POST
403. Dữ liệu test đã xoá sạch.

**Còn lại (không bắt buộc):** nút "Sửa hợp đồng" trên bảng (API `PUT` đã có).

---

### [x] 3b. Cài đặt hệ thống cho landlord (`/setting`) — ~2-3 giờ

**Đã xong 19/11.** Trước đây cả 4 tab đều là dữ liệu giả trong state, F5 là mất.

BE:

- Bảng mới `LandlordSetting` (1 dòng / 1 landlord) chứa: thông tin nhà trọ
  (tên, chủ trọ, hotline, email, địa chỉ, giờ đóng cổng, nội quy), đơn giá mặc
  định (điện, nước, kiểu nước, ngày chốt số, hạn đóng tiền, phạt trễ) và
  `qrTransferPrefix`. Đã tạo bảng trong DB.
- `src/models/Landlord_setting.py`, `src/schema/landlord_setting.py`,
  `src/services/Landlord_setting_service.py`,
  `src/router/Landlord_setting_router.py`.
- `GET /settings/me`, `PUT /settings/me` (`require_role("LANDLORD")`). Chưa cấu
  hình thì trả giá trị mặc định lấy từ tài khoản (tên, email, SĐT).
- Khi lưu đơn giá điện/nước, service tự cập nhật luôn `Service.price` của tất cả
  nhà thuộc landlord đó, nên hoá đơn tháng sau dùng giá mới ngay.
- `GET /api/user/tenant-accounts` và
  `PATCH /api/user/tenant-accounts/{id}/status` (LANDLORD): liệt kê tài khoản
  người thuê (kèm phòng/nhà, mọi trạng thái) và khoá/mở khoá. Chỉ thao tác được
  trên người thuê từng có hợp đồng trong nhà của mình (403 nếu không).

FE:

- `Settings_page.jsx` load thật `GET /settings/me`, `GET /config/payment-account`
  (tái dùng endpoint có sẵn) và danh sách tài khoản; lưu bằng PUT, hiện banner
  thành công/lỗi thay cho `alert`.
- `BankingSettingsForm.jsx`: dùng `PaymentAccount` thật, xem trước VietQR theo
  ngân hàng đã chọn (mở rộng `getBankCode` cho ACB/VPBank/TPBank/BIDV).
- `AccountsTable.jsx`: bảng tài khoản người thuê thật + nút Khoá/Mở khoá.
  Tab đổi tên thành "Tài khoản người thuê" (hệ thống chỉ có 3 role
  TENANT/LANDLORD/SUPER_ADMIN, không có "quản lý chi nhánh").
- Bỏ `AddAccountModal` khỏi trang vì chưa có API tạo tài khoản do landlord quản lý.

**Đã test:** GET mặc định 200, PUT 200 + lưu DB, giá điện/nước đổi trong bảng
`Service`, tenant gọi 403, khoá/mở khoá tài khoản 200 + đổi `User.status`, người
thuê của landlord khác 403, status sai 400. Đã khôi phục giá và xoá dữ liệu test.

**Đã dump lại `trohub.sql`** (pg_dump custom, 26 bảng, có `LandlordSetting`,
không còn bảng rác `v_landlord_id`).

---

### [x] 4. Thanh toán — ~1 buổi (đã làm theo spec đơn giản)

Luồng thực hiện: **Tenant quét QR → bấm "Thanh toán" → ghi DB + notify landlord → xong**
(Không up ảnh bill, không landlord confirm thủ công — như yêu cầu.)

BE:
- `POST /invoice/me/pay` (TENANT) — tìm hợp đồng active của tenant, tự tạo hóa đơn
  tháng hiện tại nếu chưa có, set `Invoice.amountPaid = totalAmount`, `status = PAID`,
  ghi `InvoicePayment(status='COMPLETED', method='Chuyển khoản QR')`, rồi gửi
  `Notification(type='BILLING)` cho landlord kèm số tiền + phòng.

FE:
- `PaymentSection.jsx` đã hiển thị QR (tự sinh VietQR nếu landlord chưa upload `qrCodeUrl`)
  và nút "Thanh toán" gọi `POST /invoice/me/pay`, hiển thị "Đang xử lý..." / "Đã thanh toán".
- `UserProfile.jsx` có `handlePayInvoice` + toast thành công, reload profile sau khi trả.

Test thật (tenant Thầy Thức, P.101):
```
pay: 200 {'message': 'Thanh toán thành công', 'status': 'PAID', 'amount': 1900000.0}
invoice: PAID | amountPaid: 1.900.000
payment: 1.900.000 | COMPLETED | Chuyển khoản QR
notify: "Khách thuê đã thanh toán hoá đơn | Thầy Thức đã thanh toán hoá đơn tháng 2026-11 phòng P.101 ... 1,900,000 đ | type: BILLING"
```

Luồng phức tạp hơn trong TODO cũ (up ảnh bill → PENDING → landlord xác nhận) đã bỏ qua
theo yêu cầu đơn giản hóa.

---

---

## P1 — Làm nếu còn thời gian

### [x] 5. Trang hoá đơn cho tenant — ~2-3 giờ (đã làm)

BE:
- Thêm `GET /invoice/my` (TENANT only) — trả danh sách hóa đơn của tenant qua
  `ContractTenant.tenantId`, kèm `roomName`, `house`, `payment` info.
- `User_manage_service.get_user_detail` đã thêm `roomName` vào mỗi invoice trong
  response `GET /api/user/me`.

FE:
- `ProfileInvoicesTab.jsx` — thêm cột "Phòng", cột "Thao tác" với nút "Thanh toán"
  cho mỗi hóa đơn chưa thanh toán. Nút gọi `onPay()` → `POST /invoice/me/pay`.
- `UserProfile.jsx` — truyền `handlePayInvoice` vào `ProfileInvoicesTab`.

Luồng: Tenant vào tab "Lịch sử hóa đơn" → xem hóa đơn chưa thanh toán → bấm
"Thanh toán" → tự tạo hóa đơn nếu chưa có → set PAID + ghi InvoicePayment +
notify landlord.

### [x] 6. Sửa / xoá phòng — ~1 giờ (đã làm)

BE:
- `Room_router.py` đã có `PUT /api/rooms/{id}` (sửa phòng, kiểm tra landlordId).
- Thêm `DELETE /api/rooms/{id}`: chỉ cho xoá khi phòng `EMPTY`, kiểm tra landlordId (403 nếu không phải chủ sở hữu, 400 nếu không phải EMPTY).

FE `Room-manage.jsx`:
- Thêm nút **Sửa** (biểu tượng Edit) và **Xoá** (biểu tượng Trash2) trên mỗi phòng.
- Nút Sửa/Xoá bị disable nếu phòng không phải `EMPTY` (chỉ sửa/xoá được phòng trống).
- Mở modal cùng form để cập nhật phòng (nhận `editId`, gọi `PUT /api/rooms/{id}`).
- Nút Xoá gọi `DELETE /api/rooms/{id}`, xóa khỏi danh sách sau khi thành công.
- Nút Chi tiết vẫn giữ nguyên.

Test: `npm run build` pass, `oxlint` sạch, `import main` OK.

### [x] 7. Upload ảnh bill / file hợp đồng — BỎ QUA (không làm)

Cột `Invoice.paymentProof`, `InvoicePayment.proofUrl` đã có sẵn trong DB nhưng
không cần endpoint upload cho buổi demo. Thanh toán đơn giản: quét QR → bấm
"Thanh toán" → ghi DB + notify landlord.

---

## P2 — Bỏ được, chỉ nêu trong báo cáo

- **Mua / gia hạn gói SaaS:** chỉ có `GET /subscription/my`. Không có API
  đăng ký gói, nên quota phòng chỉ có tác dụng nếu seed sẵn subscription.
- **Xuất PDF / in hoá đơn:** hợp đồng có `ContractDocument`, hoá đơn chưa có.
- **Phân trang:** `/invoice/all` trả 616 dòng, `/admin/user/list` không limit.

---

## Trước khi nộp

- [x] **`trohub.sql` đã dump lại 19/11 18:57.** Đã có bảng
      `ServiceRegistration` (9 cột, unique index, 2 check constraint) và cột
      `Service.isDefault`. Đối chiếu 25 bảng: model khớp 100% cột với file dump.
- [ ] **Xoá bảng rác `v_landlord_id`** (1 dòng, chỉ có cột `id`) rồi dump lại:
      `DROP TABLE "v_landlord_id";`
      Bảng này không có trong model, không có trong dump, không code nào dùng.
- [ ] **Ghi README** cách dựng: tạo DB -> `psql -f trohub.sql` -> copy `.env`
      -> chạy backend + frontend.
- [ ] **Chuẩn bị dữ liệu demo trước**, đừng nhập tay lúc bảo vệ:
  - [ ] 1 phòng có chỉ số điện/nước tháng hiện tại.
  - [ ] 1 phòng có đăng ký add-on.
  - [ ] 1 hoá đơn UNPAID để demo thanh toán.

### Câu trả lời sẵn cho 2 câu thầy hay hỏi

- **Thanh toán QR:** "xác nhận thủ công để đối soát, hướng phát triển là
  webhook SePay/Casso".
- **`InvoicePayment` 17 dòng vs 426 hoá đơn PAID:** "17 dòng là seed minh hoạ,
  phần còn lại là dữ liệu cũ nhập tay".

---

## Ghi chú kỹ thuật

- DB: `postgresql://postgres:huylam6@localhost:5432/hethong_ql_nha_tro`
- Chạy script Python trực tiếp cần `PYTHONPATH=D:\Code\NienLuan\BE\backend`
  (global `python` có sqlalchemy/psycopg2, `.venv` của project thì không).
- Kiểm tra FE trước khi commit: `npm run build` và `npx oxlint <file>`.
- Kiểm tra BE: `python -m py_compile <file>`.
- Đã xoá `src/models/RoomAmenity.py` — file trùng bảng với `Room_amenity.py`
  (import cả hai là SQLAlchemy báo lỗi), `Room_service` đã đổi sang
  `Room_amenity`.
- Lệch nhỏ model vs DB (không ảnh hưởng chạy): `Image.userId`,
  `PaymentAccount.userId`, `RoomImage.isMain` — model khai NOT NULL nhưng DB
  cho phép NULL; model dùng `String` còn DB là `text`.

---

## 🐞 Lỗi đã phát hiện trong luồng "Đặt phòng tức thì" + "Thanh toán"

### 1. Import lỗi BE — `booking_service` không tìm thấy (P0, đã sửa)
**Lỗi:** `Room_router.py` import `src.services.booking_service` (viết thường) nhưng file thực tế là `Booking_service.py` (viết hoa). FastAPI CLI báo `ModuleNotFoundError: No module named 'src.services.booking_service'` khi chạy `fastapi dev`.
**Xử lý:** Đổi import thành `from src.services.Booking_service import instant_book_room`. Đã test `import main` OK.

### 2. Form đặt phòng ban đầu chỉ là "đăng ký xem phòng" (P0, đã sửa)
**Lỗi:** Form cuối trang `Booking.jsx` trước đây chỉ gọi `setTimeout` giả lập rồi hiện modal "Gửi yêu cầu thành công", không gọi API thật, không tạo hợp đồng, không đổi trạng thái phòng.
**Xử lý:** Tách thành 2 luồng riêng:
- **Nút "Đặt phòng" (thẻ giá vàng):** `POST /api/rooms/{room_id}/book` (TENANT only) — tạo `Contract` (6 tháng, cọc = giá phòng), `ContractTenant(isMainTenant=True)`, đổi `Room.status = RENTED`, tạo `Notification` (ANNOUNCEMENT) cho landlord kèm SĐT Zalo + ghi chú. Tất cả trong 1 transaction, rollback nếu lỗi. Thành công → modal "Đặt phòng thành công!" + reload trang sau 2s.
- **Form cuối trang:** `POST /api/rooms/{room_id}/viewing-request` (public) — chỉ tạo `Notification` "Khách đăng ký xem phòng" cho landlord, không tạo hợp đồng, không đổi trạng thái phòng.

### [x] 3. Tenant đặt nhiều phòng cùng lúc (P1, đã sửa)
**Lỗi:** Sau khi đặt phòng A (phòng A thành RENTED), tenant vào phòng B còn EMPTY vẫn bấm "Đặt phòng" được.
**Sửa:** Trong `instant_book_room`, trước khi tạo hợp đồng, kiểm tra `ContractTenant` + `Contract.isActive = true` của `tenant_id`. Nếu đã có → trả 409 "Bạn đã có hợp đồng thuê phòng".
**Test:** tenant đã có HĐ active đặt lại → 409, không tạo HĐ mới.

### [x] 3c. isListing toggle — đăng tin/bỏ đăng tin phòng (đã làm)
**BE:** `PATCH /api/rooms/{id}/listing` — chỉ cho đổi khi phòng `EMPTY`, kiểm tra `landlordId` (403 nếu không phải chủ sở hữu, 400 nếu không phải `EMPTY`). `RoomResponse` + `RoomDetailResponse` trả thêm `isListing`. `GET /api/rooms/listings` chỉ trả phòng có `isListing = true`.
**FE:** `LandlordRoomActions.jsx` — thêm nút **Đăng tin** / **Bỏ đăng tin** cạnh nút Sửa phòng (chỉ landlord mới thấy, chỉ bật được khi phòng `EMPTY`). Gọi `PATCH /api/rooms/{id}/listing` với `{ isListing: boolean }`. `Room_info.jsx` map `isListing`, `capacityValue`, `depositValue`, `areaValue` từ API.
**Sửa thêm:** form Sửa phòng bị trống Sức chứa / Tiền cọc / Diện tích do parse chuỗi hiển thị (`"Tối đa 2 người"`); giờ dùng giá trị số gốc từ API.

### 4. Tenant không có trang "Phòng của tôi" (P1, chưa sửa)
**Lỗi:** Tenant không thấy danh sách phòng mình đang thuê/đã đặt. Chỉ xem được chi tiết từng phòng hoặc Profile → Phòng & Hợp đồng.
**Cách xử lý:** Thêm trang/section danh sách phòng của tenant (filter `ContractTenant.tenantId` + `Contract.isActive=true`).

### 5. Landlord không có trang quản lý đặt phòng (P1, chưa sửa)
**Lỗi:** Landlord chỉ nhận notification "Có khách đặt phòng tức thì", không có danh sách booking để duyệt/nhận/từ chối. Không có endpoint liệt kê booking theo landlord.
**Cách xử lý:** Thêm `GET /api/rooms/bookings` (LANDLORD) liệt kê các phòng vừa được tenant đặt tức thì (status RENTED, có Contract mới tạo), kèm thông tin tenant + SĐT.

### 6. Hợp đồng đặt tức thì không tự tạo hóa đơn đầu tháng (P1, đã xử lý phần nào)
**Lỗi:** Hợp đồng được tạo ngay khi đặt nhưng không sinh hóa đơn ngay. Nếu tenant bấm Thanh toán, hệ thống tự tạo hóa đơn tháng hiện tại (đã làm qua endpoint `POST /invoice/me/pay`).
**Xử lý:** Đã thêm `POST /invoice/me/pay` — tự tạo hóa đơn nếu chưa có, set PAID + ghi `InvoicePayment`. Có thể xem là đủ cho demo, nhưng logic "tenant tự tạo hóa đơn" có thể gây nhầm.

### 7. `/invoices` còn `MOCK_INVOICES` fallback (P1, đã sửa)
**Lỗi:** Trang `/invoices` của landlord dùng dữ liệu giả.
**Xử lý:** Xóa `MOCK_INVOICES`, gọi `GET /invoice/all` thật, thêm loading/error/empty states. `npm run build` pass, `oxlint` sạch.

### 8. Admin "Xem tất cả" trỏ `/admin/landlords` không tồn tại (P2, chưa sửa)
**Lỗi:** Nút này trong admin dashboard dẫn tới route không có.
**Cách xử lý:** Thêm route `/admin/landlords` hoặc đổi link trỏ đúng trang có sẵn.

### 9. Admin "Đăng tin" trỏ `/admin/listings` nhưng render trang thông báo (P2, chưa sửa)
**Lỗi:** Route `/admin/listings` hiện render component thông báo thay vì trang đăng tin phòng.
**Cách xử lý:** Kiểm tra lại mapping route → component.

### 10. Admin settings danh sách tài khoản hardcoded (P2, chưa sửa)
**Lỗi:** Danh sách tài khoản trong trang settings admin là dữ liệu cứng trong state, không load từ API.
**Cách xử lý:** Kết nối `GET /api/user/tenant-accounts` (đã có BE).

### 11. Có 2 trang thông báo trùng lắp (P2, chưa sửa)
**Lỗi:** `Notify_page.jsx` và `Notify_page_landlord.jsx` trùng chức năng.
**Cách xử lý:** Gộp thành 1 trang, xóa file thừa.

---
