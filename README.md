# TroHub - Hệ thống quản lý nhà trọ (Niên luận cơ sở ngành KHMT)

Ứng dụng quản lý nhà trọ cho chủ trọ và khách thuê, hỗ trợ:

- Lập/com thanh lý hợp đồng, quản lý người thuê chính và người ở ghép (cotenant).
- Lập hóa đơn tháng (tiền phòng + điện/nước + dịch vụ), thanh toán, thông báo.
- Đăng ký/hủy dịch vụ thêm, chỉ số điện/nước, phản hồi ticket.

## Cấu trúc

- `BE/backend/` - Backend FastAPI + PostgreSQL (local).
- `FE/my-react-app/` - Frontend React + Vite.

---

## 1. Chạy Backend (BE)

```powershell
cd D:\Code\NienLuan\BE\backend
$env:PYTHONIOENCODING='utf-8'
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
fastapi dev main.py --port 8000
```

- BE chạy tại `http://localhost:8000`
- Swagger docs: `http://localhost:8000/docs`
- Log chạy: `%TEMP%\be_dev.log`, lỗi: `%TEMP%\be_dev_err.log`
- Nếu sửa code BE, hãy kill `fastapi.exe`/`python.exe` chứa `fastapi|uvicorn` rồi start lại (WatchFiles đôi khi không reload ổn định).

DB local: PostgreSQL `hethong_ql_nha_tro`, user `postgres`/`huylam6`, port `5432`.

---

## 2. Chạy Frontend (FE)

```powershell
cd D:\Code\NienLuan\FE\my-react-app
npm install
npm run dev        # http://localhost:5174 or http://localhost:5173
npm run build      # build production
```

---

## 3. Tài khoản demo (mật khẩu hết: 123456)

| Vai trò          | Email                                      | Mô tả                                |
| ---------------- | ------------------------------------------ | ------------------------------------ |
| Chủ trọ          | `landlord.test@gmail.com`                  | Quản lý nhà Garden View, phòng TG-07 |
| Người thuê chính | `my.doan@gmail.com` (Doàn Hải My)          | Chủ hợp đồng TG-07                   |
| Người ở ghép     | `thu.cotenant@gmail.com` (Lê Minh Thư)     | Ở ghép TG-07                         |
| Khách mới        | `khachmoi.demo@gmail.com` (Nguyễn Văn Mới) | Tự đăng ký `/login` → Người thuê trọ |

Tài khoản ở ghép khác có sẵn: `bao.cotenant@gmail.com`, `han.cotenant@gmail.com`, `nam.cotenant@gmail.com`, `ha.cotenant@gmail.com`, `khoa.cotenant@gmail.com`.

---

## 4. Quy trình nghiệp vụ chuẩn (demo)

### 4.1 Chuẩn bị trước khi quay/demo

1. Chạy script reset dữ liệu về baseline demo:
   ```powershell
   $env:PYTHONIOENCODING='utf-8'; python "C:\Users\HUY\AppData\Local\Temp\opencode\demo_reset.py"
   ```
   (nằm trong `D:\Code\NienLuan\BE\backend`)
2. Mở 4 cửa sổ ẩn distinct: A (chủ trọ), B (người thuê chính), C (người ở ghép), D (khách mới).

### 4.2 Hóa đơn chung (chủ trọ lập trước khi khách thanh toán)

- Chủ trọ vào `/invoices` → tháng **12/2026** → dòng **TG-07** → bấm **Tạo hóa đơn** (tạo ngay, không có modal xác nhận).
- Hóa đơn tháng 12 = 6.815.000đ (phòng 5.760.000 + điện/nước/rác/wifi), trạng thái **Chưa thanh toán**.
- Cột khách thuê hiển thị người thuê chính + dòng phụ "Ở ghép: ..." — cả phòng dùng chung 1 hóa đơn.

> **Quan trọng:** Nếu chưa lập hóa đơn, khách bấm “Thanh toán” sẽ nhận lỗi **409** “Hoá đơn tháng này chưa được lập. Vui lòng liên hệ chủ trọ để tạo hoá đơn trước khi thanh toán.” Không tự sinh hóa đơn khi chưa có.

