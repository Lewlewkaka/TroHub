# Kết quả autotest TrọHub

- Thời điểm: 13/12/2026 15:39:23
- Server: http://localhost:8000
- Kỳ hoá đơn test: 2026-12
- Prefix dữ liệu test: `autotest_`

| Nhóm | Kịch bản | Kết quả | Ghi chú |
| --- | --- | --- | --- |
| **1. AUTH & PROFILE** |  |  |  |
| 1. AUTH & PROFILE | Đăng ký tenant 1 (ACTIVE ngay) | PASS | status=201, body={"success": true, "message": "Đăng ký thành công. Bạn có thể đăng nhập ngay.", "user": {"id": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "email": "autotest_tenant1_20 |
| 1. AUTH & PROFILE | Tenant 1 có status ACTIVE | PASS | ACTIVE |
| 1. AUTH & PROFILE | Chặn đăng ký trùng email | PASS | status=400, body={"detail": "Email này đã được đăng ký"} |
| 1. AUTH & PROFILE | Chặn mật khẩu dưới 6 ký tự | PASS | status=400, body={"detail": "Mật khẩu tối thiểu 6 ký tự"} |
| 1. AUTH & PROFILE | Đăng ký tenant 2 (phục vụ test RBAC) | PASS | status=201, body={"success": true, "message": "Đăng ký thành công. Bạn có thể đăng nhập ngay.", "user": {"id": "2b4bcab5-341e-46e7-b56c-b908ecf712a8", "email": "autotest_tenant2_20 |
| 1. AUTH & PROFILE | Đăng ký landlord (PENDING) | PASS | status=201, body={"success": true, "message": "Đăng ký thành công. Vui lòng chờ admin duyệt tài khoản.", "user": {"id": "1c4700ff-569c-448d-9052-a6bd2ab74087", "email": "autotest_l |
| 1. AUTH & PROFILE | Landlord mới ở trạng thái PENDING | PASS | PENDING |
| 1. AUTH & PROFILE | Chặn login landlord khi còn PENDING | PASS | status=403, body={"detail": "Tài khoản đang chờ admin duyệt. Vui lòng thử lại sau."} |
| 1. AUTH & PROFILE | Đăng nhập admin (JWT) | PASS | status=200, body={"success": true, "message": "Đăng nhập thành công", "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzN2U2YjY5YS0wMzQ5LTRlODYtYjcxMi0yMjkwNTU2YzU3 |
| 1. AUTH & PROFILE | Admin nhận được access_token | PASS | — |
| 1. AUTH & PROFILE | GET /auth/me admin | PASS | status=200, body={"id": "37e6b69a-0349-4e86-b712-2290556c57b0", "email": "autotest_admin_20261213153538@example.com", "name": "autotest_admin_20261213153538", "phone": "0900000001" |
| 1. AUTH & PROFILE | JWT admin đúng role | PASS | SUPER_ADMIN |
| 1. AUTH & PROFILE | Đăng nhập tenant 1 | PASS | status=200, body={"success": true, "message": "Đăng nhập thành công", "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlNzQyMWUxZi1iOTRlLTRjODQtYmIxMC1iNmQyYTZiZDRm |
| 1. AUTH & PROFILE | GET /auth/me tenant 1 | PASS | status=200, body={"id": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "email": "autotest_tenant1_20261213153538@example.com", "name": "autotest_tenant_1", "phone": "0901234567", "role":  |
| 1. AUTH & PROFILE | JWT tenant đúng email | PASS | autotest_tenant1_20261213153538@example.com |
| 1. AUTH & PROFILE | Cập nhật hồ sơ tenant 1 | PASS | status=200, body={"id": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "email": "autotest_tenant1_20261213153538@example.com", "name": "autotest_tenant_1_updated", "phone": "0912345678",  |
| 1. AUTH & PROFILE | Hồ sơ trả về tên mới | PASS | autotest_tenant_1_updated |
| 1. AUTH & PROFILE | Đọc lại hồ sơ tenant 1 | PASS | status=200, body={"user": {"id": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "name": "autotest_tenant_1_updated", "email": "autotest_tenant1_20261213153538@example.com", "phone": "0912 |
| 1. AUTH & PROFILE | Hồ sơ đã lưu đúng địa chỉ | PASS | autotest_address_1 |
| 1. AUTH & PROFILE | Đổi mật khẩu tenant 1 | PASS | status=200, body={"success": true, "message": "Đổi mật khẩu thành công"} |
| 1. AUTH & PROFILE | Login bằng mật khẩu cũ bị chặn | PASS | status=401, body={"detail": "Email hoặc mật khẩu không đúng"} |
| 1. AUTH & PROFILE | Login bằng mật khẩu mới | PASS | status=200, body={"success": true, "message": "Đăng nhập thành công", "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlNzQyMWUxZi1iOTRlLTRjODQtYmIxMC1iNmQyYTZiZDRm |
| 1. AUTH & PROFILE | Chặn đổi mật khẩu khi sai mật khẩu hiện tại | PASS | status=400, body={"detail": "Mật khẩu hiện tại không đúng"} |
| **2. SUPER_ADMIN** |  |  |  |
| 2. SUPER_ADMIN | Admin xem danh sách chờ duyệt | PASS | status=200, body=[{"id": "1c4700ff-569c-448d-9052-a6bd2ab74087", "name": "autotest_landlord", "email": "autotest_landlord_20261213153538@example.com", "phone": "0901234569", "role" |
| 2. SUPER_ADMIN | Landlord autotest nằm trong danh sách chờ duyệt | PASS | 1c4700ff-569c-448d-9052-a6bd2ab74087 not in ['1c4700ff-569c-448d-9052-a6bd2ab74087', '6b9d1a37-4428-4f13-922b-1f9743b9007c', '22222222-2222-2222-2222-222222222402', '22222222-2222- |
| 2. SUPER_ADMIN | Admin duyệt landlord PENDING -> ACTIVE | PASS | status=200, body={"id": "1c4700ff-569c-448d-9052-a6bd2ab74087", "status": "ACTIVE"} |
| 2. SUPER_ADMIN | Trạng thái trả về ACTIVE | PASS | ACTIVE |
| 2. SUPER_ADMIN | Landlord login được sau khi duyệt | PASS | status=200, body={"success": true, "message": "Đăng nhập thành công", "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxYzQ3MDBmZi01NjljLTQ0OGQtOTA1Mi1hNmJkMmFiNzQw |
| 2. SUPER_ADMIN | Admin tạm khoá landlord | PASS | status=200, body={"id": "1c4700ff-569c-448d-9052-a6bd2ab74087", "status": "SUSPENDED"} |
| 2. SUPER_ADMIN | Chặn login landlord bị SUSPENDED | PASS | status=403, body={"detail": "Tài khoản đã bị tạm khóa"} |
| 2. SUPER_ADMIN | Admin mở khoá landlord | PASS | status=200, body={"id": "1c4700ff-569c-448d-9052-a6bd2ab74087", "status": "ACTIVE"} |
| 2. SUPER_ADMIN | Landlord login lại sau khi mở khoá | PASS | status=200, body={"success": true, "message": "Đăng nhập thành công", "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxYzQ3MDBmZi01NjljLTQ0OGQtOTA1Mi1hNmJkMmFiNzQw |
| 2. SUPER_ADMIN | Admin tạo gói dịch vụ | PASS | status=200, body={"name": "autotest_pkg_20261213153538", "price": 550000.0, "durationDays": 30, "maxHouses": 2, "maxRooms": 10, "description": "Gói phục vụ autotest", "id": "6acfec |
| 2. SUPER_ADMIN | Gói mới có giá đúng | PASS | 550000.0 |
| 2. SUPER_ADMIN | Danh sách gói dịch vụ (public) | PASS | status=200, body=[{"name": "Gói Cơ Bản", "price": 99000.0, "durationDays": 30, "maxHouses": 3, "maxRooms": 30, "description": "Phù hợp chủ trọ nhỏ, 1 nhà tối đa 10 phòng", "id": "8 |
| 2. SUPER_ADMIN | Gói autotest có trong danh sách | PASS | — |
| 2. SUPER_ADMIN | Admin cập nhật gói dịch vụ | PASS | status=200, body={"name": "autotest_pkg_20261213153538", "price": 550000.0, "durationDays": 30, "maxHouses": 2, "maxRooms": 10, "description": "Gói autotest đã cập nhật", "id": "6a |
| 2. SUPER_ADMIN | Mô tả gói đã cập nhật | PASS | Gói autotest đã cập nhật |
| 2. SUPER_ADMIN | Admin tạo gói tạm để test xoá | PASS | status=200, body={"name": "autotest_pkg_tmp_20261213153538", "price": 550000.0, "durationDays": 30, "maxHouses": 2, "maxRooms": 10, "description": "Gói phục vụ autotest", "id": "f6 |
| 2. SUPER_ADMIN | Admin xoá gói không còn ai dùng | PASS | status=200, body={"name": "autotest_pkg_tmp_20261213153538", "price": 550000.0, "durationDays": 30, "maxHouses": 2, "maxRooms": 10, "description": "Gói phục vụ autotest", "id": "f6 |
| 2. SUPER_ADMIN | Admin đọc SystemConfig | PASS | status=200, body={"systemName": "TroHub - Phần mềm Quản lý Nhà trọ", "companyName": "CÔNG TY TNHH TROHUB", "hotline": "1900 1234", "email": "support@trohub.vn", "website": "https:/ |
| 2. SUPER_ADMIN | Admin cập nhật SystemConfig (giữ nguyên giá trị) | PASS | status=200, body={"systemName": "TroHub - Phần mềm Quản lý Nhà trọ", "companyName": "CÔNG TY TNHH TROHUB", "hotline": "1900 1234", "email": "support@trohub.vn", "website": "https:/ |
| 2. SUPER_ADMIN | SystemConfig giữ nguyên systemName | PASS | TroHub - Phần mềm Quản lý Nhà trọ != TroHub - Phần mềm Quản lý Nhà trọ |
| 2. SUPER_ADMIN | Admin xem thống kê | PASS | status=200, body={"totalLandlords": 52, "totalTenants": 602, "totalRooms": 1053, "monthlyRevenue": 19355000.0} |
| 2. SUPER_ADMIN | Admin xem biểu đồ doanh thu | PASS | status=200, body=[{"month": "T7", "revenue": 18.11, "expenses": 0.0}, {"month": "T8", "revenue": 18.87, "expenses": 0.0}, {"month": "T9", "revenue": 35.72, "expenses": 0.0}, {"mont |
| 2. SUPER_ADMIN | Admin xem biểu đồ gói | PASS | status=200, body=[{"label": "Gói Cơ Bản", "count": 18, "percent": 35, "color": "#61afef", "bgClass": "bg-blue-500"}, {"label": "Gói Pro", "count": 18, "percent": 35, "color": "#98c |
| 2. SUPER_ADMIN | Admin xem cảnh báo | PASS | status=200, body={"pendingLandlords": 4, "openTickets": 46, "expiringSubscriptions": 0} |
| 2. SUPER_ADMIN | Admin xem landlord chờ duyệt | PASS | status=200, body={"total": 4, "data": [{"id": "6b9d1a37-4428-4f13-922b-1f9743b9007c", "name": "Huyy CT", "email": "huy_ct.test@gmail.com", "phone": "Chưa cập nhật", "package": "Chư |
| 2. SUPER_ADMIN | Admin xem dòng tiền | PASS | status=200, body={"summary": {"totalIn": 235986213.96, "totalOut": 0, "profit": 235986213.96}, "transactions": [{"id": "bd9a0df8-31c3-4d23-9f93-c7df92d0d61c", "amount": 999000.0, " |
| 2. SUPER_ADMIN | Admin xem danh sách landlord | PASS | status=200, body=[{"id": "1c4700ff-569c-448d-9052-a6bd2ab74087", "name": "autotest_landlord", "phone": "0901234569", "email": "autotest_landlord_20261213153538@example.com", "role" |
| 2. SUPER_ADMIN | Landlord autotest có trong danh sách | PASS | — |
| 2. SUPER_ADMIN | Admin xem chi tiết user | PASS | status=200, body={"user": {"id": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "name": "autotest_tenant_1_updated", "email": "autotest_tenant1_20261213153538@example.com", "phone": "0912 |
| 2. SUPER_ADMIN | Chi tiết đúng user | PASS | e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a |
| **3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT** |  |  |  |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord xem gói dịch vụ của mình | PASS | status=200, body={"hasSubscription": true, "packageId": "6acfec44-5a4b-42f8-b12f-0df46291cc83", "packageName": "autotest_pkg_20261213153538", "price": 550000.0, "startDate": "2026- |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Gói đang hoạt động | PASS | True |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Hạn mức phòng = 10 | PASS | 10 |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord tạo khu trọ | PASS | status=201, body={"name": "autotest_house_20261213153538", "address": "autotest_địa_chỉ", "rules": ["autotest_rule_1", "autotest_rule_2"], "id": "b357a8bf-4d47-430f-9dad-e968cf2dd5 |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord xem danh sách khu trọ | PASS | status=200, body=[{"id": "b357a8bf-4d47-430f-9dad-e968cf2dd564", "name": "autotest_house_20261213153538", "address": "autotest_địa_chỉ", "createdAt": "2026-12-13T08:37:09.058648+07 |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Khu trọ autotest có trong danh sách | PASS | — |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord tạo phòng 1 | PASS | status=201, body={"name": "autotest_room_1_20261213153538", "price": "3000000.00", "deposit": "6000000.00", "area": 25.0, "capacity": 2, "description": {"note": "autotest_room"}, " |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Phòng mới ở trạng thái EMPTY | PASS | — |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Xem chi tiết phòng (public) | PASS | status=200, body={"id": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "name": "autotest_room_1_20261213153538", "status": "EMPTY", "area": 25.0, "capacity": 2, "price": 3000000.0, "depos |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Phòng có loại phòng autotest | PASS | autotest_category_20261213153538 |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Phòng có tiện ích autotest | PASS | — |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord xem hạn mức phòng | PASS | status=200, body={"packageName": "autotest_pkg_20261213153538", "maxRooms": 10, "usedRooms": 1, "canAdd": true} |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Còn được thêm phòng | PASS | True |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Lord tạo dịch vụ Điện (metered) | PASS | status=201, body={"id": "f7c899f0-e95f-4a2b-83cc-eb69e38e3c00", "name": "autotest_Điện_20261213153538", "unit": "kWh", "price": 3500.0, "isMetered": true, "isDefault": true, "house |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord tạo dịch vụ Nước (metered) | PASS | status=201, body={"id": "16953182-4e46-42e2-b841-f577cc3fc363", "name": "autotest_Nước_20261213153538", "unit": "m3", "price": 25000.0, "isMetered": true, "isDefault": true, "house |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord tạo dịch vụ Internet (cố định) | PASS | status=201, body={"id": "714f307d-a1cb-4326-97e3-ef9315ddfad7", "name": "autotest_Internet_20261213153538", "unit": "tháng", "price": 100000.0, "isMetered": false, "isDefault": tru |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Chặn tạo dịch vụ trùng tên trong cùng khu trọ | PASS | status=409, body={"detail": "Dịch vụ \"autotest_Điện_20261213153538\" đã tồn tại trong dãy trọ này"} |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord xem danh sách dịch vụ | PASS | status=200, body=[{"id": "f7c899f0-e95f-4a2b-83cc-eb69e38e3c00", "name": "autotest_Điện_20261213153538", "unit": "kWh", "price": 3500.0, "isMetered": true, "isDefault": true, "hous |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Có đủ 3 dịch vụ autotest | PASS | 3 |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord lập hợp đồng | PASS | status=201, body={"id": "80c2f71c-8361-476b-8506-97ee5f05019a", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "roomName": "autotest_room_1_20261213153538", "houseName": "autote |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Đọc lại phòng sau khi lập hợp đồng | PASS | status=200, body={"id": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "name": "autotest_room_1_20261213153538", "status": "RENTED", "area": 25.0, "capacity": 2, "price": 3000000.0, "depo |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Phòng tự chuyển RENTED | PASS | RENTED |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Chặn lập hợp đồng trùng phòng đang RENTED | PASS | status=409, body={"detail": "Phòng autotest_room_1_20261213153538 đang có người thuê"} |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord xem danh sách hợp đồng | PASS | status=200, body=[{"id": "80c2f71c-8361-476b-8506-97ee5f05019a", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "roomName": "autotest_room_1_20261213153538", "houseName": "autot |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Hợp đồng autotest có trong danh sách | PASS | — |
| 3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT | Landlord xem danh sách người thuê | PASS | status=200, body=[{"id": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "name": "autotest_tenant_1_updated", "phone": "0912345678", "email": "autotest_tenant1_20261213153538@example.com", |
| **4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ** |  |  |  |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chốt chỉ số điện + nước kỳ hiện tại | PASS | status=200, body={"billingMonth": "2026-12", "saved": 2} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Đã lưu 2 chỉ số | PASS | 2 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chặn chỉ số mới < chỉ số cũ | PASS | status=400, body={"detail": "Chỉ số mới của phòng autotest_room_1_20261213153538 nhỏ hơn chỉ số cũ"} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Landlord xem bảng chỉ số | PASS | status=200, body={"billingMonth": "2026-12", "houses": [{"id": "b357a8bf-4d47-430f-9dad-e968cf2dd564", "name": "autotest_house_20261213153538"}], "rows": [{"id": "705b00a9-ed4a-428 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Bảng chỉ số có 2 dòng của phòng autotest | PASS | 2 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chưa có hoá đơn nên hasInvoice=false | PASS | — |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chặn xuất hoá đơn khi chưa chốt đủ chỉ số | PASS | status=409, body={"detail": "Chưa chốt chỉ số autotest_Điện_20261213153538 tháng 2026-11"} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Thông báo lỗi nêu rõ chưa chốt chỉ số | PASS | {'detail': 'Chưa chốt chỉ số autotest_Điện_20261213153538 tháng 2026-11'} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Preview hoá đơn kỳ hiện tại | PASS | status=200, body={"contractId": "80c2f71c-8361-476b-8506-97ee5f05019a", "billingMonth": "2026-12", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "roomName": "autotest_room_1_20 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Tổng tiền preview đúng công thức (3,400,000) | PASS | 3400000.0 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Preview đủ 4 dòng (phòng, điện, nước, internet) | PASS | {'Tiền phòng autotest_room_1_20261213153538', 'autotest_Điện_20261213153538', 'autotest_Internet_20261213153538', 'autotest_Nước_20261213153538'} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Landlord xuất hoá đơn | PASS | status=201, body={"id": "aa1e6504-a54b-4ebb-bc42-07b9993a8ba2", "billingMonth": "2026-12", "totalAmount": 3400000.0, "amountPaid": 0.0, "status": "UNPAID", "contractId": "80c2f71c- |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Tổng hoá đơn đúng công thức | PASS | 3400000.0 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Hoá đơn mới ở trạng thái UNPAID | PASS | — |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chặn xuất trùng hoá đơn cùng kỳ | PASS | status=409, body={"detail": "Hoá đơn tháng 2026-12 của phòng autotest_room_1_20261213153538 đã tồn tại"} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Landlord xem danh sách hoá đơn | PASS | status=200, body=[{"id": "aa1e6504-a54b-4ebb-bc42-07b9993a8ba2", "billingMonth": "2026-12", "totalAmount": 3400000.0, "amountPaid": 0.0, "status": "UNPAID", "paymentProof": null, " |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Hoá đơn autotest có trong danh sách | PASS | — |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Sau khi xuất hoá đơn, chỉ số bị khoá (hasInvoice=true) | PASS | — |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chặn sửa chỉ số khi phòng đã có hoá đơn | PASS | status=400, body={"detail": "Phòng autotest_room_1_20261213153538 đã có hoá đơn tháng 2026-12, không sửa chỉ số được nữa"} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Landlord ghi nhận chi phí | PASS | status=201, body={"id": "a0def16d-364e-4555-bb18-e75cbfc8a0ba", "title": "autotest_expense_20261213153538", "amount": 200000.0, "category": "MAINTENANCE", "expenseDate": "2026-12-1 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Landlord cập nhật chi phí | PASS | status=200, body={"id": "a0def16d-364e-4555-bb18-e75cbfc8a0ba", "title": "autotest_expense_20261213153538", "amount": 200000.0, "category": "MAINTENANCE", "expenseDate": "2026-12-1 |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chi phí đã cập nhật payee | PASS | — |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Chặn tenant ghi chi phí | PASS | status=403, body={"detail": "Chỉ chủ trọ hoặc admin mới có quyền thêm chi phí"} |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Landlord xem dòng tiền trước thanh toán | PASS | status=200, body={"summary": {"totalIn": 0, "totalOut": 750000.0, "profit": -750000.0}, "transactions": [{"id": "a0def16d-364e-4555-bb18-e75cbfc8a0ba", "amount": 200000.0, "date":  |
| 4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ | Dòng tiền ghi nhận chi phí + gói (Out = 750.000) | PASS | {'totalIn': 0, 'totalOut': 750000.0, 'profit': -750000.0} |
| **5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ** |  |  |  |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant 1 xem hợp đồng của mình | PASS | status=200, body={"id": "80c2f71c-8361-476b-8506-97ee5f05019a", "status": "Đang hiệu lực", "roomNumber": "autotest_room_1_20261213153538", "roomId": "705b00a9-ed4a-428f-a997-260e7e |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Hợp đồng đúng phòng 1 | PASS | 80c2f71c-8361-476b-8506-97ee5f05019a |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant 1 xem hoá đơn của mình | PASS | status=200, body=[{"id": "aa1e6504-a54b-4ebb-bc42-07b9993a8ba2", "billingMonth": "2026-12", "totalAmount": 3400000.0, "amountPaid": 0.0, "status": "UNPAID", "paymentProof": null, " |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Hoá đơn autotest có trong danh sách | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Không lẫn hoá đơn hợp đồng khác | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant xem toàn bộ hoá đơn | PASS | status=403, body={"detail": "Chỉ LANDLORD, SUPER_ADMIN mới được thực hiện"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant xem quản lý khu trọ | PASS | status=403, body={"detail": "Chỉ LANDLORD, SUPER_ADMIN mới được thực hiện"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant tạo khu trọ | PASS | status=403, body={"detail": "Chỉ LANDLORD, SUPER_ADMIN mới được thực hiện"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant xem hồ sơ tenant khác | PASS | status=403, body={"detail": "Không có quyền xem user này"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant gọi API admin | PASS | status=403, body={"detail": "Chỉ SUPER_ADMIN mới được thực hiện"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant gửi ticket sự cố | PASS | status=201, body={"title": "autotest_ticket_20261213153538", "description": "autotest_mô_tả_sự_cố", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "assignedTo": "1c4700ff-569c-4 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Ticket mới ở trạng thái OPEN | PASS | OPEN |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant xem danh sách ticket của mình | PASS | status=200, body=[{"title": "autotest_ticket_20261213153538", "description": "autotest_mô_tả_sự_cố", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "assignedTo": "1c4700ff-569c- |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chỉ thấy ticket do chính mình tạo | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord xem ticket chờ tiếp nhận | PASS | status=200, body=[{"title": "autotest_ticket_20261213153538", "description": "autotest_mô_tả_sự_cố", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "assignedTo": "1c4700ff-569c- |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Ticket autotest có trong danh sách của landlord | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant tự đổi trạng thái ticket | PASS | status=403, body={"detail": "Bạn không có quyền sửa các trường này"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord chuyển ticket sang IN_PROGRESS | PASS | status=200, body={"title": "autotest_ticket_20261213153538", "description": "autotest_mô_tả_sự_cố", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "assignedTo": "1c4700ff-569c-4 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant đọc thông báo | PASS | status=200, body=[{"id": "0e21c742-ad71-474c-8b0c-fe8fcc0c7f3f", "title": "Cập nhật yêu cầu: autotest_ticket_20261213153538", "content": "Yêu cầu của bạn đã chuyển sang trạng thái: |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant nhận thông báo đổi trạng thái từ landlord | PASS | ['Cập nhật yêu cầu: autotest_ticket_20261213153538'] |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord phản hồi ticket | PASS | status=201, body={"id": "f93c98c3-7cc8-495d-bbb4-044d93124a40", "ticketId": "939d07a4-880c-4a76-aa53-35b6bbe52515", "authorId": "1c4700ff-569c-448d-9052-a6bd2ab74087", "authorRole" |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant xem luồng phản hồi | PASS | status=200, body=[{"id": "f93c98c3-7cc8-495d-bbb4-044d93124a40", "ticketId": "939d07a4-880c-4a76-aa53-35b6bbe52515", "authorId": "1c4700ff-569c-448d-9052-a6bd2ab74087", "authorRole |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant thấy phản hồi của landlord | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant nhận thông báo có phản hồi mới | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant phản hồi lại ticket | PASS | status=201, body={"id": "89398165-9f01-413a-9575-e343704a4921", "ticketId": "939d07a4-880c-4a76-aa53-35b6bbe52515", "authorId": "e7421e1f-b94e-4c84-bb10-b6d2a6bd4f3a", "authorRole" |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord thấy phản hồi của tenant | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord chuyển ticket sang RESOLVED | PASS | status=200, body={"title": "autotest_ticket_20261213153538", "description": "autotest_mô_tả_sự_cố", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "assignedTo": "1c4700ff-569c-4 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant xem chi tiết ticket sau xử lý | PASS | status=200, body={"title": "autotest_ticket_20261213153538", "description": "autotest_mô_tả_sự_cố", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "assignedTo": "1c4700ff-569c-4 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Ticket đã RESOLVED | PASS | RESOLVED |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant nhận thông báo đã giải quyết | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant thanh toán hoá đơn | PASS | status=200, body={"message": "Thanh toán thành công", "invoiceId": "aa1e6504-a54b-4ebb-bc42-07b9993a8ba2", "billingMonth": "2026-12", "roomName": "autotest_room_1_20261213153538",  |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Thanh toán xong chuyển PAID | PASS | PAID |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Số tiền thanh toán đúng | PASS | 3400000.0 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Hoá đơn của tenant đã PAID | PASS | PAID |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Đã ghi nhận InvoicePayment | PASS | {'id': '18577420-5f2a-419b-8ae8-be7ccca97aad', 'amount': 3400000.0, 'method': 'Chuyển khoản QR', 'status': 'COMPLETED', 'paymentDate': '2026-12-13T15:38:51.996866+07:00'} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord đọc thông báo | PASS | status=200, body=[{"id": "4963d465-8a6d-4249-bb15-c13a173d7c5a", "title": "Khách thuê đã thanh toán hoá đơn", "content": "autotest_tenant_1_updated đã thanh toán hoá đơn tháng 2026 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord nhận thông báo tenant thanh toán | PASS | ['Khách thuê đã thanh toán hoá đơn'] |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord xem dòng tiền sau thanh toán | PASS | status=200, body={"summary": {"totalIn": 3400000.0, "totalOut": 750000.0, "profit": 2650000.0}, "transactions": [{"id": "18577420-5f2a-419b-8ae8-be7ccca97aad", "amount": 3400000.0, |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Dòng tiền In đúng tiền hoá đơn | PASS | {'totalIn': 3400000.0, 'totalOut': 750000.0, 'profit': 2650000.0} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Lợi nhuận = In - Out | PASS | {'totalIn': 3400000.0, 'totalOut': 750000.0, 'profit': 2650000.0} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant gửi đánh giá | PASS | status=200, body={"rating": 5, "comment": "autotest_review_20261213153538", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "createdAt": "2026-12-13T08:39:00.277149+07:00", "id": |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn đánh giá trùng phòng | PASS | status=409, body={"detail": "Bạn đã đánh giá phòng này rồi"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant xem đánh giá của mình | PASS | status=200, body=[{"id": "d8c3ae1f-b3b1-40c6-8905-9ddc9cab8e8a", "rating": 5, "comment": "autotest_review_20261213153538", "roomId": "705b00a9-ed4a-428f-a997-260e7e3b9a93", "roomNa |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Đánh giá autotest có trong danh sách | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Công khai đánh giá theo phòng | PASS | status=200, body=[{"id": "d8c3ae1f-b3b1-40c6-8905-9ddc9cab8e8a", "rating": 5, "comment": "autotest_review_20261213153538", "tenantName": "autotest_tenant_1_updated", "createdAt": " |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Đánh giá hiển thị theo phòng | PASS | — |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord tạo phòng 2 | PASS | status=201, body={"name": "autotest_room_2_20261213153538", "price": "3000000.00", "deposit": "6000000.00", "area": 25.0, "capacity": 2, "description": {"note": "autotest_room"}, " |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Landlord lập hợp đồng cho tenant 2 | PASS | status=201, body={"id": "c7296796-eb31-4c25-9877-d9a02a2dd976", "roomId": "3c148476-6707-4c27-b903-42fd20f1858c", "roomName": "autotest_room_2_20261213153538", "houseName": "autote |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Đăng nhập tenant 2 | PASS | status=200, body={"success": true, "message": "Đăng nhập thành công", "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyYjRiY2FiNS0zNDFlLTQ2ZTctYjU2Yy1iOTA4ZWNmNzEy |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant 2 xem hợp đồng của mình | PASS | status=200, body={"id": "c7296796-eb31-4c25-9877-d9a02a2dd976", "status": "Đang hiệu lực", "roomNumber": "autotest_room_2_20261213153538", "roomId": "3c148476-6707-4c27-b903-42fd20 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant 2 thấy đúng hợp đồng 2 | PASS | c7296796-eb31-4c25-9877-d9a02a2dd976 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Tenant 2 gửi ticket riêng | PASS | status=201, body={"title": "autotest_ticket_tenant2_20261213153538", "description": "autotest_ticket_tenant_2", "roomId": "3c148476-6707-4c27-b903-42fd20f1858c", "assignedTo": "1c4 |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant 1 xem ticket của tenant 2 | PASS | status=403, body={"detail": "Bạn không có quyền truy cập ticket này"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant 1 sửa ticket của tenant 2 | PASS | status=403, body={"detail": "Bạn không có quyền truy cập ticket này"} |
| 5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ | Chặn tenant 2 đánh giá phòng không thuê | PASS | status=403, body={"detail": "Bạn chỉ có thể đánh giá phòng mình đang thuê!"} |
| **6. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN** |  |  |  |
| 6. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Không còn user autotest_ | PASS | {'User': 0, 'Package': 0, 'Amenity': 0} |
| 6. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Không còn package/amenity autotest_ | PASS | {'User': 0, 'Package': 0, 'Amenity': 0} |
| 6. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Dữ liệu mẫu không thay đổi (snapshot trước/sau) | PASS | {} |
| 6. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Không còn thông báo gắn với dữ liệu autotest_ | PASS | count=0 |

**Tổng: 163/163 PASS, 0 FAIL**
