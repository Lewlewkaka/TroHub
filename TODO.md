# TODO — Việc còn lại của TrọHub

Cập nhật: 18/11/2026

Xếp theo thứ tự ưu tiên. Đánh dấu `[x]` khi xong.

---

## P0 — Làm trước, ảnh hưởng buổi demo

### [ ] 1. Sửa nút Duyệt / Từ chối landlord bị 404 — ~15 phút

**Vấn đề:** FE gọi sai URL.

```text
FE gọi:      PATCH /admin/users/{id}/approve     <- không tồn tại
             PATCH /admin/users/{id}/reject      <- không tồn tại
BE thật có:  PATCH /admin/user/{id}/status  body { "status": "ACTIVE" }
```

**Sửa:** `FE/my-react-app/src/components/Dashboard/NewLandlordsTable.jsx`

- dòng ~48: `http://localhost:8000/admin/users/${id}/approve`
  -> `http://localhost:8000/admin/user/${id}/status`
  + `headers: { "Content-Type": "application/json", Authorization: ... }`
  + `body: JSON.stringify({ status: "ACTIVE" })`
- dòng ~70: tương tự, `body: JSON.stringify({ status: "BANNED" })`

Không cần sửa backend. Test bằng tài khoản admin (đang có 5 landlord PENDING).

---

### [ ] 2. Chốt chỉ số điện / nước — ~3-4 giờ

**Vấn đề:** `FE/my-react-app/src/components/pages/MeterReadings_page.jsx` dùng
`MOCK_READINGS`, nút lưu chỉ `alert()`. Backend **không có router** cho
`MeterReading` (model có sẵn nhưng không dùng).

`Invoice_service._collect_invoice_lines` đọc `MeterReading` theo
`(roomId, billingMonth)` -> không có chỉ số là hoá đơn không có tiền điện/nước.

**Bảng có sẵn:** `MeterReading(id, billingMonth, oldValue, newValue, roomId, serviceId)`.
Không có cột giá, giá lấy từ `Service.price`.

**Việc cần làm:**

1. BE tạo `BE/backend/src/router/Meter_reading_router.py` + service, 2 endpoint:
   - `GET /meter-reading?billing_month=2026-11`
     -> mọi phòng của landlord, mỗi phòng các service `isMetered = true`,
     kèm `oldValue` (lấy `newValue` tháng trước, không có thì 0), `newValue`,
     `price`, `unit`.
   - `PUT /meter-reading` body `[{ roomId, serviceId, oldValue, newValue }]`
     -> upsert theo `(roomId, serviceId, billingMonth)`.
     `newValue < oldValue` thì trả lỗi 400.
2. BE `BE/backend/main.py`: thêm `include_router`.
3. FE `MeterReadings_page.jsx`: bỏ `MOCK_READINGS`, load từ API, nút "Lưu"
   gọi PUT, xong hiện thông báo xanh.

Xong thì luồng **chốt chỉ số -> Lập hoá đơn** chạy thật.

---

### [ ] 3. Tạo / thanh lý hợp đồng — ~4-8 giờ

**Vấn đề:** `Contracts_page.handleSaveContract` chỉ
`setContracts([newContract, ...])` vào state, refresh là mất.
BE chỉ có `GET /contract/all`.

**Thiếu 3 API:**

| API | Việc |
|---|---|
| `POST /contract` | tạo `Contract` + gán `ContractTenant`, đổi `Room.status = 'RENTED'` |
| `PUT /contract/{id}` | sửa ngày kết thúc / tiền cọc |
| `PATCH /contract/{id}/terminate` | `isActive = false`, `Room.status = 'EMPTY'` |

**Lưu ý khi làm POST:** form FE đang nhập tên + SĐT tenant dạng text.
Phải đổi thành **chọn tenant từ danh sách** — dùng API có sẵn
`GET /api/user/get4landlord/{landlordId}` (trả tenant ACTIVE).
Không có user id thì không ghi được `ContractTenant`.

Payload đề xuất:

```json
{
  "roomId": "...",
  "tenantIds": ["..."],
  "mainTenantId": "...",
  "startDate": "2026-11-18",
  "endDate": "2027-11-18",
  "deposit": 2000000
}
```

**Thứ tự:** BE (service + router) -> FE nối form -> test tạo hợp đồng mới rồi
lập hoá đơn cho nó.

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

- [ ] **Dump lại `trohub.sql`.** File hiện tại 14/11 thiếu bảng
      `ServiceRegistration` và cột `Service.isDefault`. Restore file cũ là
      backend crash.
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
