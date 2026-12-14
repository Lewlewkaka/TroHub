# Kết quả autotest đóng băng dữ liệu khi gói hết hạn

- Thời điểm: 14/12/2026 08:14:11
- Server: http://127.0.0.1:8000
- Prefix dữ liệu test: `autotest_`

| Nhóm | Kịch bản | Kết quả | Ghi chú |
| --- | --- | --- | --- |
| **1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU** |  |  |  |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Đăng nhập admin | PASS | status=200 |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Admin tạo gói dịch vụ | PASS | status=200, body={"name": "autotest_freeze_pkg_20261214081407", "price": 550000.0, "durationDays": 30, "maxHouses": 3, "maxRooms": 10, "description": "Gói phục vụ autotest đóng  |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Đăng ký landlord | PASS | status=201 |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Admin duyệt landlord | PASS | status=200 |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Landlord đăng nhập | PASS | status=200 |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Chưa có gói -> hasSubscription=false | PASS | status=200, body={'hasSubscription': False} |
| 1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU | Chặn tạo nhà khi chưa có gói | PASS | status=403, body={"detail": "Gói dịch vụ đã hết hạn. Vui lòng gia hạn để tiếp tục sử dụng."} |
| **2. GIA HẠN GÓI — MỞ DỮ LIỆU** |  |  |  |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Gia hạn gói thành công | PASS | status=200, body={"hasSubscription": true, "packageId": "f4564ae7-745b-4673-86b4-b9a157546d86", "packageName": "autotest_freeze_pkg_20261214081407", "price": 550000.0, "startDate": |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Gói có hạn 30 ngày | PASS | daysLeft=30 |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Đã ghi nhận thanh toán gói | PASS | amount=550000.0 |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Tạo nhà sau khi có gói | PASS | status=201 |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Tạo phòng sau khi có gói | PASS | status=201, body={"name": "autotest_freeze_room_20261214081407", "price": "3000000.00", "deposit": "3000000.00", "area": 20.0, "capacity": 2, "description": null, "houseId": "c6 |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Phòng mới ở trạng thái EMPTY | PASS | EMPTY |
| 2. GIA HẠN GÓI — MỞ DỮ LIỆU | Đăng ký tenant | PASS | status=201 |
| **3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG** |  |  |  |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Đã đưa gói về quá hạn trong DB | PASS | expired=1 |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Gói chuyển EXPIRED | PASS | status=200, body={"hasSubscription": true, "packageId": "f4564ae7-745b-4673-86b4-b9a157546d86", "packageName": "autotest_freeze_pkg_20261214081407", "price": 550000.0, "startDate": |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Phòng EMPTY -> EMPTY_FROZEN | PASS | EMPTY_FROZEN |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Chặn tạo nhà khi gói hết hạn | PASS | status=403 |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Chặn tạo dịch vụ khi gói hết hạn | PASS | status=403 |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Chặn tự mở khóa trạng thái phòng | PASS | status=403 |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Chặn lập hợp đồng khi gói hết hạn | PASS | status=409, body={"detail": "Gói dịch vụ đã hết hạn. Vui lòng gia hạn để lập hợp đồng mới."} |
| 3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG | Phòng tạm đóng không hiện công khai | PASS | count=330 |
| **4. GIA HẠN LẠI — MỞ LẠI TRẠNG THÁI GỐC** |  |  |  |
| 4. GIA HẠN LẠI — MỞ LẠI TRẠNG THÁI GỐC | Gia hạn lại thành công | PASS | status=200 |
| 4. GIA HẠN LẠI — MỞ LẠI TRẠNG THÁI GỐC | Phòng EMPTY_FROZEN -> EMPTY | PASS | EMPTY |
| 4. GIA HẠN LẠI — MỞ LẠI TRẠNG THÁI GỐC | Lập hợp đồng sau khi gia hạn | PASS | status=201, body={"id": "0f7c28b1-d72c-44ef-af2b-168d7233e9d8", "roomId": "817da1b7-ce10-4ca8-bdc2-d4d44130c72d", "roomName": "autotest_freeze_room_20261214081407", "houseName": "a |
| 4. GIA HẠN LẠI — MỞ LẠI TRẠNG THÁI GỐC | Phòng chuyển RENTED | PASS | RENTED |
| **5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC** |  |  |  |
| 5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC | Đưa gói về quá hạn lần 2 | PASS | expired=1 |
| 5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC | Phòng RENTED -> RENTED_FROZEN | PASS | RENTED_FROZEN |
| 5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC | Tenant đăng nhập được | PASS | status=200 |
| 5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC | Tenant vẫn xem được hợp đồng | PASS | status=200, body={"id": "0f7c28b1-d72c-44ef-af2b-168d7233e9d8", "status": "Đang hiệu lực", "roomNumber": "autotest_freeze_room_20261214081407", "roomId": "817da1b7-ce10-4ca8-bdc2-d |
| 5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC | Thanh lý hợp đồng khi gói hết hạn | PASS | status=200, body={"id": "0f7c28b1-d72c-44ef-af2b-168d7233e9d8", "roomName": "autotest_freeze_room_20261214081407", "houseName": "autotest_freeze_house_20261214081407", "isActive":  |
| 5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC | Phòng về EMPTY_FROZEN | PASS | EMPTY_FROZEN |
| **6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI** |  |  |  |
| 6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI | Gia hạn lần 3 | PASS | status=200 |
| 6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI | Phòng EMPTY_FROZEN -> EMPTY | PASS | EMPTY |
| 6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI | Đóng phòng thủ công | PASS | status=200, body={"message": "Đã đóng phòng (Frozen)", "room": {"name": "autotest_freeze_room_20261214081407", "price": "3000000.00", "deposit": "3000000.00", "area": 20.0, "cap |
| 6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI | Phòng chuyển FROZEN | PASS | FROZEN |
| 6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI | FROZEN giữ nguyên khi hết gói | PASS | FROZEN |
| 6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI | FROZEN không tự mở khi gia hạn | PASS | FROZEN |
| **7. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN** |  |  |  |
| 7. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Không còn user autotest_ | PASS | {'User': 0, 'Package': 0, 'Amenity': 0} |
| 7. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Không còn package/amenity autotest_ | PASS | {'User': 0, 'Package': 0, 'Amenity': 0} |
| 7. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Dữ liệu mẫu không thay đổi (snapshot trước/sau) | PASS | {} |
| 7. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN | Không còn thông báo gắn với dữ liệu autotest_ | PASS | count=0 |

**Tổng: 42/42 PASS, 0 FAIL**
