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

### [ ] 4. Thanh toán — ~1 buổi

Chọn cách **xác nhận thủ công** (không làm webhook ngân hàng).

Luồng:

```text
Tenant mở hoá đơn -> bấm "Thanh toán" -> hiện QR
  -> chuyển khoản xong, bấm "Tôi đã chuyển khoản" + up ảnh bill
  -> DB: InvoicePayment(status='PENDING', proofUrl=...)
  -> Landlord thấy badge "Chờ xác nhận", xem ảnh bill
  -> Landlord bấm "Đã nhận tiền"
  -> DB: InvoicePayment.status='COMPLETED'
        Invoice.amountPaid += số tiền
        Invoice.status = PAID (hoặc PARTIAL nếu trả thiếu)
        gửi Notification cho tenant
```

3 mảnh cần làm:

1. **BE** 3 endpoint:
   - `POST /invoice/{id}/payments` (TENANT) — báo đã chuyển khoản, body
     `{ amount, proofUrl, note }` -> tạo `InvoicePayment` status PENDING.
   - `PATCH /invoice/{id}/payments/{paymentId}/confirm` (LANDLORD) — set
     COMPLETED, cộng `amountPaid`, tính lại `status`, notify tenant.
   - `GET /invoice/my` (TENANT) — hoá đơn của tenant đang đăng nhập.
2. **FE tenant**: trang `/report/invoices` — danh sách hoá đơn, chi tiết,
   nút QR (dùng lại `InvoiceQrModal.jsx`), nút "Tôi đã chuyển khoản".
3. **FE landlord**: nút "Xác nhận đã thu tiền" trong
   `InvoiceDetailModal.jsx` đang chỉ `setState` -> gọi API thật.

Logic tính status: `amountPaid == 0` -> UNPAID, `< totalAmount` -> PARTIAL,
`>= totalAmount` -> PAID.

`Dashboard_service` đọc `Invoice.amountPaid` / `Invoice.status` nên dashboard
tự cập nhật, **không cần sửa dashboard**.

---

## P1 — Làm nếu còn thời gian

### [ ] 5. Trang hoá đơn cho tenant — ~2-3 giờ

Hiện tenant không có trang/route nào xem hoá đơn.

- BE: `GET /invoice/my` (theo `ContractTenant.tenantId`), hoặc thêm nhánh
  role TENANT vào `get_invoice_list`.
- FE: trang `/report/invoices`, dùng lại `InvoiceQrModal` có sẵn.

### [ ] 6. Sửa / xoá phòng — ~1 giờ

- BE `BE/backend/src/router/Room_router.py`: thêm `PUT /api/rooms/{id}`,
  `DELETE /api/rooms/{id}` (kiểm tra phòng thuộc landlord đang đăng nhập).
- FE `Room-manage.jsx`: hiện chỉ có tạo, thêm nút sửa/xoá.

### [ ] 7. Upload ảnh bill / file hợp đồng — ~1-2 giờ

Cột đã có (`Invoice.paymentProof`, `InvoicePayment.proofUrl`) nhưng chưa có
endpoint upload.

- `POST /upload` -> lưu vào `BE/backend/static/`, trả URL.
- `app.mount("/static", StaticFiles(directory="static"), name="static")`.
- Làm cùng #4 thì tiện.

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
