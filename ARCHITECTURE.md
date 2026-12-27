NienLuan/
├── ARCHITECTURE.md # Tài liệu kiến trúc & luồng nghiệp vụ dự án
├── .gitignore # Danh sách file/thư mục bỏ qua khi commit Git
├── uploads/ # Thư mục lưu file upload ở cấp root (nếu dùng)
│
├── BE/
│ └── backend/ # Mã nguồn Backend (FastAPI + SQLAlchemy + PostgreSQL)
│ ├── main.py # Entry point FastAPI: config CORS, mount static, gắn router
│ ├── pyproject.toml # Cấu hình project & dependencies Python (uv)
│ ├── uv.lock # Lockfile dependencies của uv
│ ├── .env # Biến môi trường (DATABASE*URL, JWT_SECRET, ...)
│ ├── .python-version # Phiên bản Python của dự án
│ ├── package.json # Cấu hình package phụ trợ (Node)
│ ├── test.py # File test nhanh / thử nghiệm
│ ├── README.md # Hướng dẫn chạy Backend
│ ├── uploads/ # Lưu trữ ảnh upload (phòng, ticket, avatar, ...)
│ ├── scripts/ # Các script seed và dọn dẹp dữ liệu mẫu
│ │ ├── seed_demo_data.py # Tạo dữ liệu demo tổng thể
│ │ ├── seed_admin_expenses.py # Tạo dữ liệu chi phí mẫu cho Admin
│ │ ├── seed_cotenants.py # Tạo dữ liệu người ở ghép mẫu
│ │ ├── seed_landlord_settings.py # Tạo cấu hình mẫu cho Landlord
│ │ └── clean_demo_data.py # Xóa dữ liệu demo
│ ├── sql/ # Script SQL migration / chỉnh schema thủ công
│ │ ├── add_ticket_image.sql # Thêm bảng/cột ảnh cho ticket
│ │ ├── multi_tenant_per_contract.sql # Hỗ trợ nhiều người thuê/hợp đồng
│ │ └── single_tenant_per_contract.sql # Chế độ 1 người thuê/hợp đồng
│ ├── tests/ # Script kiểm thử tự động & báo cáo kết quả
│ │ ├── autotest_full_flow.py # Test tự động toàn bộ luồng chính
│ │ ├── autotest_freeze_flow.py # Test luồng đóng băng tài khoản Landlord
│ │ └── *.md / _.log # Báo cáo và log lần chạy test gần nhất
│ └── src/ # Mã nguồn nghiệp vụ chính của Backend
│ ├── auth/
│ │ └── security.py # Mã hóa mật khẩu, tạo/verify JWT & lấy user hiện tại
│ ├── config/
│ │ └── database.py # Engine, SessionLocal & dependency get_session
│ ├── controllers/ # Thư mục dự phòng cho tầng controller
│ ├── middlewares/ # Thư mục dự phòng cho middleware
│ ├── untils/ # Thư mục dự phòng cho các hàm tiện ích
│ ├── models/ # SQLAlchemy Models ánh xạ bảng DB (29 file)
│ │ ├── Enum.py # Các kiểu Enum dùng chung (role, status, ...)
│ │ ├── User.py, Image.py # Người dùng & ảnh đại diện
│ │ ├── House.py, Room.py, RoomCategory.py, RoomImage.py, Amenity.py, Room_amenity.py
│ │ │ # Dãy trọ, phòng, loại phòng, ảnh & tiện ích phòng
│ │ ├── Contract.py, Contract_tenant.py
│ │ │ # Hợp đồng thuê & người ở ghép
│ │ ├── Service.py, Service_registration.py, Meter_reading.py
│ │ │ # Dịch vụ, đăng ký dịch vụ & chỉ số điện/nước
│ │ ├── Invoice.py, Invoice_detail.py, Invoice_payment.py, Expense.py
│ │ │ # Hóa đơn, chi tiết, thanh toán & chi phí
│ │ ├── Ticket.py, TicketImage.py, TicketReply.py, Review.py, Notification.py
│ │ │ # Sự cố, ảnh/phản hồi sự cố, đánh giá & thông báo
│ │ └── Package.py, Subcription.py, Subcription_payment.py, PaymentAccount.py,
│ │ Landlord_setting.py, SystemConfig.py
│ │ # Gói SaaS, đăng ký gói, tài khoản NH & cấu hình hệ thống
│ ├── schema/ # Pydantic Schemas validate Request/Response (28 file)
│ │ └── _.py # Schema tương ứng từng domain (user, room, contract, ...)
│ ├── router/ # API Endpoints / Routes (22 file)
│ │ ├── auth*router.py, user_router.py, user_manage_router.py
│ │ ├── admin_router.py, landlord_router.py, System_router.py
│ │ ├── House_router.py, Room_router.py, Contract_router.py
│ │ ├── Service_router.py, Service_registration_router.py, Meter_reading_router.py
│ │ ├── Invoice_router.py, CashFlow_router.py, Payment_account_router.py
│ │ ├── Ticket_router.py, Review_router.py, Notify_router.py
│ │ └── Package_router.py, Subscription_router.py, Landlord_setting_router.py, Upload_router.py
│ └── services/ # Business Logic & truy vấn DB (31 file)
│ └── *\_service.py # Logic nghiệp vụ theo từng domain (room, invoice,
│ # dashboard, cashflow, booking, freeze, reminder, ...)
│
└── FE/
└── my-react-app/ # Mã nguồn Frontend (React + Vite + Tailwind CSS)
├── index.html # HTML gốc gắn root React
├── package.json # Dependencies & scripts (dev, build, ...)
├── vite.config.js # Cấu hình Vite
├── tailwind.config.js # Cấu hình Tailwind CSS
├── postcss.config.js # Cấu hình PostCSS
├── .oxlintrc.json # Cấu hình linter Oxlint
├── Template.md # Ghi chú / mẫu giao diện
├── README.md # Hướng dẫn chạy Frontend
├── public/ # Tài nguyên tĩnh (logo, ảnh mặc định)
└── src/ # Mã nguồn React chính
├── main.jsx # Entry point mount ứng dụng React vào DOM
├── App.jsx # Cấu hình định tuyến (React Router) & phân quyền layout
├── index.css, App.css # CSS toàn cục & cấu hình Tailwind
├── assets/ # Ảnh, tài nguyên import trong code
├── context/
│ └── UserContext.jsx # Context lưu trạng thái đăng nhập & thông tin user
└── components/
├── icon/
│ └── Icon_lib.js # Bộ icon dùng chung
├── layouts/ # Khung giao diện chính theo vai trò
│ ├── HomeLayout.jsx # Layout cho Guest & Tenant
│ ├── HomeHeader.jsx # Header động cho trang công khai / Tenant
│ ├── HomeFooter.jsx # Footer trang công khai
│ ├── Header.jsx # Header cho Admin / Landlord
│ └── Sidebar.jsx # Sidebar điều hướng cho Admin / Landlord
├── pages/ # Các trang màn hình chính (32 file)
│ ├── HomePage.jsx, HomeContent.jsx, login_page.jsx, Pricing_page.jsx
│ │ # Trang chủ, đăng nhập & bảng giá gói
│ ├── AdminDashboard.jsx, AdminUserDetail.jsx, UserManage.jsx, User_list.jsx,
│ │ Packages.jsx, SettingSaaS.jsx, Notify_page.jsx
│ │ # Nhóm trang quản trị (Super Admin)
│ ├── dashboard.jsx, Room-manage.jsx, RoomTypes_page.jsx, Contracts_page.jsx,
│ │ Services_page.jsx, MeterReadings_page.jsx, Invoices_page.jsx,
│ │ CashFlow_page.jsx, LandlordTenantDetail.jsx, LandlordTickets.jsx,
│ │ LandlordTicketDetail.jsx, Notify_page_landlord.jsx, Settings_page.jsx
│ │ # Nhóm trang quản lý nhà trọ (Landlord)
│ └── TenantPortal.jsx, Tenant_FindRoom_page.jsx, TenantServices_page.jsx,
│ Room_info.jsx, Tickets.jsx, TicketDetail.jsx, UserProfile.jsx, ImageUploadPage.jsx
│ # Nhóm trang người thuê (Tenant) & chi tiết/hồ sơ
├── Dashboard/ # Widget, biểu đồ, bảng thống kê & cảnh báo Dashboard
├── profile/ # Các tab & component trang hồ sơ cá nhân (UserProfile)
├── notify/ # Danh sách, thống kê & modal quản lý thông báo
├── services/
│ └── api.js # Cấu hình gọi API Backend (instance/baseURL)
├── util/ # Hàm tiện ích FE (api, upload, bankQr, roomFilters, houseStats, currentUser)
└── ui/ # Component giao diện tái sử dụng
├── \*.jsx # Component chung (Modal, Badge, Tabs, RoomCard, HouseCard, Booking, ...)
├── bank/ # Hiển thị thông tin ngân hàng & QR
├── booking/ # Form đặt/thuê phòng
├── contract/ # Modal tạo, quản lý người ở ghép & kết thúc hợp đồng
├── document/ # Hiển thị mẫu tài liệu / hợp đồng
├── gmail/ # Bộ soạn & hiển thị trao đổi kiểu email
├── house/ # Các mảnh hiển thị thẻ dãy trọ
├── identity/ # Xem & sửa thông tin định danh/CCCD
├── invoice/ # Bảng, thống kê, modal tạo/chi tiết/QR hóa đơn
├── meter/ # Bộ lọc, bảng ghi chỉ số & modal xuất hóa đơn điện/nước
├── roomActions/ # Nút thao tác theo role (Admin/Landlord/Guest) & share
├── service/ # Thẻ & modal dịch vụ
├── settings/ # Form cài đặt chung, ngân hàng, giá & tài khoản
├── tenant/ # Thẻ & modal người thuê
├── tenantPortal/ # Các card/modal trong cổng thông tin người thuê
└── ticket/ # Danh sách, bộ lọc, upload ảnh & modal tạo ticket
