# TroHub — Hệ thống quản lý nhà trọ

Đồ án **Niên luận cơ sở ngành Khoa học Máy tính** — ứng dụng web hỗ trợ chủ trọ và khách thuê quản lý vận hành nhà trọ trên một nền tảng thống nhất.

## Tính năng chính

- **Quản lý hợp đồng & thành viên:** Lập/thanh lý hợp đồng, quản lý người thuê chính và người ở ghép (*cotenant*) dùng chung một hợp đồng và hoá đơn.
- **Hoá đơn & thanh toán:** Lập hoá đơn theo tháng (tiền phòng, điện/nước, dịch vụ phát sinh), ghi nhận thanh toán và khoá hoá đơn sau khi hoàn tất.
- **Dịch vụ & phân quyền:** Đăng ký/huỷ dịch vụ theo đúng quyền hạn (người đăng ký, người thuê chính hoặc chủ trọ).
- **Thông báo & phản hồi:** Cập nhật trạng thái qua thông báo trong hệ thống, quản lý chỉ số điện/nước và phản hồi ticket.

## Công nghệ sử dụng

- **Backend:** Python, FastAPI, SQLAlchemy, PostgreSQL
- **Frontend:** ReactJS, Vite, Tailwind CSS

## Cấu trúc thư mục

```text
TroHub/
├── BE/backend/        # Backend FastAPI + PostgreSQL
├── FE/my-react-app/   # Frontend React + Vite
└── .gitignore
```

---

## 1. Cài đặt & chạy Backend (BE)

> **Yêu cầu:** Python 3.10+ và PostgreSQL đang chạy ở port `5432` (database `hethong_ql_nha_tro`).

```powershell
cd BE/backend
$env:PYTHONIOENCODING='utf-8'

# Tạo và kích hoạt môi trường ảo
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Cài đặt thư viện
pip install -r requirements.txt

# Khởi chạy server dev
fastapi dev main.py --port 8000
```

- API base URL: `http://localhost:8000`
- Tài liệu API (Swagger UI): `http://localhost:8000/docs`
- Cấu hình kết nối DB: đặt trong file `.env` (không commit mật khẩu lên repository).

> **Lưu ý:** Nếu sửa code BE mà WatchFiles chưa tự reload, hãy dừng tiến trình `fastapi`/`uvicorn` rồi chạy lại.

---

## 2. Cài đặt & chạy Frontend (FE)

> **Yêu cầu:** Node.js 18+

```powershell
cd FE/my-react-app
npm install
npm run dev
```

- Dev server: `http://localhost:5173` (hoặc `http://localhost:5174` tuỳ cổng khả dụng)
- Build production: `npm run build`

---

## 3. Tài khoản demo

Mật khẩu chung cho toàn bộ tài khoản demo: **`123456`**

| Vai trò | Email | Mô tả |
| :--- | :--- | :--- |
| **Chủ trọ** | `landlord.test@gmail.com` | Quản lý nhà Garden View, phòng `TG-07` |
| **Người thuê chính** | `my.doan@gmail.com` | Đoàn Hải My — đứng tên hợp đồng `TG-07` |
| **Người ở ghép** | `thu.cotenant@gmail.com` | Lê Minh Thư — ở ghép tại phòng `TG-07` |
| **Khách mới** | `khachmoi.demo@gmail.com` | Nguyễn Văn Mới — tự đăng ký tại `/login` → *Người thuê trọ* |

Một số tài khoản ở ghép phụ khác có sẵn: `bao.cotenant@gmail.com`, `han.cotenant@gmail.com`, `nam.cotenant@gmail.com`, `ha.cotenant@gmail.com`, `khoa.cotenant@gmail.com`.

---

## 4. Kịch bản luồng nghiệp vụ tiêu biểu

Luồng kiểm thử chính được thiết kế quanh phòng **`TG-07`** với 3 vai trò: **Người thuê chính → Người ở ghép → Chủ trọ**.

1. **Chuẩn bị hoá đơn:** Chủ trọ lập sẵn hoá đơn tháng `12/2026` cho phòng `TG-07` (`6.815.000đ`, trạng thái *Chưa thanh toán*).
2. **Người thuê chính (`/profile`, `/report/services`):** Xem hợp đồng chung gồm 2 thành viên, có quyền *Hủy thuê phòng*, đăng ký thêm dịch vụ *Dọn phòng* (`+150.000đ` → `6.965.000đ`).
3. **Người ở ghép (`/profile`, `/report/services`):**
   - Xem chung hợp đồng và hoá đơn với người thuê chính, chỉ có nút *Rời phòng* (không được tự huỷ hợp đồng cả phòng).
   - Đăng ký/huỷ dịch vụ của chính mình (*Bảo trì máy lạnh* `200.000đ`), không thấy nút huỷ ở dịch vụ của người thuê chính.
   - Thanh toán hộ hoá đơn chung (`6.965.000đ`) — sau khi thanh toán, hoá đơn được khoá trạng thái `PAID`.
   - Rời phòng mà không làm gián đoạn hợp đồng của người thuê chính; vẫn giữ lịch sử hoá đơn cũ để đối soát.
4. **Chủ trọ (`/invoices`, `/contracts`):** Theo dõi hoá đơn đã thanh toán, quản lý thành viên phòng `TG-07` và thêm tài khoản khách mới (`Nguyễn Văn Mới`) vào trực tiếp hợp đồng đang hiệu lực.

---

## 5. Giới hạn hiện tại & Lưu ý

- **Không realtime:** Sau khi thao tác ở một tài khoản, cần tải lại trang (**F5**) ở các cửa sổ khác để thấy dữ liệu mới nhất.
- **Thanh toán mô phỏng:** Chưa tích hợp cổng thanh toán thật và không hỗ trợ thu tiền một phần; nút *Thanh toán* chỉ ghi nhận trạng thái đã thanh toán.
- **Khoá hoá đơn:** Hoá đơn ở trạng thái `PAID` sẽ bị khoá cứng, không thể chỉnh sửa dịch vụ hay thanh toán lại.
- **Phạm vi khác:** Chưa có chữ ký số, tự động gia hạn hợp đồng hay tự động sinh chi phí từ ticket.
