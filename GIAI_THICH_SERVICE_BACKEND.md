# TrọHub Backend — Giải thích toàn bộ tầng Service

> Tài liệu này giải thích **31 file trong `BE/backend/src/services/`** (6.338 dòng): mỗi file làm gì, ý tưởng nghiệp vụ phía sau, và từng đoạn code "có nghĩa là gì".
>
> Đọc theo thứ tự: **mục 1 → 2 → 3** (nền), rồi nhảy tới nhóm bạn cần. Mục 11 là danh sách điểm yếu trong code — biết trước để không bị hỏi khó.

---

## Mục lục

1. [Một request đi qua đâu (nền tảng)](#1-một-request-đi-qua-đâu)
2. [Ba luật ngầm — hiểu cái này là hiểu 80% code](#2-ba-luật-ngầm)
3. [Bản đồ 31 file Service](#3-bản-đồ-31-file-service)
4. [Nhóm TIỀN: hoá đơn, chỉ số, dòng tiền](#4-nhóm-tiền)
5. [Nhóm TÀI SẢN: nhà, phòng, hợp đồng, dịch vụ](#5-nhóm-tài-sản)
6. [Nhóm GÓI DỊCH VỤ & ĐÓNG BĂNG](#6-nhóm-gói-dịch-vụ--đóng-băng)
7. [Nhóm SỰ CỐ & THÔNG BÁO](#7-nhóm-sự-cố--thông-báo)
8. [Nhóm NGƯỜI DÙNG](#8-nhóm-người-dùng)
9. [Nhóm CÔNG KHAI: đặt phòng, đánh giá](#9-nhóm-công-khai)
10. [Nhóm CẤU HÌNH & CRUD mỏng](#10-nhóm-cấu-hình--crud-mỏng)
11. [Điểm chưa đẹp trong code (nói được khi bị hỏi)](#11-điểm-chưa-đẹp-trong-code)
12. [Từ điển SQLAlchemy dùng trong project](#12-từ-điển-sqlalchemy)
13. [Checklist tự đọc một service mới](#13-checklist-tự-đọc-một-service-mới)

---

## 1. Một request đi qua đâu

```
Swagger / React
   │  HTTP + JSON
   ▼
CORSMiddleware                     main.py:71
   ▼
Router  (src/router/*_router.py)   khai báo path, Pydantic input, Depends
   │   ├── get_session()           src/config/database.py:29  → mở DB Session
   │   ├── get_current_user()      src/router/auth_router.py  → giải JWT → load User
   │   └── require_role("LANDLORD")                            → check quyền
   ▼
Service (src/services/*.py)        nghiệp vụ + SQLAlchemy
   │   session.execute(select(...)) → SQL thật → Postgres
   ▼
return dict / Pydantic model
   ▼
Session đóng (generator kết thúc)  →  JSON response
```

**Ý tưởng của kiến trúc:** Router chỉ là "người phiên dịch HTTP". Nó không viết SQL, không tính tiền. Service không biết gì về HTTP (trừ 2 file phạm luật — xem mục 11). Nhờ vậy:

- Cùng một `collect_invoice_payment()` phục vụ cả landlord và admin, chỉ khác cờ `is_admin`.
- Test nghiệp vụ không cần dựng HTTP server.
- Đổi framework web không phải viết lại logic.

**Hai thứ Router làm mà Service không làm:**

| Router | Service |
|---|---|
| Khai báo `response_model`, `status_code=201` | Trả `dict` thường |
| Bắt `ValueError` → `409`, `PermissionError` → `403`, `LookupError` → `404` | `raise ValueError("...")` thôi |

Đây là quy ước quan trọng nhất của project: **service ném exception Python, router đổi thành HTTP code**. Ví dụ `Invoice_router.py:97-104`:

```python
try:
    return Invoice_service.preview_invoice(...)
except PermissionError as error:
    raise HTTPException(status_code=403, detail=str(error))
except ValueError as error:
    raise HTTPException(status_code=409, detail=str(error))
```

---

## 2. Ba luật ngầm

### Luật 1: Mọi hàm ghi đều theo kịch bản `kiểm tra → ghi → commit → trả dict`

```python
def create_registration(session, tenant, payload):
    if payload.billingMonth not in _allowed_months():   # 1. validate input
        raise ValueError("Chỉ được đăng ký từ tháng hiện tại...")
    contract = _ensure_contract_of_tenant(...)           # 2. quyền sở hữu
    _ensure_invoice_not_created(...)                     # 3. trạng thái
    ...
    session.add(registration)                            # 4. ghi
    session.commit()                                     # 5. chốt
    session.refresh(registration)                        # 6. đọc lại từ DB
    return _serialize(...)                               # 7. trả dict
```

Thứ tự kiểm tra luôn là: **quyền sở hữu (403) → trạng thái nghiệp vụ (400/409) → dữ liệu (422)**. Nếu bạn đọc một hàm lạ, cứ tìm chỗ `raise` đầu tiên là biết nó bảo vệ cái gì.

### Luật 2: Không dùng `relationship()` — join viết tay + gom bằng `map`

Project **không khai báo `relationship()`** trong model. Mọi liên kết làm bằng `select(...).join(...)`, và khi cần danh sách con thì query **một lần với `IN (...)`** rồi gom vào dict:

```python
def _get_details_map(session, invoice_ids):        # Invoice_service.py:157
    rows = session.execute(
        select(InvoiceDetail, Service.unit)
        .outerjoin(Service, Service.id == InvoiceDetail.serviceId)
        .where(InvoiceDetail.invoiceId.in_(invoice_ids))   # ← 1 query cho N hoá đơn
    ).all()
    result = {}
    for detail, unit in rows:
        result.setdefault(detail.invoiceId, []).append(...)
    return result
```

Cùng pattern ở: `_get_tenant_map` (Invoice), `_get_tenants_map` (Contract), `_avatar_map` + `_image_map` (Ticket), `_batch_avatar_map` (Room), `_batch_*` (User_manage, House).

**Tại sao quan trọng:** nếu dùng `relationship` + lazy load, 100 hoá đơn = 101 câu SQL. Cách này = 2 câu. Đây là câu trả lời chuẩn khi bị hỏi "sao không dùng ORM cho nhanh".

### Luật 3: Tiền luôn là `Decimal`, JSON trả ra mới `float`

DB dùng `Numeric(15, 2)`. Trong service, phép tính dùng `Decimal`:

```python
total_amount = sum((line["total"] for line in lines), Decimal("0"))   # Invoice_service.py:340
```

Chỉ khi serialize mới `float(...)`. Lý do: `0.1 + 0.2 = 0.30000000000000004` với float — không chấp nhận được với tiền.

---

## 3. Bản đồ 31 file Service

| File | Dòng | Vai trò | Ai gọi |
|---|---:|---|---|
| **Invoice_service** | 784 | Trái tim: tính tiền, xuất hoá đơn, thu tiền | `/invoice/*` |
| **User_manage_service** | 696 | Danh sách user cho admin/landlord, tạo tài khoản tenant | `/admin/user/*`, `/tenant-accounts` |
| **Dashboard_service** | 540 | Số liệu + biểu đồ admin & landlord | `/admin/dashboard/*`, `/landlord/dashboard/*` |
| **Room_service** | 489 | Phòng, quota theo gói, trang public | `/api/rooms/*` |
| **Contract_service** | 459 | Tạo/thanh lý hợp đồng | `/contract/*` |
| **Service_registration_service** | 332 | Khách đăng ký dịch vụ theo tháng | `/service-registration/*` |
| **Ticket_service** | 245 | Sự cố: list theo vai trò, quyền truy cập | `/api/ticket` |
| **Reminder_service** | 230 | Nhắc hết hạn gói, nhắc hoá đơn quá hạn | `/subscription/*` |
| **Meter_reading_service** | 228 | Chốt chỉ số điện nước | `/meter-reading` |
| **Landlord_freeze_service** | 194 | Đóng/mở băng phòng theo hạn gói | main lifespan, auth, contract, renewal |
| **Booking_service** | 165 | Đặt phòng tức thì / xin xem phòng | `/api/rooms/{id}/book` |
| **Service_service** | 161 | CRUD dịch vụ của 1 dãy trọ | `/service` |
| **CashFlow_service** | 151 | Dòng tiền (UNION 3 bảng) | `/expenses/cashflow` |
| **House_service** | 139 | Dãy trọ + thống kê phòng/doanh thu | `/house/*` |
| **TicketReply_service** | 125 | Trả lời sự cố + thông báo | `/api/ticket/{id}/replies` |
| **Review_service** | 102 | Đánh giá phòng | `/review/*` |
| **Landlord_setting_service** | 91 | Cấu hình chủ trọ (giá điện, hạn chốt...) | `/settings/me` |
| **System_Configuration** | 82 | Cấu hình hệ thống + tài khoản nhận tiền | `/admin/config/*`, `/config/payment-account` |
| **Notification_service** | 82 | CRUD thô trên bảng Notification | (nội bộ, ít dùng) |
| **Package_service** | 82 | CRUD gói dịch vụ | `/package/*` |
| **Subscription_service** | 81 | CRUD subscription | (nội bộ) |
| **Subscription_payment_service** | 79 | CRUD thanh toán gói | (nội bộ) |
| **Expense_service** | 74 | Chi phí sửa chữa (nhánh OUT của dòng tiền) | `/expenses` |
| **Image_service** | 73 | CRUD ảnh | (nội bộ) |
| **Invoice_detail_service** | 67 | CRUD dòng hoá đơn | (nội bộ) |
| **User_service** | 67 | CRUD user kiểu cũ | (nội bộ) |
| **Room_amenity_service** | 66 | Gán tiện nghi cho phòng | (nội bộ) |
| **Room_category_service** | 68 | CRUD loại phòng | (nội bộ) |
| **Amenity_service** | 59 | CRUD tiện nghi | (nội bộ) |
| **TicketImage_service** | 48 | Ảnh đính kèm sự cố | `/api/ticket/{id}/images` |
| **Notify_service** | 279 | Hộp thư: nhận/gửi/chưa đọc/người nhận | `/notifications/*` |

**Đọc theo thứ tự này nếu có 30 phút:** Invoice → Meter_reading → Contract → Landlord_freeze → Ticket → CashFlow. Sáu file đó chứa ~80% nghiệp vụ thật.

---

## 4. Nhóm TIỀN

### 4.1 `Invoice_service.py` — 784 dòng, chia 4 tầng

| Tầng | Hàm | Dòng | Việc |
|---|---|---|---|
| CRUD cũ | `get_invoice`, `get_invoices`, `add_invoice`, `delete_invoice`, `update_invoice` | 27–96 | CRUD đơn giản, router hiện **không gọi** (di sản) |
| Đọc | `get_invoice_list`, `get_tenant_invoices` | 99, 731 | Danh sách cho chủ trọ / người thuê |
| Tính tiền | `_collect_invoice_lines`, `_build_invoice_data`, `preview_invoice` | 224, 320, 364 | Sinh các dòng hoá đơn **chưa ghi DB** |
| Ghi tiền | `create_invoice_for_contract`, `create_invoices_for_month`, `pay_current_invoice`, `collect_invoice_payment` | 369, 488, 546, 635 | Tạo / thu tiền |

#### a) `get_invoice_list` — đọc danh sách mà không N+1

```python
conditions = [House.landlord_id == landlord_id]
if billing_month is not None: conditions.append(Invoice.billingMonth == billing_month)
if status is not None:        conditions.append(Invoice.status == status)
if house_id is not None:      conditions.append(House.id == house_id)   # Invoice không có houseId

stmt = (select(Invoice, Room.name.label("room_name"), House.name.label("house_name"))
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(*conditions))
```

Ba kỹ thuật đáng chú ý:

1. **`conditions` list + `where(*conditions)`** — thay vì viết 4 nhánh `if` lồng nhau. Filter nào `None` thì bỏ.
2. **`label("room_name")`** — đặt alias cột để đọc `row.room_name` thay vì `row[3]`.
3. Sau khi có list invoice id, gọi thêm 2 query batch: `_get_details_map` (chi tiết) + `_get_tenant_map` (tên/SĐT khách).

#### b) `_collect_invoice_lines` — công thức tính tiền (dòng 224)

Đây là hàm quan trọng nhất của cả hệ thống. Nó trả về **danh sách dòng** theo đúng 4 nhóm:

```python
lines = [{
    "name": f"Tiền phòng {room.name}",
    "type": "ROOM", "quantity": Decimal("1"),
    "unitPrice": room_price, "total": room_price, "serviceId": None,
}]
```

**Nhóm 2 — dịch vụ theo đồng hồ** (điện, nước):

```python
readings = session.execute(
    select(MeterReading, Service).join(Service, Service.id == MeterReading.serviceId)
    .where(MeterReading.roomId == room.id, MeterReading.billingMonth == billing_month)
).all()
...
for service in metered_services:
    reading = reading_by_service_id.get(service.id)
    if reading is None or reading.newValue is None:
        raise ValueError(f"Chưa chốt chỉ số {service.name} tháng {billing_month}")
    quantity = Decimal(reading.newValue - reading.oldValue)
    if quantity < 0:
        raise ValueError(f"Chỉ số {service.name} tháng {billing_month} không hợp lệ")
    lines.append({"name": service.name, "type": "SERVICE",
                  "quantity": quantity, "unitPrice": unit_price,
                  "total": (quantity * unit_price).quantize(Decimal("0.01")), ...})
```

→ **Đây là lý do phải chốt chỉ số trước khi xuất hoá đơn.** Thiếu chỉ số = không có `quantity` = không tính được tiền.

**Nhóm 3 — dịch vụ mặc định** (rác, wifi): `1 × đơn giá`, tự động, khách không cần đăng ký.

**Nhóm 4 — dịch vụ khách đăng ký** (`ServiceRegistration` tháng đó, `status="ACTIVE"`): `quantity × đơn giá`.

Có một chi tiết tinh tế: `metered_service_ids` — nếu dịch vụ vừa `isDefault` vừa `isMetered` thì **không** cộng 2 lần (`if service.id in metered_service_ids: continue`).

#### c) `_build_invoice_data` — validate + cộng tổng

```python
if len(billing_month) != 7 or billing_month[4] != "-":   # "2026-12"
    raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")
...
existing = session.scalar(select(Invoice.id)
    .where(Invoice.contractId == contract.id, Invoice.billingMonth == billing_month).limit(1))
if existing is not None:
    raise ValueError(f"Hoá đơn tháng {billing_month} của phòng {room.name} đã tồn tại")
```

→ Validate format trước khi parse (`int("abc")` sẽ nổ), rồi mới chặn trùng. `preview_invoice` chỉ gọi hàm này và trả `info` — **không ghi DB**, nên gọi bao nhiêu lần cũng an toàn.

#### d) `create_invoice_for_contract` — ghi thật

```python
invoice = Invoice(billingMonth=..., totalAmount=..., amountPaid=Decimal("0"),
                  status=InvoiceStatus.UNPAID, contractId=contract_id)
session.add(invoice)
session.flush()                    # ← lấy invoice.id mà chưa commit
for line in lines:
    session.add(InvoiceDetail(..., invoiceId=invoice.id))
session.commit()
```

**`flush()` vs `commit()`** — câu hỏi kinh điển:
- `flush()`: đẩy INSERT xuống DB để lấy `id` sinh ra, **nhưng chưa chốt transaction** → rollback được toàn bộ.
- `commit()`: chốt. Sai ở giữa chừng thì đã lỡ ghi.

Vì thế mới có pattern: `flush()` → thêm con → `commit()` một lần. Nếu `InvoiceDetail` lỗi, cả hoá đơn cha cũng rollback.

Và:

```python
except IntegrityError:
    session.rollback()
    raise ValueError("Hoá đơn tháng này đã tồn tại")
```

→ Đây là **lớp bảo vệ thứ 2**: lớp 1 là `if existing`, lớp 2 là unique constraint trong DB. Hai request đồng thời lọt qua lớp 1 thì lớp 2 bắt.

#### e) `create_invoices_for_month` — xuất lô (dòng 488)

```python
for item in candidates:
    if item["hasInvoice"]:
        skipped += 1
        continue
    try:
        invoice_data = create_invoice_for_contract(...)
    except ValueError as error:
        failed.append({"roomName": item["roomName"], "error": str(error)})
        continue                       # ← KHÔNG raise, đi tiếp phòng sau
    ...
```

**Ý tưởng:** một phòng thiếu chỉ số không được làm hỏng cả lô 20 phòng. Lỗi được **thu vào mảng** `failed[]` để trả về cho chủ trọ biết phòng nào cần xử lý.

`candidates` lấy bằng `outerjoin`:

```python
.select_from(Contract)
.outerjoin(Invoice, and_(Invoice.contractId == Contract.id,
                         Invoice.billingMonth == billing_month))
```

→ `outerjoin` = "giữ contract kể cả khi chưa có invoice". Nếu dùng `join` thường, phòng chưa xuất hoá đơn sẽ **biến mất** khỏi danh sách — đúng ngược với điều mình cần. Đây là lỗi rất hay gặp và rất hay bị hỏi.

Cuối cùng gửi 1 notification tổng kết cho chủ trọ: `"Đã tạo 12 hoá đơn, bỏ qua 3 phòng..."`.

#### f) `pay_current_invoice` — người thuê tự trả (dòng 546)

```python
row = session.execute(
    select(Contract, Room, House).select_from(Contract)
    .join(ContractTenant, ContractTenant.contractId == Contract.id)
    .join(Room, ...).join(House, ...)
    .where(ContractTenant.tenantId == tenant_id, Contract.isActive.is_(True))
    .order_by(Contract.createdAt.desc())
).first()
```

Bốn điều đáng nói:
1. `order_by(createdAt.desc())` + `.first()` = "hợp đồng mới nhất". Người thuê có thể từng thuê nhiều phòng.
2. `billing_month = datetime.now().strftime("%Y-%m")` — chỉ trả hoá đơn **tháng hiện tại**.
3. Nếu chưa có hoá đơn → **tự gọi** `create_invoice_for_contract`. Khách mở app trước khi chủ trọ bấm xuất lô vẫn trả được.
4. Ghi `InvoicePayment` riêng, không chỉ set status — để dòng tiền có nguồn.

#### g) `collect_invoice_payment` — chủ trọ thu tay (dòng 635)

```python
row = session.execute(select(Invoice, Contract, Room, House)...
                      .where(Invoice.id == invoice_id)
                      .with_for_update()).first()
```

**`with_for_update()`** = `SELECT ... FOR UPDATE` của Postgres: khoá dòng invoice đó lại. Request thứ 2 phải **đợi** request 1 commit rồi mới đọc → không thể cả 2 cùng thấy `UNPAID` và cùng ghi `PAID`.

Rồi tính phần còn lại:

```python
remaining = total_amount - paid_amount     # hỗ trợ trả một phần
if remaining <= 0: raise ValueError("Hoá đơn đã được thanh toán")
invoice.amountPaid = total_amount
invoice.status = InvoiceStatus.PAID
session.add(InvoicePayment(amount=remaining, paymentMethod=method, status="COMPLETED", ...))
```

Cuối cùng `for tenant in tenants: session.add(Notification(...))` — notify **tất cả** người trong hợp đồng (phòng ở ghép có 2-3 người).

### 4.2 `Meter_reading_service.py` — chốt chỉ số

**Ý tưởng cốt lõi:** chủ trọ chỉ nhập **một** con số (`newValue`). `oldValue` do hệ thống tự suy ra từ `newValue` của **tháng trước**.

```python
def get_previous_month(billing_month: str) -> str:      # :17
    if month == 1:
        return f"{year - 1}-12"                          # ← tháng 1 lùi về tháng 12 năm trước
    return f"{year}-{month - 1:02d}"
```

Case `tháng 1` là bug kinh điển — code xử lý đúng, nên nhớ để nói.

`get_meter_readings_for_landlord` (dòng 48) trả về **ma trận phòng × dịch vụ**:

| Trường | Ý nghĩa |
|---|---|
| `oldValue` | `newValue` tháng trước, hoặc `0` nếu chưa có |
| `newValue` | `None` nếu chưa chốt → FE hiện ô trống |
| `hasInvoice` | `true` → FE khoá không cho sửa |

Nó query **theo lô**, không theo từng phòng: `House.in_`, `Room.in_(house_ids)`, `MeterReading.in_(room_ids)` × 2 tháng (1 cho tháng này, 1 cho tháng trước).

`save_meter_readings_for_landlord` (dòng 159) — 4 guard, theo đúng thứ tự:

```python
if room is None:                       # room join House.landlord_id == landlord_id
    raise PermissionError("Không có quyền ghi chỉ số cho phòng này")
if service is None or service.houseId != room.houseId or not service.isMetered:
    raise PermissionError("Dịch vụ không thuộc phòng này")
if reading_input.newValue < reading_input.oldValue:
    raise ValueError(f"Chỉ số mới của phòng {room.name} nhỏ hơn chỉ số cũ")
if invoice_id is not None:
    raise ValueError(f"Phòng {room.name} đã có hoá đơn tháng ..., không sửa chỉ số được nữa")
```

Guard cuối là **khoá sổ**: đã xuất hoá đơn rồi thì không được sửa số, nếu không tiền đã thu sẽ lệch với chỉ số.

Cuối hàm: `existing is None ? session.add(MeterReading) : existing.oldValue = ...` — **upsert** viết tay.

### 4.3 `CashFlow_service.py` — dòng tiền

Một bảng "giao dịch" nhưng dữ liệu nằm ở **3 bảng khác nhau**. Cách làm: `union_all`.

```python
inflow = (select(InvoicePayment.id, InvoicePayment.amount, InvoicePayment.paymentDate,
                 literal("IN").label("type"),
                 InvoicePayment.paymentMethod.label("method"),
                 InvoicePayment.note.label("description"),
                 User.name.label("partner_name"),
                 literal("Khách thuê").label("partner_role"),
                 Room.name.label("room_name"))
          .join(Invoice, Invoice.id == InvoicePayment.invoiceId)
          ... )

outflow_sub = (... SubscriptionPayment ...)   # mua gói
outflow_exp = (... Expense ...)               # sửa chữa

combined = union_all(inflow, outflow_sub, outflow_exp).alias("cashflow")
stmt = select(combined).order_by(combined.c.paymentDate.desc())
```

Bốn điều cần hiểu:

1. **`union_all` yêu cầu các nhánh có cùng số cột và cùng kiểu.** Vì thế mỗi nhánh phải "đội lốt" cho đủ 9 cột, kể cả cột không có ý nghĩa với nhánh đó.
2. **`literal("IN")`** — tạo cột hằng số. `literal("IN").label("type")` = cột `type` luôn bằng `'IN'`. Đây là cách "gắn nhãn nguồn" cho từng dòng.
3. **`outerjoin(Room, Room.id == Expense.roomId)`** — chi phí có thể không gắn phòng (sửa mái nhà chung) → phải `outerjoin`.
4. **Tính tổng bằng Python**, không bằng `SUM` SQL, vì đã có sẵn list:

```python
total_in  = sum(float(r.amount) for r in results if r.type == "IN")
total_out = sum(float(r.amount) for r in results if r.type == "OUT")
return {"summary": {"totalIn": ..., "totalOut": ..., "profit": total_in - total_out},
        "transactions": [...]}
```

Nhánh `else` (SUPER_ADMIN) đổi bộ nguồn: IN = chủ trọ mua gói, OUT = chi phí vận hành admin tự nhập. **Cùng một endpoint, hai định nghĩa "dòng tiền"** — tuỳ vai trò người xem.

### 4.4 `Expense_service.py` — chi phí

Nhỏ nhưng có 2 điểm:

```python
def _validate_room_ownership(session, room_id, landlord_id):   # :11
    if room_id is None: return                                   # chi phí chung → OK
    room = session.scalar(select(Room).where(Room.id == room_id,
                                             Room.landlordId == landlord_id))
    if not room:
        raise HTTPException(400, "Phòng không tồn tại hoặc không thuộc quyền quản lý của bạn.")
```

- `room_id` là **optional**: chi phí sửa mái nhà chung không thuộc phòng nào.
- `update_expense` kiểm tra `expense.landlordId != landlord_id` → **IDOR** (dùng id của người khác) bị chặn. Đây là lỗ hổng bảo mật phổ biến nhất của CRUD, nên nhớ.

### 4.5 `Service_registration_service.py` — khách tự đăng ký dịch vụ

Nghiệp vụ: wifi, giữ xe, vệ sinh... khách đăng ký **theo từng tháng**, trước khi hoá đơn tháng đó được lập.

```python
MONTHS_AHEAD = 12
def _month_index(billing_month): return int(year) * 12 + int(month)   # so sánh tháng dễ
def _allowed_months(): ...                                             # 12 tháng từ hôm nay
```

Bốn guard trong `create_registration`:

| Guard | Lỗi trả về |
|---|---|
| Tháng ngoài cửa sổ 12 tháng | `"Chỉ được đăng ký từ tháng hiện tại đến 12 tháng tiếp theo"` |
| Không thuộc hợp đồng | `PermissionError("Bạn không thuộc hợp đồng này")` |
| Hoá đơn tháng đó đã lập | `"Hoá đơn tháng này đã được lập, không thể đăng ký thêm dịch vụ"` |
| Dịch vụ `isDefault` hoặc `isMetered` | `"Dịch vụ mặc định đã được tính tự động..."` / `"...sẽ tính theo đồng hồ"` |

Điểm hay: **tái dùng bản ghi đã huỷ**. Nếu khách huỷ rồi đăng ký lại, code không tạo dòng mới mà set `status="ACTIVE"` lại — tránh rác DB và tránh trùng unique key:

```python
if existing is not None:
    existing.status = "ACTIVE"; existing.quantity = payload.quantity
```

`cancel_registration` cho phép **cả tenant và landlord** huỷ, nhưng kiểm tra quyền khác nhau:

```python
if user.role == "TENANT":
    linked = session.get(ContractTenant, (contract.id, user.id))
    if linked is None: raise PermissionError("Bạn không thuộc hợp đồng này")
elif user.role != "LANDLORD" or house.landlord_id != user.id:
    raise PermissionError("Bạn không có quyền huỷ đăng ký này")
```

→ `session.get(Model, (pk1, pk2))` là cách lấy dòng trong **bảng nối** có composite PK.

---

## 5. Nhóm TÀI SẢN

### 5.1 `Contract_service.py` — vòng đời hợp đồng

> **Có 2 đường tạo hợp đồng trong hệ thống** — nhớ cả hai khi bảo vệ:
> 1. **Chủ trọ lập thủ công** — `Contract_service.create_contract`, endpoint `POST /contract` (mục a bên dưới). Phù hợp khách quen/đến trực tiếp; cho phép chọn `startDate`/`endDate`/`deposit`.
> 2. **Khách tự đặt phòng tức thì** — `Booking_service.instant_book_room`, endpoint `POST /api/rooms/{room_id}/book` (chi tiết ở mục 9.1). Hệ thống **tự sinh hợp đồng** `Contract` active + `ContractTenant` + chuyển phòng sang `RENTED` + báo chủ trọ, mặc định 180 ngày và cọc = giá phòng.
>
> Cả 2 đường đều tuân theo luật: 1 phòng chỉ có 1 hợp đồng active, 1 khách chỉ thuê 1 phòng active.

#### a) `create_contract` (dòng 170) — 7 bước kiểm tra

Đọc theo thứ tự raise:

```python
1. row = select(Room, House).join(House, House.id == Room.houseId).where(Room.id == payload.roomId)
   if house.landlord_id != landlord_id:
       raise PermissionError("Phòng không thuộc quyền quản lý của bạn")

2. if not Landlord_freeze_service.has_active_subscription(session, landlord_id):
       raise ValueError("Gói dịch vụ đã hết hạn. Vui lòng gia hạn để lập hợp đồng mới.")

3. if Landlord_freeze_service.is_frozen_status(room.status):
       raise ValueError("Phòng đang tạm đóng do gói dịch vụ đã hết hạn...")

4. if _to_naive(payload.endDate) <= _to_naive(payload.startDate):
       raise ValueError("Ngày kết thúc phải sau ngày bắt đầu")

5. tenant = select(User).where(id, role=="TENANT", status=="ACTIVE")
   if tenant is None: raise PermissionError("Khách thuê không hợp lệ hoặc đã bị khoá")

6. if active_contract_id is not None:
       raise ValueError(f"Phòng {room.name} đang có người thuê")

7. if renting_contract_id is not None:
       raise ValueError(f"Khách thuê {tenant.name} đang thuê phòng khác")
```

Sau đó ghi 3 thứ trong **một** transaction:

```python
contract = Contract(..., isActive=True, roomId=room.id)
session.add(contract); session.flush()
session.add(ContractTenant(contractId=contract.id, tenantId=tenant.id, isMainTenant=True))
room.status = RoomStatus.RENTED
session.commit()
```

**`_to_naive()`** (dòng 152) là gì? Pydantic parse `"2026-01-01"` thành `datetime` **có** timezone, còn DB lưu **không** timezone. So sánh aware với naive sẽ nổ `TypeError: can't compare offset-naive and offset-aware`. Hàm này bỏ tz trước khi so sánh — một "băng dính" cho vấn đề timezone, nhớ để giải thích.

#### b) `terminate_contract` (dòng 264) — thanh lý

```python
contract.isActive = False
if Landlord_freeze_service.has_active_subscription(session, landlord_id):
    room.status = RoomStatus.EMPTY
else:
    room.status = RoomStatus.EMPTY_FROZEN      # ← gói hết hạn thì phòng trống nhưng vẫn đóng băng
```

Rồi thông báo **2 chiều** (chủ trọ + tất cả tenant) và tính nợ còn lại:

```python
unpaid_invoices = select(Invoice).where(Invoice.contractId == contract.id,
                                        Invoice.status == "UNPAID")
unpaid_amount = sum(float(i.totalAmount) - float(i.amountPaid) for i in unpaid_invoices)
return {..., "unpaidCount": len(...), "unpaidAmount": unpaid_amount}
```

→ UI hiện "Hợp đồng đã kết thúc. Còn 2 hoá đơn chưa trả: 3.500.000 đ". Thanh lý **không** xoá nợ — đúng nghiệp vụ.

#### c) `get_tenant_active_contract` (dòng 374) — "Hợp đồng của tôi"

Hàm này đáng đọc vì nó **format sẵn cho UI**, không trả raw DB:

```python
"financial": {
    "price": f"{int(room.price):,}".replace(",", ".") + " đ/tháng",   # "4.800.000 đ/tháng"
    "deposit": ...,
    "rawPrice": float(room.price),                                     # cho FE tính toán
},
```

Cả 2 dạng: chuỗi đã format (hiện thẳng) + số raw (FE tự format) — pattern rất thực dụng.

Nó cũng có **fallback nội quy**: nếu `house.rules` rỗng thì trả 5 điều mặc định. Đây là "default content" để màn hình không trắng.

### 5.2 `House_service.py` — dãy trọ + số liệu gộp

`get_houses` dùng **aggregate có điều kiện** trong một query:

```python
select(House,
       func.count(Room.id).label("room_count"),
       func.count(Room.id).filter(Room.status == "RENTED").label("occupied_rooms"),
       func.count(Room.id).filter(Room.status == "EMPTY").label("empty_rooms"),
       func.count(Room.id).filter(Room.status == "MAINTENANCE").label("maintenance_rooms"),
       func.coalesce(func.min(Room.price), 0).label("price_from"),
       func.coalesce(func.max(Room.price), 0).label("price_to"))
.outerjoin(Room, Room.houseId == House.id)
.group_by(House.id)
```

**`count(...).filter(điều kiện)`** = `COUNT(*) FILTER (WHERE ...)` của Postgres — đếm có điều kiện **trong cùng một lần quét**. Nếu không biết, bạn sẽ viết 4 query con.

**`coalesce(min(price), 0)`** — dãy trọ chưa có phòng thì `min()` trả `NULL` → đổi thành `0` để FE không phải xử lý null.

**`outerjoin(Room...)`** — dãy trọ chưa có phòng vẫn phải hiện (với `roomCount = 0`). Dùng `join` là mất dãy trọ mới tạo.

`_batch_house_monthly_revenue` (dòng 35) tính doanh thu tháng cho **tất cả** dãy trọ bằng 1 query, rồi map:

```python
select(Room.houseId, func.coalesce(func.sum(Invoice.amountPaid), 0))
.where(..., Invoice.status == InvoiceStatus.PAID, Invoice.amountPaid > 0)
.group_by(Room.houseId)
```

→ Chỉ cộng tiền **đã thu** (`amountPaid`), không cộng `totalAmount`. Đây là khác biệt giữa "doanh thu" và "phải thu" — nhớ để trả lời.

### 5.3 `Room_service.py` — phòng + quota theo gói

#### a) Quota là gì và tại sao phải chặn ở server

```python
def add_room(session, room_create, landlord_id):
    house = ... # check sở hữu
    quota = get_room_quota(session, landlord_id)
    if not quota["canAdd"]:
        if quota["maxRooms"] == 0:
            raise ValueError("Bạn chưa có gói dịch vụ còn hiệu lực")
        raise ValueError(f'{quota["packageName"]} chỉ cho phép {quota["maxRooms"]} phòng. '
                         f'Bạn đã dùng {quota["usedRooms"]} phòng.')
```

`get_room_quota` (dòng 108) = `maxRooms` của package trong subscription ACTIVE **so với** `COUNT(Room)` thực tế.

**Tại sao không chặn ở FE?** Vì FE có thể bị bypass (gọi thẳng API). Mọi giới hạn kinh doanh phải nằm ở server. Đây là câu trả lời chuẩn cho "sao không ẩn nút bên FE là xong".

Câu hỏi tiếp theo hay gặp: *"Nếu chủ trọ hạ gói từ 50 phòng xuống 10 phòng mà đang có 30 phòng?"* → Code **không** xoá phòng. Quota chỉ chặn **thêm mới**. Đó là quyết định nghiệp vụ: không phá dữ liệu người dùng.

#### b) Ba chế độ đọc khác nhau

| Hàm | Dùng cho | Điều kiện lọc |
|---|---|---|
| `get_room_listings` (184) | Trang public | `status == "EMPTY"` **và** `isListing == True` |
| `get_room_detail` (239) | Trang chi tiết public | phải `isListing`, nếu không trả `None` (→ 404) |
| `get_room_for_landlord` (327) | Quản lý của chủ trọ | `House.landlord_id == landlord_id` |

`get_room_listings` minh hoạ lại Luật 2:

```python
room_ids = [r[0].id for r in rooms]
images_rows = session.scalars(select(RoomImage).where(RoomImage.roomId.in_(room_ids))
                              .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)).all()
img_map = {}
for img in images_rows:
    img_map.setdefault(str(img.roomId), []).append(img.url)
avatar_map = _batch_avatar_map(session, [r[2].id for r in rooms])
```

3 query tổng cộng cho N phòng, không phải 2N+1.

`_batch_avatar_map` (dòng 33) có một trick: query ảnh **sắp theo `createdAt desc`** rồi `setdefault` → phần tử đầu tiên được giữ = ảnh mới nhất. Đây là kiểu "lấy 1 dòng mới nhất mỗi nhóm" bằng Python thay vì `DISTINCT ON` của Postgres.

`get_room_detail` xử lý input xấu trước khi query:

```python
try:
    room_uuid = _UUID(room_id)      # room_id là str từ path
except (ValueError, AttributeError):
    return None                     # → router trả 404 thay vì 500
```

→ Path param kiểu `str` mà parse UUID hỏng thì phải trả 404, không để exception nổ 500.

### 5.4 `Service_service.py` — dịch vụ của dãy trọ

Nghiệp vụ: mỗi dãy trọ có bảng giá riêng (điện 3.500 vs 4.000...). Ba điểm:

```python
# 1. Không trùng tên trong cùng dãy (không phân biệt hoa thường)
existing_service = session.scalar(select(Service.id).where(
    Service.houseId == service_data.houseId,
    func.lower(Service.name) == service_name.lower()))

# 2. Không xoá dịch vụ đã dùng để ghi chỉ số
meter_reading_count = session.scalar(select(func.count(MeterReading.id))
                                     .where(MeterReading.serviceId == service.id))
if meter_reading_count:
    raise ValueError("Dịch vụ đã được dùng để ghi chỉ số, không thể xóa")

# 3. Sở hữu kiểm tra bằng join ngay trong query
select(Service, House.name).join(House, House.id == Service.houseId)
    .where(Service.id == service_id, House.landlord_id == landlord_id)
```

**Ý tưởng số 2:** xoá dịch vụ = mất lịch sử chỉ số = không giải trình được hoá đơn cũ. Nên chặn. Nếu bắt buộc phải "xoá", nghiệp vụ đúng là thêm cờ `isActive` (project chưa làm).

---

## 6. Nhóm GÓI DỊCH VỤ & ĐÓNG BĂNG

### 6.1 `Landlord_freeze_service.py` — ý tưởng hay nhất của project

**Bài toán:** chủ trọ không gia hạn gói. Không thể xoá dữ liệu (khách còn hợp đồng, hoá đơn còn nợ). Không thể để nguyên (dùng free mãi).

**Giải pháp:** thêm hậu tố `_FROZEN` vào trạng thái phòng.

```python
_BASE_STATUSES   = (EMPTY, RENTED, MAINTENANCE)
_FROZEN_STATUSES = (EMPTY_FROZEN, RENTED_FROZEN, MAINTENANCE_FROZEN)
```

Phòng `RENTED` + hết gói → `RENTED_FROZEN`. Gia hạn → về `RENTED`. **Thông tin thật không mất**, chỉ thêm một lớp "tạm đóng".

#### a) `case()` — UPDATE có điều kiện, một câu SQL

```python
def _build_freeze_case():
    return case(
        (Room.status == RoomStatus.EMPTY,       RoomStatus.EMPTY_FROZEN),
        (Room.status == RoomStatus.RENTED,      RoomStatus.RENTED_FROZEN),
        (Room.status == RoomStatus.MAINTENANCE, RoomStatus.MAINTENANCE_FROZEN),
        else_=Room.status,
    )

session.execute(update(Room).where(Room.landlordId == landlord_id,
                                  Room.status.in_(_BASE_STATUSES))
                            .values(status=_build_freeze_case()))
```

Dịch sang SQL:

```sql
UPDATE "Room"
SET status = CASE status
               WHEN 'EMPTY'       THEN 'EMPTY_FROZEN'
               WHEN 'RENTED'      THEN 'RENTED_FROZEN'
               WHEN 'MAINTENANCE' THEN 'MAINTENANCE_FROZEN'
               ELSE status
             END
WHERE "Room"."landlordId" = :id AND status IN ('EMPTY','RENTED','MAINTENANCE')
```

→ **1 câu UPDATE cho N phòng** thay vì load N object rồi sửa từng cái. Đây là "bulk update".

#### b) `sync_all_landlords` (dòng 132) — quét toàn hệ thống

Chạy lúc server start (`main.py:49`). Logic:

```python
active_user_landlords_sq = select(User.id).where(User.role == "LANDLORD", User.status == "ACTIVE")
active_sub_landlords_sq  = select(Subscription.landlordId).where(
                               Subscription.status == "ACTIVE",
                               Subscription.endDate >= now)

# 1. Gói quá hạn → EXPIRED
update(Subscription).where(status == "ACTIVE", endDate < now).values(status="EXPIRED")

# 2. Chủ trọ ACTIVE nhưng KHÔNG có gói ACTIVE → đóng băng phòng
update(Room).where(Room.landlordId.in_(active_user_landlords_sq),
                   not_(Room.landlordId.in_(active_sub_landlords_sq)),
                   Room.status.in_(_BASE_STATUSES))
            .values(status=_build_freeze_case())

# 3. Có gói ACTIVE mà phòng đang frozen → mở băng
update(Room).where(Room.landlordId.in_(active_user_landlords_sq),
                   Room.landlordId.in_(active_sub_landlords_sq),
                   Room.status.in_(_FROZEN_STATUSES))
            .values(status=_build_unfreeze_case())
```

**Chi tiết đáng nói nhất:**

```python
not_(Room.landlordId.in_(subquery))    # ✅ đúng
# Room.landlordId.not_in(subquery)     # ❌ sai khi subquery trả NULL
```

`NOT IN (SELECT ... có NULL)`: nếu subquery có một dòng `NULL`, biểu thức `x NOT IN (1, 2, NULL)` trả **`NULL`** (không phải `TRUE`) → mọi dòng bị loại → **không phòng nào bị đóng băng**. SQLAlchemy có `not_(...in_(...))` để sinh `NOT (x IN (...))`, xử lý NULL an toàn hơn. Comment trong code ghi rõ "FIX 2" — tức là đã từng bị bug này.

#### c) `ensure_room_status_enum` (dòng 214) — vì sao cần AUTOCOMMIT

```python
labels = [status.value for status in RoomStatus]
with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as connection:
    for label in labels:
        connection.exec_driver_sql(f'ALTER TYPE "RoomStatus" ADD VALUE IF NOT EXISTS \'{label}\'')
```

Postgres **không cho** `ALTER TYPE ... ADD VALUE` chạy trong transaction có sẵn (trước PG12 là cấm tuyệt đối, sau vẫn hạn chế). SQLAlchemy mặc định mở transaction → phải tắt bằng `AUTOCOMMIT`.

Đây là kỹ thuật "migration mini": không cần Alembic, mỗi lần start server tự đồng bộ enum. Nhược điểm: không versioned, không rollback — nói được cả 2 mặt là điểm cộng.

#### d) Ba nơi gọi freeze

| Nơi | Khi nào |
|---|---|
| `main.py:45,49` (lifespan) | Server start → `ensure_room_status_enum` + `sync_all_landlords` |
| `auth_router.py:146` (login) + `:79` (mỗi request) | User LANDLORD đăng nhập / gọi API |
| `Subscription_router.py:87` (renew) | Gia hạn xong → mở băng ngay |

→ Hệ thống "tự lành": không cần cron job. Mỗi lần chủ trọ tương tác là trạng thái được đồng bộ lại.

### 6.2 `Subscription_service.py` + `Subscription_payment_service.py`

`add_subscription` có logic đáng chú ý — **một chủ trọ chỉ có 1 gói ACTIVE**:

```python
old_subs = session.query(Subscription).where(landlordId == ..., status == "ACTIVE").all()
for old in old_subs:
    old.status = "EXPIRED"          # hạ gói cũ trước
sub = Subscription(**subscription_create.model_dump())
session.add(sub); session.commit()
Landlord_freeze_service.sync_landlord_freeze_state(session, sub.landlordId)   # mở băng ngay
```

Cùng logic nằm trong `Subscription_router.renew` — nơi thực tế được dùng, kèm tạo `SubscriptionPayment`. Riêng khi **gia hạn đúng gói hiện tại**, hệ thống tạo `Subscription` mới bắt đầu từ `endDate` của gói cũ và cộng thêm `180 ngày` (6 tháng); khi **đổi/nâng gói khác**, gói mới có hiệu lực từ hôm nay theo `package.durationDays`. Gói `ACTIVE` cũ luôn chuyển `EXPIRED`. Docstring ở đó nói thẳng: *"Hệ thống demo chưa tích hợp cổng thanh toán, nên giao dịch được ghi nhận ngay với trạng thái COMPLETED. Khi tích hợp cổng thật, chỉ cần thay phần tạo SubscriptionPayment bằng callback xác nhận thanh toán."* → Câu này nên học thuộc, thầy sẽ hỏi "thanh toán thật chưa?".

`Subscription_payment_service.py` chỉ là CRUD trên bảng đó — bảng này là **nguồn doanh thu của admin** (xem `Dashboard_service.get_dashboard_stat`).

### 6.3 `Package_service.py`

CRUD gói: `price`, `durationDays`, `maxHouses`, `maxRooms`. Hạn mức đọc ở `Room_service.get_room_quota`. Không có logic đặc biệt.

### 6.4 `Reminder_service.py` — nhắc nhở, thiết kế idempotent

Đây là file hay về mặt ý tưởng: **nhắc đúng 1 lần, không spam**.

```python
REMINDER_DAYS = (7, 3, 1, 0)      # nhắc trước 7 ngày, 3 ngày, 1 ngày, và đúng hôm hết hạn
```

`check_subscription_reminder` (dòng 126):

```python
if days_left < 0:
    tạo reminder; subscription.status = "EXPIRED"; freeze_landlord_rooms()
else:
    unfreeze_landlord_rooms()
    if days_left in REMINDER_DAYS:
        tạo reminder
```

**Chống trùng bằng "khoá tự nhiên"** — so cả `title` và `content`:

```python
exists = session.scalar(select(Notification.id).where(
    Notification.receiverId == landlord_id,
    Notification.type == "BILLING",
    Notification.title == title,
    Notification.content == content))
if exists is not None:
    return False
```

Vì `content` có chứa số ngày (`"sẽ hết hạn sau 3 ngày (20/12/2026)"`), nên mỗi mốc 7/3/1/0 tạo ra content khác nhau → không trùng. Cách này đơn giản nhưng **giòn**: đổi câu chữ là mất tính idempotent. Cách chuẩn hơn là thêm cột `dedupeKey` + unique index. Biết cả 2 để nói.

`check_overdue_invoice_reminders` (dòng 179) — nhắc nợ:

```python
def _overdue_from(billing_month):        # "2026-11" → date(2026, 12, 1)
    ...
    return date(year, month + 1, 1)      # quá hạn từ ngày 1 tháng sau
```

→ Hoá đơn tháng 11 quá hạn từ 1/12. Dedupe theo `title` (`"Hóa đơn tháng 11/2026 đã quá hạn"`) — lần này chỉ so title, khác với hàm trên. Không nhất quán, nhớ để nói nếu bị hỏi.

Chỉ chạy cho `TENANT` (`if user.role != "TENANT": return 0`).

### 6.5 Cơ chế "tự động" — toàn bộ nằm ở đâu?

**Chốt trước cho khỏi nhầm:** project **không có cron, APScheduler, Celery hay `BackgroundTasks`**. Không có tiến trình nào chạy khi không có request. Mọi thứ được gọi là "tự động" đều là **lazy-check** — chạy ké vào API call của chính user đó, hoặc chạy đúng 1 lần lúc server khởi động.

#### a) Bảng tra nhanh

| Cơ chế | Hàm | Ai kích hoạt (endpoint) | Làm gì |
|---|---|---|---|
| Nhắc hoá đơn quá hạn (tenant) | `Reminder_service.check_overdue_invoice_reminders` (dòng 179) | `GET /notifications`, `GET /notifications/unread-count` (`Notify_router.py:34, 63`) — chỉ chạy nếu role `TENANT` | Tìm hoá đơn `UNPAID` đã qua tháng billing, tạo **1** notification `BILLING` "Hóa đơn tháng MM/YYYY đã quá hạn" |
| Nhắc gói sắp hết hạn / hết hạn (landlord) | `Reminder_service.check_subscription_reminder` (dòng 126) | `GET /notifications`, `GET /notifications/unread-count` nếu role `LANDLORD` (`Notify_router.py:32, 61`); `GET /subscription/my` (`Subscription_router.py:35`); `POST /subscription/renew` (`Subscription_router.py:88`) | Còn hạn → rã đông phòng + nhắc ở mốc 7/3/1/0 ngày; hết hạn → gói `EXPIRED`, nhắc, đóng băng phòng; không còn gói → đóng băng phòng |
| Đóng băng / rã đông phòng | `Landlord_freeze_service.sync_landlord_freeze_state` (dòng 100) | **Mọi request authenticated của LANDLORD** (`auth_router.py:79` trong `get_current_user`); `POST /auth/login` (`auth_router.py:146`); `POST /subscription/renew` (`Subscription_router.py:87`) | Còn gói còn hạn → mở băng `*_FROZEN`; hết hạn → chuyển gói ACTIVE quá hạn sang `EXPIRED` + đóng băng phòng |
| Đồng bộ toàn hệ thống lúc start | `Landlord_freeze_service.sync_all_landlords` (dòng 132) + `ensure_room_status_enum` (dòng 214) | `main.py:45, 49` trong `lifespan` | Thêm enum `RoomStatus` mới nếu thiếu (AUTOCOMMIT) + quét 1 lần toàn bộ landlord: expire gói quá hạn, đóng/mở băng phòng |
| ~~Bật/tắt "tự động gia hạn"~~ | *(đã bỏ)* | *(đã bỏ endpoint)* | Giao diện và API bật/tắt đã được gỡ vì hệ thống **không có** tiến trình tự động gia hạn; cột `Subscription.autoRenew` chỉ còn là cờ dự phòng trong DB |

#### b) Nhắc hoá đơn quá hạn — code làm gì

```python
if user.role != "TENANT":
    return 0
rows = select(Invoice.billingMonth, Invoice.totalAmount, Invoice.amountPaid,
              Room.name, House.name)
       .join(Contract -> Room -> House -> ContractTenant)
       .where(ContractTenant.tenantId == user.id, Invoice.status == "UNPAID")
```

- Với mỗi hoá đơn: `_overdue_from("2026-11")` → `date(2026, 12, 1)`. Hôm nay `<` ngày đó thì chưa nhắc; `>=` thì quá hạn.
- Chống trùng: `receiverId == user.id AND type == "BILLING" AND title == "Hóa đơn tháng MM/YYYY đã quá hạn"` → **mỗi tháng chỉ nhắc đúng 1 lần** (không lặp 7/3/1/0 ngày như gói dịch vụ).
- Nội dung ghi rõ phòng, dãy trọ, số tiền còn lại `= totalAmount - amountPaid`.
- **Không** đổi `Invoice.status`, **không** tạo phí trễ, **không** đọc cấu hình hạn đóng tiền trong `Landlord_setting` — hạn quá hạn luôn là mùng 1 tháng kế tiếp.
- Chỉ tạo cho chính tenant đang gọi API. Tenant không đăng nhập → không có nhắc nào được sinh.

#### c) Nhắc gói & đóng băng phòng — code làm gì

```python
subscription = _get_active_subscription(session, landlord_id)   # status "ACTIVE", endDate desc
if subscription is None:
    freeze_landlord_rooms(session, landlord_id); return ...     # không còn gói → đóng băng
days_left = (subscription.endDate.date() - today).days
if days_left < 0:
    tạo nhắc "đã hết hạn"; subscription.status = "EXPIRED"; freeze_landlord_rooms()
else:
    unfreeze_landlord_rooms(session, landlord_id)
    if days_left in (7, 3, 1, 0):
        tạo nhắc "sắp hết hạn sau N ngày" / "hết hạn hôm nay"
```

- Dedupe so cả `title` + `content` (vì content chứa số ngày nên mỗi mốc tạo ra content khác nhau → không trùng).
- Nội dung nhắc có ngày hết hạn `dd/mm/yyyy` và lời nhắc gia hạn.
- `autoRenew` hiện chỉ là cờ dự phòng trong DB (không còn hiển thị trên giao diện hay API bật/tắt): `POST /subscription/renew` vẫn là bấm tay và ghi `SubscriptionPayment(status="COMPLETED")` ngay (demo chưa có cổng thanh toán). Gói mới tạo trong `renew` luôn set `autoRenew=True` theo mặc định cột.

#### d) Thông báo theo sự kiện (không ngầm, nhưng tự sinh trong cùng transaction)

| Sự kiện | Người nhận | Nơi tạo |
|---|---|---|
| Khách đặt phòng tức thì | Chủ trọ | `Booking_service.instant_book_room` |
| Khách xin xem phòng | Chủ trọ | `Booking_service.request_room_viewing` |
| Chủ trọ thanh lý hợp đồng | Chủ trọ (hệ thống) + tất cả khách thuê | `Contract_service.terminate_contract` |
| Khách tự thanh lý hợp đồng | Chủ trọ | `Contract_service.terminate_contract_by_tenant` |
| Xuất hoá đơn 1 hợp đồng / cả loạt | Khách thuê + chủ trọ (tổng kết lô) | `Invoice_service._notify_tenants`, `create_invoices_for_month` |
| Khách tự thanh toán hoá đơn | Chủ trọ | `Invoice_service.pay_current_invoice` |
| Chủ trọ xác nhận thu tiền | Khách thuê | `Invoice_service.collect_invoice_payment` |
| Ticket đổi trạng thái | Người tạo ticket (nếu không phải người đổi) | `Ticket_router.update_ticket` |
| Có phản hồi mới cho ticket | Người tạo ticket | `TicketReply_service.create_reply` |
| Khách đăng ký dịch vụ | Chủ trọ | `Service_registration_service.create_registration` |
| Gửi tay | Người nhận được chọn | `POST /notifications` → `Notify_service.send_notifications` |

#### e) Những gì **chưa** tự động (nói thẳng khi bị hỏi)

- **Không có tiến trình nền**: nhắc chỉ sinh khi user mở chuông/gọi `/notifications` hoặc `/subscription/my`. Không gửi email/SMS/push/websocket; thông báo chỉ nằm trong bảng `Notification`, FE đọc ra khi poll `unread-count`.
- **Không tự xuất hoá đơn hằng tháng**: chủ trọ phải gọi `POST /invoice/generate-all`.
- **Không tự đóng hợp đồng khi quá `endDate`**: `isActive` chỉ chuyển `False` khi bấm thanh lý. Không tự tính phí trễ.
- **`autoRenew` chưa được thực thi**: không có job nào tự trừ tiền/gia hạn; renewal vẫn là `POST /subscription/renew`.
- **Chống trùng bằng so chuỗi** `title`/`content` khá giòn: sửa câu chữ là mất idempotent. Chuẩn hơn là thêm cột `dedupeKey` + unique index.
- Nhắc nợ chỉ 1 lần/tháng, không lặp theo mốc ngày; hạn quá hạn không theo cấu hình `Landlord_setting`.
- Hướng phát triển: cron job / Celery Beat chạy độc lập để nhắc cả khi user không đăng nhập + email/push + webhook cổng thanh toán cho auto-renew.

#### f) Câu trả lời mẫu khi bảo vệ

> *"Phần nhắc nhở bên em hiện là lazy-check: khi người dùng mở thông báo, backend mới quét và sinh nhắc hoá đơn quá hạn / gói sắp hết hạn, đồng thời đồng bộ trạng thái đóng băng phòng. Lúc khởi động server có đồng bộ một lần cho toàn bộ chủ trọ. Hướng phát triển là tách thành cron job hoặc Celery Beat chạy độc lập để nhắc cả khi người dùng không đăng nhập, kèm gửi email/push."*

---

## 7. Nhóm SỰ CỐ & THÔNG BÁO

### 7.1 `Ticket_service.py`

#### a) `_avatar_map` / `_image_map` (dòng 16, 31) — batch 2 cấp

```python
def _avatar_map(session, user_ids):
    rows = session.execute(select(Image.userId, Image.url)
                           .where(Image.userId.in_(user_ids))
                           .order_by(Image.userId, Image.createdAt.desc())).all()
    result = {}
    for uid, url in rows:
        result.setdefault(uid, url)      # giữ ảnh mới nhất
    return result
```

Một ticket cần: tên + avatar người gửi, tên + avatar người nhận, số reply, danh sách ảnh. Nếu query ngây thơ: 4 × N query. Cách này: 3 query.

#### b) `user_can_access_ticket` (dòng 123) — phân quyền theo **dữ liệu**, không theo role

```python
def user_can_access_ticket(session, ticket, user) -> bool:
    if user.role == "SUPER_ADMIN": return True
    if ticket.createdBy == user.id or ticket.assignedTo == user.id: return True
    return get_landlord_id_of_ticket(session, ticket) == user.id
```

Đây là **object-level permission** (kiểm tra trên từng bản ghi), khác với `require_role` (kiểm tra theo loại tài khoản). Cả 2 đều cần:

- `require_role("LANDLORD")` → "bạn là chủ trọ" (endpoint level)
- `user_can_access_ticket` → "ticket này là của bạn" (row level)

Thiếu lớp 2 là lỗi IDOR: chủ trọ A đọc được ticket của chủ trọ B bằng cách đổi id trên URL.

#### c) `get_landlord_tickets_view` / `get_admin_tickets_view` — 2 view khác nhau

```python
Assignee = aliased(User)                      # join User 2 lần → phải alias
reply_count_subq = (select(TicketReply.ticketId,
                           func.count(TicketReply.id).label("replyCount"))
                    .group_by(TicketReply.ticketId).subquery())
```

**`aliased(User)`** — khi cần join cùng một bảng 2 lần (người gửi + người nhận), SQL bắt buộc đặt alias, nếu không Postgres báo "table name specified more than once".

**`subquery()`** — đếm reply bằng subquery gắn vào SELECT chính, thay vì N query đếm. Đây là cách "LEFT JOIN aggregate" chuẩn.

### 7.2 `TicketReply_service.py`

```python
def create_reply(session, reply_in, author, author_role):
    ticket = session.get(Ticket, reply_in.ticketId)
    if not ticket: raise ValueError("Ticket không tồn tại")
    reply = TicketReply(ticketId=ticket.id, authorId=author.id,
                        authorRole=author_role, content=reply_in.content.strip())
    session.add(reply); session.commit(); session.refresh(reply)
```

`authorRole` được **router** quyết định (`_reply_role_of(user)` → ADMIN/LANDLORD/TENANT), không cho client tự gửi — tránh giả danh.

Sau đó notification cho bên còn lại. `delete_reply` (dòng 114) kiểm tra: tác giả **hoặc** admin mới được xoá.

`TicketImage_service` chỉ là 4 hàm CRUD ảnh (thêm/xoá/list) — ảnh lưu dạng URL (đã upload qua `/api/upload`).

### 7.3 `Notify_service.py` vs `Notification_service.py` — hai service, một bảng

| | `Notification_service` (82) | `Notify_service` (279) |
|---|---|---|
| Kiểu | CRUD thô: get/add/delete/update | Hộp thư đầy đủ |
| Dùng bởi | ít / nội bộ | `/notifications/*` |
| Tính năng | – | nhận, gửi, gộp theo người gửi, chưa đọc, đánh dấu đã đọc, chọn người nhận, broadcast |

Sự trùng lặp này là **nợ kỹ thuật** (mục 11). Nhưng `Notify_service` có 2 hàm đáng học:

**`_fetch_sent_grouped`** (dòng 62): khi admin gửi 1 thông báo cho 50 chủ trọ, DB có 50 dòng. UI chỉ nên hiện **1** dòng "Đã gửi 50 người". Cách làm: group theo `(title, content, createdAt)`.

**`get_recipients`** (dòng 165) — danh sách được phép gửi:

- ADMIN → tất cả LANDLORD đang ACTIVE.
- LANDLORD → tenant thuộc nhà mình, dùng **raw SQL** (`text(...)`) vì cần `DISTINCT` trên nhiều bảng + kèm thông tin phòng. Trả thêm `houses[]` có `tenantCount` để UI hiện "Gửi cho cả dãy (12 người)".

**`send_notifications`** (dòng 232) — kiểm tra chéo **quan hệ** chứ không chỉ role:

```python
allowed_ids = {r["id"] for r in get_recipients(session, sender)["recipients"]}
...
if sender.role == "LANDLORD":
    if r.role != "TENANT": raise PermissionError("Landlord chỉ gửi tenant")
    if str(r.id) not in allowed_ids:
        raise PermissionError("Chỉ được gửi cho tenant thuộc nhà của bạn")
```

Lưu ý `dict.fromkeys(receiver_ids)` (dòng 233) = khử trùng **giữ thứ tự** (khác `set()` làm mất thứ tự). Nếu client gửi 1 id 3 lần, chỉ tạo 1 notification.

---

## 8. Nhóm NGƯỜI DÙNG

### 8.1 `User_service.py` — CRUD kiểu cũ

5 hàm CRUD, có `get_password_hash`. **Điểm cần biết:** hàm này **trùng lặp** với `src/auth/security.hash_password`. Hai nguồn sự thật cho cùng một việc = nguy hiểm (sửa một chỗ, quên chỗ kia). Nếu bị hỏi "có biết code mình có chỗ nào chưa tốt không", đây là ví dụ tốt.

### 8.2 `User_manage_service.py` — 696 dòng, chủ yếu là "batch map"

Đây là file nặng nhất sau Invoice, nhưng bản chất đơn giản: **admin cần bảng người dùng có rất nhiều cột phụ** (số nhà, tên gói, hạn gói, đã đóng tiền tháng này chưa...). Nếu query từng user → N+1 khủng khiếp.

Cách làm: 7 hàm `_batch_*`, mỗi hàm 1 query cho toàn bộ danh sách:

| Hàm | Lấy gì |
|---|---|
| `_batch_avatar_map` | avatar mới nhất mỗi user |
| `_batch_paid_contract_ids` | contract đã đóng tiền tháng này |
| `_batch_tenant_monthly_billing` | tiền phòng tháng này của từng tenant |
| `_batch_house_counts` | số nhà mỗi landlord |
| `_batch_package_names` | tên gói đang dùng |
| `_batch_landlord_payment_statuses` | trạng thái thanh toán |
| `_batch_package_prices` | giá gói |

Rồi `get_all_active_users` (dòng 140) ghép 7 map lại thành 1 list. **Pattern: N+1 → 1+7.**

Hai hàm nghiệp vụ đáng chú ý:

**`create_tenant_for_landlord`** (dòng 624) — chủ trọ tạo tài khoản cho khách + lập hợp đồng **trong cùng transaction**:

```python
user = User(email=..., password=hash_password(payload.password), role="TENANT", status="ACTIVE")
session.add(user)
session.flush()                    # ← cần user.id cho Contract_service
try:
    Contract_service.create_contract(session, landlord_id,
        ContractCreate(roomId=..., tenantId=user.id, ...))
except Exception:
    session.rollback()             # ← user cũng bị rollback
    raise
```

Nếu không có `flush()` thì không có `user.id`. Nếu không có transaction chung thì tạo user xong, lập hợp đồng lỗi → còn user mồ côi.

**`set_tenant_account_status`** (dòng 679):

```python
if new_status not in ("ACTIVE", "SUSPENDED", "BANNED"): raise ValueError(...)
if actor is None or actor.role != "SUPER_ADMIN":
    raise PermissionError("Chỉ admin mới được khóa hoặc mở khóa tài khoản")
```

→ Khoá tài khoản là quyền của **admin**, không phải landlord. Landlord "xoá khách" thực chất là thanh lý hợp đồng.

---

## 9. Nhóm CÔNG KHAI

### 9.1 `Booking_service.py` — đặt phòng tức thì

```python
room = session.scalar(select(Room).where(Room.id == room_id).with_for_update())
if room.status != RoomStatus.EMPTY: raise HTTPException(400, "Phòng đã có người thuê")
if not room.isListing:              raise HTTPException(400, "Phòng này hiện không được đăng tin")
...
existing = select(Contract).join(ContractTenant)... .where(tenantId == ..., isActive == True)
if existing: raise HTTPException(409, "Bạn đã có hợp đồng thuê phòng")
```

**`with_for_update()` lần nữa** — đây là chỗ nguy hiểm nhất: 2 khách bấm "Đặt ngay" cùng lúc. Không khoá → cả 2 thấy `EMPTY` → tạo 2 hợp đồng cho 1 phòng.

Hợp đồng tạo tự động **180 ngày**, `deposit = room.price`. Đây là quyết định demo, không phải nghiệp vụ thật (hợp đồng thật do 2 bên ký). Nói được điều này là hiểu code.

Cụ thể hàm ghi những gì trong 1 transaction:

```python
contract = Contract(startDate=now, endDate=now + 180 ngày,
                    deposit=room.price, isActive=True, roomId=room.id)
session.add(ContractTenant(contractId=contract.id, tenantId=tenant_id, isMainTenant=True))
room.status = RoomStatus.RENTED
session.add(Notification(title="Có khách đặt phòng tức thì", ... receiverId=house.landlord_id))
session.commit()
return {"message": "Đặt phòng thành công", "contractId": str(contract.id), "status": "RENTED", ...}
```

Vài điểm cần nói đúng khi bảo vệ:

- `fullName`/`phone`/`note` trong `BookingRequest` **chỉ** dùng để soạn nội dung thông báo; hợp đồng gắn với tài khoản `TENANT` đang đăng nhập.
- **Không có bước chủ trọ duyệt**: đặt là hợp đồng active ngay (instant booking). Đây là hạn chế/hướng phát triển nếu muốn mô hình "khách gửi yêu cầu → chủ trọ duyệt".
- Không kiểm tra gói dịch vụ của chủ trọ trực tiếp như `create_contract`; phòng `EMPTY_FROZEN` bị chặn ở bước `status != EMPTY`.
- Chưa tạo giao dịch cọc, chưa sinh file/chữ ký điện tử.
- **Frontend**: nút đặt phòng trong `Room_info.jsx` (`handleInstantBook`, dòng 233) gọi `POST /api/rooms/{room_id}/book`; còn form "Bạn muốn ghé xem phòng?" (`Booking.jsx`) gọi `/viewing-request` — chỉ gửi thông báo, **không** tạo hợp đồng.
- **Thử Swagger**: `tenant.test@gmail.com` đang có hợp đồng TG-01 nên gọi `/book` sẽ nhận **409 "Bạn đã có hợp đồng thuê phòng"**. Cần tài khoản TENANT chưa có hợp đồng active (đăng ký mới qua `POST /api/auth/register`) rồi lấy phòng trống từ `GET /api/rooms/listings`.

`request_room_viewing` chỉ tạo notification cho chủ trọ, không ghi bảng khác — "hẹn xem phòng" là thông tin mềm.

### 9.2 `Review_service.py` — chặn review rác

```python
is_renting = select(Contract.id).join(ContractTenant).where(
    Contract.roomId == data.roomId, ContractTenant.tenantId == tenant_id,
    Contract.isActive == True)
if not is_renting:
    raise HTTPException(403, "Bạn chỉ có thể đánh giá phòng mình đang thuê!")

already_reviewed = select(Review.id).where(Review.roomId == ..., Review.tenantId == ...)
if already_reviewed:
    raise HTTPException(409, "Bạn đã đánh giá phòng này rồi")
```

Hai guard: **chỉ người đang thuê** và **1 review/phòng/người**. Đây là cách chống "seeding" đánh giá ảo — điểm nhấn nếu thầy hỏi về marketplace.

Chỗ này raise `HTTPException` **trong service** → phạm Luật tầng (xem mục 11).

---

## 10. Nhóm CẤU HÌNH & CRUD mỏng

### 10.1 `Landlord_setting_service.py`

Mỗi chủ trọ có 1 dòng cấu hình: giá điện/nước mặc định, ngày chốt, ngày hạn, phí trễ, tiền tố QR.

```python
DEFAULT_SETTING = {"curfewTime": "23:00", "electricityPrice": Decimal("3500"),
                   "waterPrice": Decimal("25000"), "cutoffDate": 25, "dueDate": 5,
                   "lateFeeDaily": Decimal("10000"), "qrTransferPrefix": "TIEN TRO", ...}
```

`get_setting` **không** trả lỗi khi chưa có dòng nào — trả default trộn với thông tin user:

```python
if setting is None:
    return {**DEFAULT_SETTING, "landlordId": user.id, "hostName": user.name,
            "email": user.email, "hotline": user.phone or "", "updatedAt": None}
```

→ FE luôn có object đầy đủ để render form. Pattern "default object" rất nên học: đừng trả `null` rồi bắt FE tự xử lý.

`save_setting` validate số âm:

```python
for field in ("electricityPrice", "waterPrice", "lateFeeDaily"):
    if data.get(field) is not None and data.get(field) < 0:
        raise ValueError("Đơn giá không được âm")
```

### 10.2 `System_Configuration.py` — singleton + upsert

**Singleton config** (toàn hệ thống chỉ 1 dòng):

```python
def get_system_config(session):
    return session.execute(select(SystemConfig).limit(1)).scalar_one_or_none()
```

`update_system_config` dùng `insert().returning()` / `update().returning()` — lấy lại object trong cùng một câu SQL, không cần `refresh()`.

**`get_payment_account`** có comment rất thật:

```python
# DB có thể chứa nhiều bản ghi trùng userId (dữ liệu cũ), ưu tiên bản đang
# hoạt động và mới cập nhật nhất thay vì làm API trả 500.
.order_by(PaymentAccount.isActive.desc(), PaymentAccount.updatedAt.desc()).limit(1)
```

→ Đây là "phòng thủ trước dữ liệu bẩn". Trong đồ án, dữ liệu do seed script sinh ra nên dễ trùng; thà lấy bản mới nhất còn hơn API chết. Nói được điều này chứng tỏ bạn hiểu vì sao code có `.limit(1)`.

### 10.3 CRUD mỏng (7 file)

`Amenity_service`, `Room_category_service`, `Room_amenity_service`, `Image_service`, `Invoice_detail_service`, `Package_service`, `Subscription_payment_service`.

Tất cả cùng một khuôn, không có nghiệp vụ:

```python
def get_x(session, id): ...
def get_xs(session, ...): ...
def add_x(session, create): session.add(...); session.commit(); session.refresh(...)
def update_x(session, id, new): setattr từng field; commit
def delete_x(session, id): session.delete(...); commit
```

Một ngoại lệ đáng biết: `Room_amenity_service.set_room_amenities` (dòng 53) — thay **toàn bộ** tiện nghi của phòng (xoá hết rồi thêm lại) thay vì diff. Đơn giản, đúng cho UI checkbox, nhưng tốn write.

---

## 11. Điểm chưa đẹp trong code

Biết trước để **không bị bất ngờ**, và để trả lời câu "em thấy code mình còn gì cần cải thiện?".

| # | Vấn đề | Ở đâu | Nên sửa thành |
|---|---|---|---|
| 1 | Service ném `HTTPException` → tầng nghiệp vụ biết HTTP | `Review_service.py`, `Booking_service.py`, `Expense_service.py` | Ném `ValueError`/`PermissionError`, router đổi |
| 2 | Hai service cùng quản lý `Notification` | `Notification_service` vs `Notify_service` | Gộp, xoá bản CRUD thô |
| 3 | Hai hàm hash password | `User_service.get_password_hash` vs `auth/security.hash_password` | Chỉ dùng `security.hash_password` |
| 4 | `datetime.utcnow()` (naive) trộn với `datetime.now(timezone.utc)` (aware) | `Room_service.get_room_quota:114`, `Contract_service:258`, `Reminder_service:34`, `Dashboard_service:34` | Thống nhất UTC aware ở mọi nơi |
| 5 | N+1 trong list đăng ký dịch vụ | `Service_registration_service.py:136-142` (query tenant mỗi dòng) | Batch map như `_get_tenant_map` |
| 6 | Dedupe reminder dựa vào so sánh `content` | `Reminder_service._create_reminder` | Thêm `dedupeKey` + unique index |
| 7 | CRUD cũ còn nằm cạnh code mới | `Invoice_service` 27–96, `User_service`, `Subscription_service` | Xoá hoặc tách `legacy/` |
| 8 | `except Exception: raise e` (mất traceback gốc đẹp hơn nếu `raise`) | `House_service:139`, `Expense_service:45` | Dùng `raise` trần |
| 9 | Không có test tự động | cả project | pytest + SQLite in-memory cho `_collect_invoice_lines` |
| 10 | Enum phải `ALTER TYPE` thủ công lúc start | `Landlord_freeze_service:185` | Alembic migration |

Điểm 4 là **bug tiềm ẩn thật**, không chỉ là style: so sánh naive với aware sẽ nổ `TypeError` hoặc lệch 7 tiếng (múi giờ VN). Nếu bị hỏi sâu, đây là chỗ bạn thể hiện mình đọc code chứ không chỉ chạy được.

---

## 12. Từ điển SQLAlchemy

Mọi thứ lặp đi lặp lại trong project, giải thích 1 lần:

| Cú pháp | Nghĩa | Gặp ở |
|---|---|---|
| `select(A, B)` | `SELECT a.*, b.*` | khắp nơi |
| `.select_from(X)` | nói rõ bảng gốc khi `FROM` không suy ra được | `Invoice_service:120` |
| `.join(Y, Y.id == X.yId)` | `INNER JOIN` | khắp nơi |
| `.outerjoin(Y, ...)` | `LEFT JOIN` (giữ dòng không khớp) | `get_invoice_candidates`, `get_tenant_invoices` |
| `.label("x")` | đặt alias cột → `row.x` | `room_name`, `replyCount` |
| `.where(*conditions)` | nối nhiều điều kiện bằng `AND` | `get_invoice_list` |
| `.in_([...])` / `.not_in(...)` | `IN (...)` / `NOT IN (...)` | batch map |
| `not_(col.in_(subq))` | `NOT (col IN (...))` — an toàn với NULL | `sync_all_landlords` |
| `.exists()` | `EXISTS (...)` | `Dashboard_service:141` |
| `func.count()` / `.filter(cond)` | `COUNT(*)` / `COUNT(*) FILTER (WHERE ...)` | `House_service` |
| `func.coalesce(x, 0)` | `COALESCE(x, 0)` — thay NULL | `House_service`, Dashboard |
| `func.lower(col)` | `LOWER(col)` — so sánh không phân biệt hoa thường | `Service_service` |
| `func.to_char(date, 'YYYY-MM')` | format ngày → chuỗi (Postgres) | `get_revenue_chart` |
| `session.scalar(...)` | lấy **1 giá trị** đầu tiên | đếm, check tồn tại |
| `session.scalars(...)` | lấy list **object** | danh sách model |
| `session.execute(...).all()` | lấy list **row tuple** (nhiều bảng) | join nhiều bảng |
| `.first()` / `.one_or_none()` | 1 row hoặc None | |
| `session.get(Model, id)` | `SELECT ... WHERE pk = id` (có cache identity map) | |
| `session.get(Model, (pk1, pk2))` | lấy theo composite PK | `ContractTenant` |
| `session.add()` | đưa object vào session (chưa ghi DB) | |
| `session.flush()` | đẩy INSERT/UPDATE xuống DB, **chưa commit** (lấy được id) | `create_contract` |
| `session.commit()` | chốt transaction | |
| `session.refresh(obj)` | đọc lại object từ DB (lấy default, `updatedAt`...) | sau commit |
| `session.delete(obj)` | `DELETE` | CRUD |
| `update(Model).where(...).values(...)` | bulk `UPDATE`, không load object | freeze service |
| `case((cond, value), ..., else_=...)` | `CASE WHEN ...` trong SQL | freeze service |
| `literal("IN")` | hằng số làm cột (cho UNION) | `CashFlow_service` |
| `union_all(q1, q2, q3)` | `UNION ALL` | `CashFlow_service` |
| `.with_for_update()` | `SELECT ... FOR UPDATE` (khoá dòng) | `Booking_service`, `collect_invoice_payment` |
| `aliased(User)` | alias bảng để self-join | `get_admin_tickets_view` |
| `.subquery()` | biến query thành bảng con | `reply_count_subq` |
| `IntegrityError` | vi phạm constraint (unique/FK) → phải `rollback()` | `create_invoice_for_contract` |
| `model_dump(exclude_unset=True)` | chỉ lấy field client **thực sự gửi** (PATCH) | `update_*` |
| `model_dump(exclude_none=True)` | bỏ field `None` | `add_expense` |
| `ConfigDict(from_attributes=True)` | cho Pydantic đọc object ORM (`model_validate(room)`) | `*Response` schema |
| `datetime.now(timezone.utc)` | thời gian **có** timezone (đúng) | code mới |

---

## 13. Checklist tự đọc một service mới

Khi mở một file lạ trong `src/services/`, đọc theo 6 bước:

1. **Đọc import** — biết nó chạm những bảng nào. `from src.models import ...` chính là danh sách bảng liên quan.
2. **Đọc tên hàm** — project đặt tên rất đều: `get_*` (đọc), `add_*`/`create_*` (tạo), `update_*`, `delete_*`/`cancel_*`/`terminate_*` (huỷ), `sync_*` (đồng bộ), `check_*` (kiểm tra + tác dụng phụ), `_private` (helper).
3. **Tìm các `raise`** — đó là toàn bộ luật nghiệp vụ. Mỗi `raise` đọc thành một câu: "nếu X thì không cho làm Y".
4. **Tìm `select(`** — hiểu nó đọc dữ liệu gì, join qua đâu. Từ bảng join suy ra quan hệ.
5. **Tìm `commit()`** — biết ranh giới transaction. Nhiều `commit()` trong một hàm = nhiều transaction (khác với `flush()`).
6. **Xem router gọi nó thế nào** — `grep "TênService.tên_hàm" src/router/` để biết endpoint nào dùng, quyền gì, đổi exception thành HTTP code nào.

---

## Phụ lục: đọc 1 request cụ thể từ đầu đến cuối

**"Chủ trọ bấm Xuất hoá đơn tháng 12"**

| Bước | File:dòng | Việc |
|---|---|---|
| 1 | `Invoice_router.py:107` | `POST /invoice/generate-all`, `require_role("LANDLORD","SUPER_ADMIN")` |
| 2 | `auth_router.py:82` | `require_role` → `get_current_user` → decode JWT → `session.get(User)` → check ACTIVE |
| 3 | `auth_router.py:76` | Nếu LANDLORD → `sync_landlord_freeze_state` (tự mở/đóng băng) |
| 4 | `Invoice_service.py:488` | `create_invoices_for_month` |
| 5 | `Invoice_service.py:416` | `get_invoice_candidates` — `outerjoin` Invoice cùng tháng |
| 6 | `Invoice_service.py:501` | `create_invoice_for_contract` từng phòng |
| 7 | `Invoice_service.py:320` | `_build_invoice_data` — validate `YYYY-MM`, chặn trùng |
| 8 | `Invoice_service.py:224` | `_collect_invoice_lines` — tiền phòng + điện/nước + mặc định + đăng ký |
| 9 | `Invoice_service.py:369` | Ghi `Invoice` + `flush()` + N `InvoiceDetail` + `commit()` |
| 10 | `Invoice_service.py:462` | `_notify_tenants` — notification cho khách |
| 11 | `Invoice_service.py:520` | Notification tổng kết cho chủ trọ |
| 12 | `Invoice_router.py:113` | Trả `{"billingMonth", "createdCount", "skippedCount", "notifiedCount", "failed"}` |

Đó là toàn bộ "một request chạy như thế nào" — bạn có thể kể đúng 12 bước này khi thầy hỏi "giải thích luồng xuất hoá đơn".