### 4.3 Người thuê chính (B) và người ở ghép (C)

Cả hai F5 `/profile` → tab **Phòng & Hợp đồng**:

- B (chính): thấy “Bạn là người thuê chính”, nút **Hủy thuê phòng**.
- C (ghép): thấy “Bạn là người ở ghép — dùng chung hóa đơn với người thuê chính”, nút **Rời phòng**.
- Khối **Thành viên trong hợp đồng (2)**: My badge “Người thuê chính”, Thư badge “Ở ghép”.

Tab **Lịch sử hóa đơn**: cả hai thấy chung hóa đơn tháng 12 (6.815.000đ, Chưa thanh toán), tab **Đóng tiền** xuất hiện cho cả hai.

### 4.4 Dịch vụ & phân quyền

- C vào `/report/services` → tháng 12/2026 → đăng ký **Bảo trì máy lạnh 200.000đ** → hóa đơn lên 7.015.000đ.
- B đăng ký **Dọn phòng 150.000đ** → hóa đơn lên 7.165.000đ.
- C xem mục **Đã đăng ký**: dòng Dọn phòng của B **không có nút Huỷ**; dòng Bảo trì của C **có nút Huỷ**. C bấm Huỷ → về 6.965.000đ.
- Quy tắc huỷ: chỉ người đăng ký, người thuê chính, hoặc chủ trọ sở hữu nhà.

### 4.5 Người ở ghép thanh toán hộ

- C vào `/profile` → **Lịch sử hóa đơn** → bấm **Thanh toán** → tab **Đóng tiền** (6.965.000đ) → bấm **Thanh toán**.
- Hóa đơn chuyển **Đã thanh toán**, khoá cứng. Chủ trọ và B nhận thông báo.

### 4.6 Người ở ghép rời phòng

- C vào `/profile` → **Phòng & Hợp đồng** → **Rời phòng** → tick đồng ý → **Xác nhận rời phòng**.
- Hợp đồng của B và thành viên khác vẫn tiếp tục; hóa đơn chung & tiền cọc do B với chủ trọ quyết toán.
- Tab **Đóng tiền** của C biến mất, **Lịch sử hóa đơn** vẫn giữ hóa đơn cũ.

### 4.7 Thêm người ở ghép vào hợp đồng đã có

- Chủ trọ A vào `/contracts` → tìm TG-07 → bấm icon **2 người** (Quản lý người ở ghép) → tìm khách mới → **Thêm**.
- Điều kiện: hợp đồng còn hiệu lực, khách ACTIVE chưa thuê phòng khác, không vượt `Room.capacity`.
- Thêm/gỡ người ở ghép **không tự gửi thông báo**.

### 4.8 Người thuê chính hủy hợp đồng (tuỳ chọn)

- B bấm **Hủy thuê phòng** → hợp đồng kết thúc, phòng về trống, tất cả thành viên chuyển `isActive=False`.

---

## 5. Lưu ý khi demo

- Hệ thống **không realtime**: các cửa sổ khác phải **F5** mới thấy thay đổi.
- Nút **Tạo hóa đơn** tạo ngay, không hỏi xác nhận — chỉ bấm đúng dòng TG-07, ghi lại ID để dọn dữ liệu sau demo.
- Không thu một phần, không cổng thanh toán thật, không chữ ký số, không tự động gia hạn, không tự sinh Expense từ ticket.
- Hóa đơn đã PAID thì khoá cứng: không sửa dịch vụ, không thanh toán lại.
- Nếu chạy lại reset: phải tạo lại hóa đơn TG-07 tháng 12 và tạo lại tài khoản khách mới.

---

## 6. Dọn dữ liệu sau demo

Chạy lại `demo_reset.py` để khôi phục baseline, xoá khách mới, trả Thư về ở ghép active, TG-07 chưa có hóa đơn 12/2026.

---
