# TroHub - Project Architecture & Feature Map

## 1. Công nghệ sử dụng (Tech Stack)

- **Frontend**: ReactJS (Vite), Tailwind CSS, React Router v6, Lucide Icons.
- **Backend**: FastAPI (Python), SQLAlchemy 2.0, Pydantic v2, PostgreSQL.
- **Auth**: JWT Token (lưu ở `localStorage` với key `trohub_user`).

## 2. Cấu trúc thư mục (Directory Structure)

### 2.1. Backend (FastAPI) - `/backend`

```text
backend/
├── main.py                 # File khởi chạy, config CORS, Include các Router
├── .env                    # Biến môi trường (DATABASE_URL, JWT_SECRET)
└── src/
    ├── config/
    │   └── database.py     # Khởi tạo Engine, SessionLocal, hàm get_session (Dependency)
    ├── models/             # Chứa các class SQLAlchemy map với bảng DB
    │   ├── User.py         # Bảng User (Admin, Landlord, Tenant)
    │   ├── House.py        # Bảng Dãy trọ
    │   ├── Room.py         # Bảng Phòng trọ
    │   ├── RoomImage.py    # Bảng Ảnh phòng (1 phòng - N ảnh)
    │   ├── Contract.py     # Bảng Hợp đồng
    │   └── ...
    ├── schema/             # Chứa các class Pydantic (Validate Request/Response)
    │   ├── room.py         # RoomCreate, RoomResponse
    │   ├── user.py         # UserCreate, UserResponse
    │   └── ...
    ├── routers/            # Tầng Controller: Chỉ nhận Request, gọi Service, trả Response
    │   ├── auth_router.py  # API Login, Register, Me
    │   ├── room_router.py  # API CRUD Phòng
    │   ├── admin_router.py # API Dashboard, Quản lý user
    │   └── ...
    └── services/           # Tầng Business Logic: Chứa các hàm query DB, tính toán
        ├── Room_service.py # Xử lý logic thêm/sửa/xóa phòng, lấy ảnh
        ├── User_service.py # Xử lý logic user
        └── ...
```

frontend/
├── vite.config.js
├── tailwind.config.js
└── src/
├── App.jsx # Chứa toàn bộ cấu hình Route (HomeLayout, MainLayout, Login)
├── services/
│ └── api.js # Cấu hình Axios/Fetch instance (có gắn sẵn BaseURL)
├── layouts/ # Layout khung (không chứa logic nghiệp vụ)
│ ├── HomeLayout.jsx # Dùng cho Guest & Tenant (có <HomeHeader /> + <Outlet />)
│ └── MainLayout.jsx # Dùng cho Admin & Landlord (có <Sidebar /> + <Header />)
├── components/
│ ├── ui/ # CÁC COMPONENT DÙNG CHUNG (Reusable)
│ │ ├── Modal.jsx # Modal popup chuẩn
│ │ ├── Badge.jsx # Nhãn trạng thái (Xanh/Đỏ/Vàng)
│ │ ├── ImageGrid.jsx # Khối ghép 1-3 ảnh (Dùng cho RoomCard)
│ │ ├── RoomCard.jsx # Card hiển thị thông tin phòng
│ │ └── ...
│ ├── layouts/ # Header, Sidebar, Footer
│ │ ├── HomeHeader.jsx # Header động theo role (Guest, Tenant, Admin, Landlord)
│ │ └── Sidebar.jsx # Sidebar cho Admin/Landlord
│ └── pages/ # CÁC TRANG CHÍNH (Screens)
│ ├── HomePage.jsx
│ ├── login_page.jsx
│ ├── AdminDashboard.jsx
│ ├── Room-manage.jsx
│ └── ...

---

## 3. Luồng hoạt động cốt lõi (Core Business Flows)

### 3.1. Luồng Phân quyền & Điều hướng (Auth & Routing Flow)

1. User đăng nhập thành công (`POST /auth/login`).
2. Backend trả về `access_token` và thông tin `user` (kèm `role`).
3. Frontend lưu `user` vào `localStorage` với key `"trohub_user"`.
4. Khi load lại trang, React Router sẽ đọc `user.role` để quyết định hiển thị Layout:
   - `SUPER_ADMIN` hoặc `LANDLORD`: Render `<MainLayout />` (có Sidebar).
   - `TENANT` hoặc `GUEST` (chưa login): Render `<HomeLayout />` (có HomeHeader).
5. Các trang con bên trong Layout được render qua thẻ `<Outlet />`.

### 3.2. Luồng Tạo Hợp Đồng (Landlord)

1. Landlord chọn một Phòng đang trống (`Room.status == 'EMPTY'`).
2. Landlord chọn một Tenant (từ danh sách User có role `TENANT`).
3. Frontend gọi API `POST /contracts` với body: `{ roomId, tenantId, startDate, endDate, deposit }`.
4. Backend xử lý:
   - Tạo bản ghi mới trong bảng `Contract`.
   - Cập nhật trạng thái phòng: `Room.status = 'RENTED'`.
   - (Tùy chọn) Thêm bản ghi vào bảng `ContractTenant` để quản lý người ở ghép.
5. Trả về thông tin Hợp đồng vừa tạo.

### 3.3. Luồng Tạo Hóa Đơn Tự Động (Landlord)

1. Hàng tháng, Landlord vào trang "Ghi điện nước".
2. Nhập chỉ số mới (`newValue`) cho từng Dịch vụ (Điện, Nước). Hệ thống tự lấy `oldValue` từ tháng trước.
3. Backend lưu vào bảng `MeterReading`.
4. Landlord bấm "Tạo hóa đơn".
5. Backend tính toán:
   - `totalAmount` = `Room.price` (tiền phòng) + (`newValue` - `oldValue`) \* `Service.price` (tiền điện/nước) + Các phí cố định (Rác, Wifi, v.v.)
   - Tạo bản ghi `Invoice` (status = 'UNPAID').
   - Tạo các bản ghi chi tiết trong `InvoiceDetail`.
6. Tenant vào xem Hóa đơn của mình.

### 3.4. Luồng Thanh Toán (Tenant)

1. Tenant vào trang Hóa đơn (`/profile` -> tab Hóa đơn).
2. Bấm "Thanh toán", hiển thị Modal chứa mã VietQR.
3. Mã QR được sinh tự động từ cấu hình STK của Landlord (lấy từ bảng `PaymentConfig`).
4. Tenant quét mã QR, chuyển khoản.
5. Landlord nhận tiền, vào xác nhận thanh toán.
6. Backend cập nhật `Invoice.amountPaid` và `Invoice.status = 'PAID'`.

### 3.5. Luồng Xử lý Sự cố (Ticket)

1. Tenant tạo yêu cầu sửa chữa (`POST /tickets`), đính kèm mô tả và URL ảnh chụp (nếu có).
2. Landlord nhận thông báo, vào xem Ticket.
3. Landlord phản hồi (tạo `TicketReply`).
4. Trạng thái Ticket được cập nhật: `OPEN` -> `IN_PROGRESS` -> `RESOLVED`.

### 3.6. Luồng Quản lý Hình ảnh (Image Flow)

- **Để tối ưu hóa, đồ án KHÔNG upload file trực tiếp.**
- **Ảnh Avatar**: Lưu ở bảng `Image`. Mỗi user có 1 avatar (`userId`).
- **Ảnh phòng**: Lưu ở bảng `RoomImage`. Mỗi phòng có N ảnh (`roomId`).
- Frontend gửi URL ảnh (dạng string text) lên Backend. Backend chỉ lưu string này vào DB.
