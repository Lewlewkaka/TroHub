"""Seed thêm chủ trọ / dãy trọ / người thuê / hợp đồng / hoá đơn / thanh toán gói
cho dữ liệu demo trông "đang hoạt động".

Chỉ ghi vào DB, không sửa code ứng dụng.

Cách dùng:
    python -m scripts.seed_demo_data                 # xem trước (dry-run)
    python -m scripts.seed_demo_data --apply         # ghi DB
    python -m scripts.seed_demo_data --apply --reset # xoá dữ liệu đã seed rồi seed lại
    python -m scripts.seed_demo_data --apply --landlords 40
"""

from __future__ import annotations

import argparse
import random
import sys
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from dotenv import load_dotenv
from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from src.models.Enum import InvoiceStatus, RoomStatus
from src.models.Amenity import Amenity
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Expense import Expense
from src.models.House import House
from src.models.Image import Image
from src.models.Invoice import Invoice
from src.models.Invoice_detail import InvoiceDetail
from src.models.Invoice_payment import InvoicePayment
from src.models.Landlord_setting import LandlordSetting
from src.models.Meter_reading import MeterReading
from src.models.Notification import Notification
from src.models.Package import Package
from src.models.PaymentAccount import PaymentAccount
from src.models.Review import Review
from src.models.Room import Room
from src.models.Room_amenity import RoomAmenity
from src.models.RoomCategory import RoomCategory
from src.models.RoomImage import RoomImage
from src.models.Service import Service
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.User import User

import os

VN_TZ = timezone(timedelta(hours=7))
NOW = datetime(2026, 12, 10, 12, 0, 0, tzinfo=VN_TZ)
CURRENT_MONTH = "2026-12"
PASSWORD_HASH = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RsVfSMdOa"
SEED_EMAIL_DOMAIN = "trohub.demo"

LANDLORD_NAMES = [
    "Trần Minh Khôi", "Nguyễn Thị Hồng", "Lê Quang Dũng", "Phạm Thu Hà",
    "Võ Hoàng Anh", "Đặng Văn Tâm", "Bùi Thị Ngọc", "Đỗ Minh Tuấn",
    "Ngô Thị Lan", "Huỳnh Văn Phúc", "Trịnh Thị Mai", "Lý Quốc Bảo",
    "Trương Công Định", "Mai Thị Bích", "Phan Thanh Sơn", "Đinh Văn Lộc",
    "Tạ Thị Hương", "Vũ Minh Hiếu", "Cao Thị Thu", "Lâm Văn Toàn",
    "Hồ Ngọc Diệp", "Dương Văn Thắng", "Nguyễn Hoài Phương", "Trần Đức Anh",
    "Lê Thị Kim", "Phạm Văn Hòa", "Võ Thị Yến", "Đặng Quốc Huy",
    "Bùi Minh Châu", "Đỗ Thị Thảo", "Ngô Văn Khoa", "Huỳnh Thị Trang",
    "Trịnh Văn Long", "Lý Thị Hạnh", "Trương Minh Quân", "Mai Văn Đạt",
    "Phan Thị Nhung", "Đinh Quang Vinh", "Tạ Thị Loan", "Vũ Hoàng Yến",
]

TENANT_HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Võ", "Đặng", "Bùi", "Đỗ", "Ngô", "Huỳnh", "Trịnh", "Lý", "Trương", "Mai", "Phan", "Đinh", "Tạ", "Vũ", "Cao", "Lâm"]
TENANT_DEM = ["Văn", "Thị", "Minh", "Quốc", "Hoàng", "Ngọc", "Thanh", "Hữu", "Đức", "Tuấn", "Kim", "Bảo", "Gia", "Hồng", "Thu", "Anh"]
TENANT_TEN = ["An", "Bình", "Châu", "Dũng", "Dương", "Giang", "Hà", "Hải", "Hiếu", "Hoa", "Hùng", "Hương", "Khang", "Khánh", "Lan", "Linh", "Long", "Mai", "Nam", "Nga", "Ngân", "Nhi", "Phong", "Phúc", "Phương", "Quân", "Quỳnh", "Sơn", "Tâm", "Thảo", "Thắng", "Thư", "Trang", "Trung", "Tú", "Tuyết", "Vinh", "Yến"]

HOUSE_NAMES = [
    "Nhà trọ Hoa Sen", "Nhà trọ Bình Minh", "Nhà trọ Ánh Dương", "Nhà trọ Phương Nam",
    "Nhà trọ Đông Á", "Nhà trọ Tân Thịnh", "Nhà trọ Hòa Bình", "Nhà trọ Thảo Nguyên",
    "Nhà trọ Kim Long", "Nhà trọ Minh Phát", "Nhà trọ Bình An", "Nhà trọ An Khang",
    "Nhà trọ Hồng Phúc", "Nhà trọ Đức Thịnh", "Nhà trọ Tín Phát", "Nhà trọ Thành Công",
    "Nhà trọ Phú Quý", "Nhà trọ Gia Đình", "Nhà trọ Sinh Viên", "Nhà trọ Ninh Kiều",
    "Nhà trọ Cái Răng", "Nhà trọ Bình Thủy", "Nhà trọ Tân An", "Nhà trọ Hưng Lợi",
    "Nhà trọ Xuân Hòa", "Nhà trọ Mỹ Khánh", "Nhà trọ Long Tuyền", "Nhà trọ Thới Bình",
    "Nhà trọ An Hòa", "Nhà trọ Phước Lợi", "Nhà trọ Vườn Mơ", "Nhà trọ Hương Trà",
    "Nhà trọ Bến Ninh", "Nhà trọ Tràng Tiền", "Nhà trọ Cồn Khương", "Nhà trọ Hòa Quý",
    "Nhà trọ Phú Thứ", "Nhà trọ Tân Phú", "Nhà trọ Thạch Hòa", "Nhà trọ Đông Phú",
    "Nhà trọ Nam Long", "Nhà trọ Tây Đô", "Nhà trọ Hồng Loan", "Nhà trọ An Bình",
    "Nhà trọ Khánh Hội", "Nhà trọ Lê Bình", "Nhà trọ Thường Thạnh", "Nhà trọ Trung Hưng",
    "Nhà trọ Vĩnh Thạnh", "Nhà trọ Mỹ Thuận", "Nhà trọ Tân Hưng", "Nhà trọ Phú An",
    "Nhà trọ Hòa Thuận", "Nhà trọ Bình Phước", "Nhà trọ An Nghiệp", "Nhà trọ Xuân Khánh",
]

DISTRICTS = ["Ninh Kiều", "Bình Thủy", "Cái Răng", "Ô Môn", "Thốt Nốt", "Phong Điền"]
STREETS = [
    "Đường 3/2", "Đường 30/4", "Nguyễn Văn Cừ", "Mậu Thân", "Hùng Vương",
    "Lê Lợi", "Trần Phú", "Nguyễn Trãi", "Hòa Bình", "Cách Mạng Tháng 8",
    "Võ Văn Kiệt", "Phạm Ngũ Lão", "Lý Thường Kiệt", "Trần Hưng Đạo", "Lê Bình",
]

BANKS = ["Vietcombank", "Techcombank", "BIDV", "Agribank", "MB Bank", "ACB", "Sacombank", "VPBank", "TPBank", "VietinBank"]

PAY_METHODS = ["BANK_TRANSFER", "Chuyển khoản", "MOMO", "ZALOPAY", "CASH"]

# Ảnh phòng lấy từ Pexels / Unsplash (hotlink trực tiếp).
ROOM_PHOTOS = [
    "https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1743229/pexels-photo-1743229.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1454806/pexels-photo-1454806.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/262048/pexels-photo-262048.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/271618/pexels-photo-271618.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/90317/pexels-photo-90317.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/2635038/pexels-photo-2635038.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/2062426/pexels-photo-2062426.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/439391/pexels-photo-439391.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/271619/pexels-photo-271619.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/271816/pexels-photo-271816.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1648776/pexels-photo-1648776.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1918291/pexels-photo-1918291.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80",
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=1200&q=80",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=80",
    "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80",
]

INTROS = [
    "Phòng mới sửa sang, sạch sẽ, thoáng mát, phù hợp sinh viên và người đi làm.",
    "Phòng có cửa sổ lớn đón ánh sáng tự nhiên, nội thất cơ bản đầy đủ.",
    "Vị trí thuận tiện, gần chợ, trường học và tuyến xe buýt, giờ giấc tự do.",
    "Không gian yên tĩnh, an ninh tốt, có camera và chỗ để xe miễn phí.",
    "Phòng rộng rãi, sạch sẽ, có khu bếp và nhà vệ sinh riêng trong phòng.",
    "Thiết kế hiện đại, tối ưu không gian, phù hợp ở ghép 2-3 người.",
]
FEATURES = [
    "Cửa sổ thoáng, ban công phơi đồ",
    "Máy lạnh, nóng lạnh riêng",
    "Tủ quần áo, bàn học, giường",
    "Wifi cáp quang, chỗ đậu xe",
    "Bếp riêng, nhà vệ sinh riêng",
    "Camera hành lang, khoá vân tay",
]

REVIEW_COMMENTS = [
    "Phòng sạch sẽ, chủ trọ thân thiện và hỗ trợ nhanh.",
    "Vị trí thuận tiện, đi học đi làm đều gần. Giá hợp lý.",
    "Không gian yên tĩnh, an ninh tốt, mình rất hài lòng.",
    "Phòng đúng như hình, nội thất đầy đủ, wifi ổn định.",
    "Chủ trọ dễ tính, sửa chữa nhanh, hàng xóm thân thiện.",
    "Điện nước tính rõ ràng, không phát sinh linh tinh.",
]

EXPENSE_TITLES = [
    ("Sửa vòi nước nhà vệ sinh", "REPAIR", 250000, 900000),
    ("Thay bóng đèn hành lang", "MAINTENANCE", 150000, 500000),
    ("Vệ sinh bồn nước", "MAINTENANCE", 300000, 800000),
    ("Sửa khoá cửa phòng", "REPAIR", 200000, 700000),
    ("Mua vật tư sửa chữa", "MAINTENANCE", 400000, 2000000),
    ("Tiền điện khu vực chung", "UTILITY", 500000, 2500000),
    ("Tiền nước khu vực chung", "UTILITY", 300000, 1500000),
    ("Quảng cáo phòng trống", "MARKETING", 200000, 1200000),
    ("Thay máy bơm nước", "REPAIR", 800000, 3000000),
    ("Sơn sửa lại phòng", "REPAIR", 700000, 2500000),
]

METERS = [
    ("Điện", "kWh", [3500, 3800, 4000, 4200]),
    ("Nước", "m3", [15000, 18000, 20000, 22000]),
]
FIXED_SERVICES = [
    ("Rác", "tháng", [30000, 40000]),
    ("Wifi", "tháng", [100000, 120000]),
    ("Gửi xe", "tháng", [50000, 70000]),
    ("Máy giặt", "tháng", [30000, 40000]),
]

AMENITY_IDS = [
    "dddddddd-aaaa-0000-0000-000000000001",
    "dddddddd-aaaa-0000-0000-000000000002",
    "dddddddd-aaaa-0000-0000-000000000003",
    "dddddddd-aaaa-0000-0000-000000000004",
    "dddddddd-aaaa-0000-0000-000000000005",
    "dddddddd-aaaa-0000-0000-000000000006",
    "dddddddd-aaaa-0000-0000-000000000007",
    "dddddddd-aaaa-0000-0000-000000000008",
    "dddddddd-aaaa-0000-0000-000000000009",
    "dddddddd-aaaa-0000-0000-000000000010",
]


def money(value) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"))


def month_first(month: str) -> datetime:
    return datetime(int(month[:4]), int(month[5:]), 1, 0, 0, tzinfo=VN_TZ)


def next_month(month: str) -> str:
    y, m = int(month[:4]), int(month[5:])
    m += 1
    if m > 12:
        y += 1
        m = 1
    return f"{y:04d}-{m:02d}"


def months_between(start: str, end: str) -> list[str]:
    out = []
    cur = start
    while cur <= end:
        out.append(cur)
        cur = next_month(cur)
    return out


def brand_new_landlord_ids() -> list[str]:
    return [f"seed.landlord{i:02d}@{SEED_EMAIL_DOMAIN}" for i in range(1, 201)]


def assert_no_seeded(session: Session, reset: bool) -> None:
    exists = session.scalar(
        text('select count(*) from "User" where email like :pat'),
        {"pat": f"seed.landlord%@{SEED_EMAIL_DOMAIN}"},
    )
    if not exists:
        return
    if reset:
        reset_seeded(session)
        return
    print("Dữ liệu seed đã tồn tại. Dùng --reset để xoá và seed lại.")
    sys.exit(0)


def reset_seeded(session: Session) -> None:
    """Xoá toàn bộ dữ liệu do script này tạo (nhận diện qua email @trohub.demo)."""
    L = f'(select id from "User" where email like \'seed.landlord%@{SEED_EMAIL_DOMAIN}\')'
    T = f'(select id from "User" where email like \'seed.tenant%@{SEED_EMAIL_DOMAIN}\')'
    H = f'(select id from "House" where "landlord_id" in {L})'
    R = f'(select id from "Room" where "houseId" in {H})'
    C = f'(select id from "Contract" where "roomId" in {R})'

    statements = [
        f'delete from "Notification" where "receiverId" in {L} or "receiverId" in {T} or "senderId" in {L}',
        f'delete from "InvoicePayment" where "invoiceId" in (select id from "Invoice" where "contractId" in {C})',
        f'delete from "InvoiceDetail" where "invoiceId" in (select id from "Invoice" where "contractId" in {C})',
        f'delete from "Invoice" where "contractId" in {C}',
        f'delete from "MeterReading" where "roomId" in {R}',
        f'delete from "ServiceRegistration" where "contractId" in {C}',
        f'delete from "ContractTenant" where "contractId" in {C}',
        f'delete from "Contract" where "roomId" in {R}',
        f'delete from "Review" where "tenantId" in {T} or "roomId" in {R}',
        f'delete from "RoomAmenity" where "roomId" in {R}',
        f'delete from "RoomImage" where "roomId" in {R}',
        f'delete from "Room" where "houseId" in {H}',
        f'delete from "Service" where "houseId" in {H}',
        f'delete from "Expense" where "landlordId" in {L}',
        f'delete from "House" where "landlord_id" in {L}',
        f'delete from "SubscriptionPayment" where "subscriptionId" in (select id from "Subscription" where "landlordId" in {L})',
        f'delete from "Subscription" where "landlordId" in {L}',
        f'delete from "PaymentAccount" where "userId" in {L}',
        f'delete from "LandlordSetting" where "landlordId" in {L}',
        f'delete from "RoomCategory" where "landlord_id" in {L}',
        f'delete from "Image" where "userId" in {L} or "userId" in {T}',
        f'delete from "User" where email like \'seed.tenant%@{SEED_EMAIL_DOMAIN}\'',
        f'delete from "User" where email like \'seed.landlord%@{SEED_EMAIL_DOMAIN}\'',
    ]
    session.commit()
    for stmt in statements:
        session.execute(text(stmt))
    session.commit()
    print("Đã xoá dữ liệu seed cũ.")


def load_context(session: Session) -> dict:
    packages = {
        p.name: p
        for p in session.scalars(select(Package)).all()
    }
    amenity_ids = [a.id for a in session.scalars(select(Amenity)).all()]
    if not amenity_ids:
        amenity_ids = [__import__("uuid").UUID(x) for x in AMENITY_IDS]
    return {"packages": packages, "amenities": amenity_ids}


def generate(session: Session, count: int, seed: int, pay_existing: bool) -> dict:
    rnd = random.Random(seed)
    ctx = load_context(session)
    packages = ctx["packages"]
    amenity_ids = ctx["amenities"]
    package_list = [p for p in packages.values()]

    tables: dict[str, list[dict]] = {name: [] for name in [
        "User", "Image", "RoomCategory", "House", "Service", "Room", "RoomImage",
        "RoomAmenity", "Contract", "ContractTenant", "MeterReading", "Invoice",
        "InvoiceDetail", "InvoicePayment", "Subscription", "SubscriptionPayment",
        "Review", "Expense", "Notification", "LandlordSetting", "PaymentAccount",
    ]}
    stats = {
        "landlords": 0, "houses": 0, "rooms": 0, "rented": 0, "maintenance": 0,
        "tenants": 0, "contracts": 0, "invoices": 0, "invoice_paid": 0,
        "invoice_partial": 0, "invoice_unpaid": 0, "subscriptions": 0,
        "sub_payments": 0, "notifications": 0, "reviews": 0, "expenses": 0,
        "existing_paid": 0,
    }

    tenant_no = 0
    owing_landlord_idx = {6, 22, 37}  # 3 chủ trọ mới nợ phí tháng 12
    print(f"Đang sinh dữ liệu cho {count} chủ trọ...", flush=True)

    for li in range(count):
        if li >= len(LANDLORD_NAMES):
            break
        landlord_name = LANDLORD_NAMES[li]
        landlord_id = __import__("uuid").uuid4()
        created = datetime(2025, 11, 1, 9, 0, tzinfo=VN_TZ) + timedelta(
            days=rnd.randint(0, 110), hours=rnd.randint(0, 8), minutes=rnd.randint(0, 59)
        )
        email = f"seed.landlord{li + 1:02d}@{SEED_EMAIL_DOMAIN}"
        phone = f"0{rnd.choice(['9', '8', '7', '5'])}{rnd.randint(10000000, 99999999)}"
        tables["User"].append({
            "id": landlord_id, "email": email, "password": PASSWORD_HASH,
            "name": landlord_name, "role": "LANDLORD", "status": "ACTIVE",
            "phone": phone, "createdAt": created, "updatedAt": created,
            "cccd": f"0{rnd.randint(10000000000, 99999999999)}",
            "dob": datetime(rnd.randint(1970, 1995), rnd.randint(1, 12), rnd.randint(1, 28), tzinfo=VN_TZ),
            "gender": rnd.choice(["Nam", "Nữ"]),
            "address": f"{rnd.randint(1, 300)} {rnd.choice(STREETS)}, {rnd.choice(DISTRICTS)}, Cần Thơ",
            "bio": "Chủ trọ nhiệt tình, hỗ trợ khách thuê nhanh chóng.",
        })
        stats["landlords"] += 1

        # Avatar chủ trọ
        tables["Image"].append({
            "url": f"https://i.pravatar.cc/400?img={rnd.randint(1, 70)}",
            "userId": landlord_id, "createdAt": created.replace(tzinfo=None),
        })

        # Cấu hình + tài khoản nhận tiền
        tables["LandlordSetting"].append({
            "landlordId": landlord_id,
            "systemName": f"{landlord_name} - Quản lý trọ",
            "hostName": landlord_name,
            "hotline": phone,
            "email": email,
            "address": f"{rnd.randint(1, 300)} {rnd.choice(STREETS)}, {rnd.choice(DISTRICTS)}, Cần Thơ",
            "curfewTime": rnd.choice(["22:00", "23:00", "23:30", "Tự do"]),
            "rules": "Không nuôi thú cưng. Giữ yên tĩnh sau 22h. Đóng tiền trước ngày 10 hàng tháng.",
            "electricityPrice": money(rnd.choice([3500, 3800, 4000, 4200])),
            "waterPrice": money(rnd.choice([15000, 18000, 20000, 22000])),
            "waterType": "cubic",
            "cutoffDate": rnd.randint(25, 28),
            "dueDate": rnd.randint(5, 10),
            "lateFeeDaily": money(10000),
            "qrTransferPrefix": "TIEN TRO",
            "updatedAt": created,
        })
        tables["PaymentAccount"].append({
            "userId": landlord_id,
            "bankName": rnd.choice(BANKS),
            "accountNumber": f"{rnd.randint(1000000000, 9999999999)}",
            "accountName": landlord_name.upper(),
            "branch": f"Chi nhánh {rnd.choice(DISTRICTS)}",
            "qrCodeUrl": None,
            "isActive": True,
            "createdAt": created,
            "updatedAt": created,
        })

        # Danh mục phòng
        cat_names = ["Phòng đơn thường", "Phòng đôi", "Phòng cao cấp"]
        landlord_categories = []
        for ci in range(rnd.randint(1, 2)):
            cat_id = __import__("uuid").uuid4()
            landlord_categories.append(cat_id)
            tables["RoomCategory"].append({
                "id": cat_id,
                "name": cat_names[ci],
                "descript": "Danh mục phòng do chủ trọ tự tạo",
                "landlord_id": landlord_id,
            })

        house_count = rnd.randint(2, 4)
        landlord_house_ids = []
        landlord_rooms = []  # dict: room_id, price, contract_month, house_id, room_name, services
        for hi in range(house_count):
            house_id = __import__("uuid").uuid4()
            landlord_house_ids.append(house_id)
            name_pool_start = (li * 3 + hi) % len(HOUSE_NAMES)
            house_name = HOUSE_NAMES[name_pool_start]
            address = (
                f"{rnd.randint(1, 350)} {rnd.choice(STREETS)}, "
                f"{rnd.choice(DISTRICTS)}, Cần Thơ"
            )
            created_house = created + timedelta(days=rnd.randint(1, 20))
            tables["House"].append({
                "id": house_id, "name": house_name, "address": address,
                "rules": {
                    "note": "Không nuôi thú cưng. Đóng tiền trước ngày 10 hàng tháng.",
                    "no_pet": True, "pay_before": rnd.randint(5, 10),
                    "quiet_after": "22:00",
                },
                "landlord_id": landlord_id, "createdAt": created_house,
                "updatedAt": created_house,
            })
            stats["houses"] += 1

            # Dịch vụ của dãy
            service_rows = []
            elec_price = rnd.choice([3500, 3800, 4000, 4200])
            water_price = rnd.choice([15000, 18000, 20000, 22000])
            for name, unit, price in [
                ("Điện", "kWh", elec_price),
                ("Nước", "m3", water_price),
                ("Rác", "tháng", rnd.choice([30000, 40000])),
                ("Wifi", "tháng", rnd.choice([100000, 120000])),
                ("Gửi xe", "tháng", rnd.choice([50000, 70000])),
            ]:
                service_rows.append({
                    "id": __import__("uuid").uuid4(),
                    "name": name, "unit": unit, "price": money(price),
                    "isMetered": name in ("Điện", "Nước"), "isDefault": True,
                    "houseId": house_id,
                })
            if rnd.random() < 0.35:
                service_rows.append({
                    "id": __import__("uuid").uuid4(),
                    "name": "Máy giặt", "unit": "tháng",
                    "price": money(rnd.choice([30000, 40000])),
                    "isMetered": False, "isDefault": True, "houseId": house_id,
                })
            tables["Service"].extend(service_rows)

            room_count = rnd.randint(4, 9)
            for ri in range(room_count):
                room_id = __import__("uuid").uuid4()
                floor = ri // 4 + 1
                room_no = ri % 4 + 1
                room_name = f"P.{floor}{room_no:02d}"
                price = rnd.choice([1800000, 2000000, 2200000, 2500000, 2800000, 3000000, 3200000, 3500000, 3800000, 4200000, 4500000, 5000000])
                roll = rnd.random()
                if roll < 0.68:
                    status = RoomStatus.RENTED
                    contract_month = rnd.choice([
                        "2026-01", "2026-01", "2026-02", "2026-02", "2026-03",
                        "2026-03", "2026-04", "2026-05", "2026-06", "2026-07",
                        "2026-08", "2026-09", "2026-10",
                    ])
                elif roll < 0.93:
                    status = RoomStatus.EMPTY
                    contract_month = None
                else:
                    status = RoomStatus.MAINTENANCE
                    contract_month = None
                tables["Room"].append({
                    "id": room_id, "name": room_name, "status": status,
                    "price": money(price), "deposit": money(price),
                    "area": float(rnd.choice([18, 20, 22, 25, 28, 30, 32, 35])),
                    "capacity": rnd.choice([1, 1, 2, 2, 2, 3, 4]),
                    "description": {
                        "intro": rnd.choice(INTROS),
                        "features": rnd.choice(FEATURES),
                    },
                    "houseId": house_id,
                    "categoryId": rnd.choice(landlord_categories),
                    "landlordId": landlord_id,
                    "createdAt": created_house + timedelta(days=rnd.randint(0, 3)),
                    "updatedAt": created_house,
                    "isListing": True,
                })
                stats["rooms"] += 1
                if status == RoomStatus.RENTED:
                    stats["rented"] += 1
                    landlord_rooms.append({
                        "room_id": room_id, "price": price,
                        "contract_month": contract_month, "house_id": house_id,
                        "room_name": room_name, "services": service_rows,
                    })
                elif status == RoomStatus.MAINTENANCE:
                    stats["maintenance"] += 1

                # Ảnh phòng
                photo_count = rnd.randint(2, 3)
                chosen = rnd.sample(ROOM_PHOTOS, photo_count)
                for pi, url in enumerate(chosen):
                    tables["RoomImage"].append({
                        "url": url, "isMain": pi == 0, "roomId": room_id,
                        "createdAt": (created_house + timedelta(days=rnd.randint(0, 3))).replace(tzinfo=None),
                    })

                # Tiện ích
                for amenity_id in rnd.sample(amenity_ids, rnd.randint(3, 6)):
                    tables["RoomAmenity"].append({
                        "roomId": room_id, "amenityId": amenity_id,
                    })

        # Các hợp đồng của landlord: mỗi phòng thuê -> 1 người thuê + 1 hợp đồng
        for room_info in landlord_rooms:
            room_id = room_info["room_id"]
            price = room_info["price"]
            contract_month = room_info["contract_month"]
            room_name = room_info["room_name"]
            tenant_no += 1
            tenant_id = __import__("uuid").uuid4()
            name = (
                f"{rnd.choice(TENANT_HO)} {rnd.choice(TENANT_DEM)} "
                f"{rnd.choice(TENANT_TEN)}"
            )
            tenant_created = month_first(contract_month) - timedelta(days=rnd.randint(5, 40))
            tenant_created += timedelta(hours=rnd.randint(8, 20), minutes=rnd.randint(0, 59))
            tables["User"].append({
                "id": tenant_id,
                "email": f"seed.tenant{tenant_no:04d}@{SEED_EMAIL_DOMAIN}",
                "password": PASSWORD_HASH,
                "name": name, "role": "TENANT", "status": "ACTIVE",
                "phone": f"0{rnd.choice(['9', '8', '7', '5'])}{rnd.randint(10000000, 99999999)}",
                "createdAt": tenant_created, "updatedAt": tenant_created,
                "cccd": f"0{rnd.randint(10000000000, 99999999999)}",
                "dob": datetime(rnd.randint(1998, 2005), rnd.randint(1, 12), rnd.randint(1, 28), tzinfo=VN_TZ),
                "gender": rnd.choice(["Nam", "Nữ"]),
                "address": f"{rnd.randint(1, 300)} {rnd.choice(STREETS)}, {rnd.choice(DISTRICTS)}, Cần Thơ",
                "bio": "Sinh viên / người đi làm đang thuê trọ.",
            })
            tables["Image"].append({
                "url": f"https://i.pravatar.cc/400?img={rnd.randint(1, 70)}",
                "userId": tenant_id, "createdAt": tenant_created.replace(tzinfo=None),
            })
            stats["tenants"] += 1

            start = month_first(contract_month) + timedelta(days=rnd.randint(0, 12))
            end = start.replace(year=start.year + 1) - timedelta(days=1)
            contract_created = start - timedelta(days=rnd.randint(1, 5))
            contract_id = __import__("uuid").uuid4()
            tables["Contract"].append({
                "id": contract_id, "startDate": start, "endDate": end,
                "deposit": money(price), "isActive": True, "roomId": room_id,
                "createdAt": contract_created, "updatedAt": contract_created,
            })
            tables["ContractTenant"].append({
                "contractId": contract_id, "tenantId": tenant_id, "isMainTenant": True,
            })
            stats["contracts"] += 1

            # Dịch vụ của dãy (để tính hoá đơn)
            house_services = room_info["services"]
            metered = [s for s in house_services if s["isMetered"]]
            fixed = [s for s in house_services if not s["isMetered"] and s["isDefault"]]

            running = {s["id"]: rnd.randint(50, 400) for s in metered}
            months = months_between(contract_month, CURRENT_MONTH)
            for mi, month in enumerate(months):
                invoice_created = month_first(month) + timedelta(
                    days=rnd.randint(1, 4), hours=rnd.randint(8, 18), minutes=rnd.randint(0, 59)
                )
                lines = [{
                    "name": f"Tiền phòng {room_name}",
                    "type": "ROOM", "quantity": money(1), "unitPrice": money(price),
                    "total": money(price), "serviceId": None,
                }]
                meter_rows = []
                for svc in metered:
                    if svc["name"] == "Điện":
                        usage = rnd.randint(35, 130)
                    else:
                        usage = rnd.randint(4, 12)
                    old = running[svc["id"]]
                    new = old + usage
                    running[svc["id"]] = new
                    meter_rows.append({
                        "billingMonth": month, "oldValue": old, "newValue": new,
                        "roomId": room_id, "serviceId": svc["id"],
                    })
                    total = money(Decimal(usage) * Decimal(svc["price"]))
                    unit_label = "kWh" if svc["name"] == "Điện" else "m3"
                    lines.append({
                        "name": f"{svc['name']} ({usage} {unit_label})",
                        "type": "SERVICE", "quantity": money(usage),
                        "unitPrice": money(svc["price"]), "total": total,
                        "serviceId": svc["id"],
                    })
                for svc in fixed:
                    lines.append({
                        "name": f"{svc['name']} tháng",
                        "type": "SERVICE", "quantity": money(1),
                        "unitPrice": money(svc["price"]), "total": money(svc["price"]),
                        "serviceId": svc["id"],
                    })
                total_amount = sum((l["total"] for l in lines), Decimal("0"))

                # Tỷ lệ thanh toán: tháng cũ gần như trả hết, tháng 12 mới thu một phần.
                if month == CURRENT_MONTH:
                    r = rnd.random()
                    if r < 0.55:
                        pay_state = "PAID"
                    elif r < 0.75:
                        pay_state = "PARTIAL"
                    else:
                        pay_state = "UNPAID"
                elif month == "2026-11":
                    r = rnd.random()
                    pay_state = "PAID" if r < 0.82 else ("PARTIAL" if r < 0.94 else "UNPAID")
                else:
                    r = rnd.random()
                    pay_state = "PAID" if r < 0.92 else ("PARTIAL" if r < 0.97 else "UNPAID")

                amount_paid = Decimal("0")
                payment_row = None
                if pay_state == "PAID":
                    amount_paid = total_amount
                elif pay_state == "PARTIAL":
                    amount_paid = money(total_amount * Decimal(str(round(rnd.uniform(0.3, 0.75), 2))))
                if amount_paid > 0:
                    pay_day = min(rnd.randint(4, 12), 28)
                    if month == CURRENT_MONTH:
                        pay_day = min(pay_day, 10)
                    payment_date = month_first(month) + timedelta(
                        days=pay_day - 1, hours=rnd.randint(8, 19), minutes=rnd.randint(0, 59)
                    )
                    payment_row = {
                        "amount": amount_paid,
                        "paymentMethod": rnd.choice(PAY_METHODS),
                        "paymentDate": payment_date,
                        "status": "COMPLETED",
                        "note": None,
                        "proofUrl": None,
                        "createdBy": tenant_id,
                        "createdAt": payment_date,
                    }

                invoice_id = __import__("uuid").uuid4()
                tables["Invoice"].append({
                    "id": invoice_id, "billingMonth": month,
                    "totalAmount": money(total_amount), "amountPaid": money(amount_paid),
                    "status": InvoiceStatus[pay_state], "paymentProof": None,
                    "contractId": contract_id, "createdAt": invoice_created,
                    "updatedAt": invoice_created,
                })
                stats["invoices"] += 1
                stats["invoice_" + pay_state.lower()] += 1
                for idx, line in enumerate(lines):
                    tables["InvoiceDetail"].append({
                        "id": __import__("uuid").uuid4(),
                        "name": line["name"], "quantity": line["quantity"],
                        "unitPrice": line["unitPrice"], "total": line["total"],
                        "type": line["type"], "invoiceId": invoice_id,
                        "serviceId": line["serviceId"],
                    })
                tables["MeterReading"].extend(meter_rows)
                if payment_row is not None:
                    payment_row["invoiceId"] = invoice_id
                    tables["InvoicePayment"].append(payment_row)

                # Thông báo hoá đơn tháng hiện tại
                if month == CURRENT_MONTH:
                    tables["Notification"].append({
                        "title": f"Hoá đơn tháng {int(month[5:])}/{month[:4]}",
                        "content": (
                            f"Hoá đơn tháng {month} tổng {float(total_amount):,.0f} đ. "
                            "Vui lòng kiểm tra và thanh toán đúng hạn."
                        ),
                        "type": "BILLING", "isRead": False,
                        "senderId": landlord_id, "receiverId": tenant_id,
                        "createdAt": invoice_created,
                    })
                    stats["notifications"] += 1

            # Đánh giá của người thuê (một số phòng)
            if rnd.random() < 0.22:
                tables["Review"].append({
                    "rating": rnd.choice([4, 5, 5, 5]),
                    "comment": rnd.choice(REVIEW_COMMENTS),
                    "tenantId": tenant_id, "roomId": room_id,
                    "houseId": room_info["house_id"],
                    "createdAt": (month_first("2026-11") + timedelta(days=rnd.randint(0, 30), hours=rnd.randint(8, 20))).replace(tzinfo=None),
                })
                stats["reviews"] += 1

        # Gói dịch vụ + thanh toán theo tháng
        total_rooms = len(landlord_rooms) + (house_count * rnd.randint(0, 2))
        if house_count <= 2 and total_rooms <= 20:
            package = packages.get("Gói Cơ Bản") or package_list[0]
        elif house_count <= 3 and total_rooms <= 45:
            package = packages.get("Gói Pro") or package_list[min(1, len(package_list) - 1)]
        else:
            package = packages.get("Gói Enterprise") or package_list[-1]
        owing = (li + 1) in owing_landlord_idx
        for month in months_between("2026-01", CURRENT_MONTH):
            sub_id = __import__("uuid").uuid4()
            start = month_first(month)
            is_current = month == CURRENT_MONTH
            # Gói 30 ngày: mỗi tháng một chu kỳ
            tables["Subscription"].append({
                "id": sub_id, "landlordId": landlord_id, "packageId": package.id,
                "startDate": start,
                "endDate": start + timedelta(days=max(package.durationDays, 30) - 1),
                "status": "ACTIVE" if is_current else "EXPIRED",
                "autoRenew": True, "createdAt": start - timedelta(days=rnd.randint(1, 4)),
            })
            stats["subscriptions"] += 1
            if is_current and owing:
                continue
            pay_day = rnd.randint(3, 8)
            if is_current:
                pay_day = min(pay_day, 9)
            pay_date = month_first(month) + timedelta(
                days=pay_day - 1, hours=rnd.randint(8, 18), minutes=rnd.randint(0, 59)
            )
            tables["SubscriptionPayment"].append({
                "subscriptionId": sub_id, "amount": money(package.price),
                "paymentMethod": rnd.choice(PAY_METHODS),
                "paymentDate": pay_date, "status": "COMPLETED",
            })
            stats["sub_payments"] += 1

        # Chi phí vận hành của chủ trọ
        for _ in range(rnd.randint(2, 5)):
            title, cat, lo, hi = rnd.choice(EXPENSE_TITLES)
            exp_date = datetime(2026, rnd.randint(1, 11), rnd.randint(1, 28), rnd.randint(8, 18), rnd.randint(0, 59), tzinfo=VN_TZ)
            room_id = None
            if landlord_rooms and rnd.random() < 0.5:
                room_id = rnd.choice(landlord_rooms)["room_id"]
            tables["Expense"].append({
                "landlordId": landlord_id, "title": title,
                "amount": money(rnd.randint(lo, hi)), "category": cat,
                "expenseDate": exp_date, "createdAt": exp_date,
                "payeeName": rnd.choice(["Cửa hàng vật liệu", "Thợ sửa chữa", "Điện lực Cần Thơ", "Công ty nước", "Nhân viên vệ sinh"]),
                "roomId": room_id,
            })
            stats["expenses"] += 1

        if (li + 1) % 5 == 0 or li + 1 == count:
            print(
                f"  [gen] {li + 1}/{count} chủ trọ | {stats['rooms']} phòng | "
                f"{stats['invoices']} hoá đơn",
                flush=True,
            )

    # Thanh toán phí tháng 12 cho một số chủ trọ cũ đang nợ (để "vài người nợ" thôi)
    if pay_existing:
        stats["existing_paid"] = pay_existing_landlords(session, tables)

    return {"tables": tables, "stats": stats}


def pay_existing_landlords(session: Session, tables: dict) -> int:
    """Thêm thanh toán tháng hiện tại cho chủ trọ cũ đang nợ (chỉ thêm, không sửa dữ liệu cũ)."""
    rows = session.execute(
        text('''
            select u.id, u.name, u.email, s.id sub_id, p.price
            from "User" u
            join "Subscription" s on s."landlordId" = u.id and s.status = 'ACTIVE'
            join "Package" p on p.id = s."packageId"
            where u.role = 'LANDLORD' and u.status = 'ACTIVE'
              and not exists (
                select 1 from "SubscriptionPayment" sp
                where sp."subscriptionId" = s.id
                  and sp.status = 'COMPLETED'
                  and to_char(sp."paymentDate", 'YYYY-MM') = :m
              )
            order by s."startDate" desc
        '''),
        {"m": CURRENT_MONTH},
    ).all()
    seen = set()
    count = 0
    skip = {"landlord.test@gmail.com", "kenji.tanaka@trohub.vn"}  # giữ lại vài người nợ
    for row in rows:
        lid = row.id
        if lid in seen or row.email in skip:
            continue
        seen.add(lid)
        pay_date = datetime(2026, 12, 5, 10, 30, tzinfo=VN_TZ)
        tables["SubscriptionPayment"].append({
            "subscriptionId": row.sub_id, "amount": money(row.price),
            "paymentMethod": "BANK_TRANSFER", "paymentDate": pay_date,
            "status": "COMPLETED",
        })
        count += 1
    return count


def insert_all(session: Session, tables: dict) -> None:
    order = [
        "User", "Image", "RoomCategory", "House", "Service", "Room", "RoomImage",
        "RoomAmenity", "Contract", "ContractTenant", "MeterReading", "Invoice",
        "InvoiceDetail", "InvoicePayment", "Subscription", "SubscriptionPayment",
        "Review", "Expense", "Notification", "LandlordSetting", "PaymentAccount",
    ]
    model_map = {
        "User": User, "Image": Image, "RoomCategory": RoomCategory, "House": House,
        "Service": Service, "Room": Room, "RoomImage": RoomImage,
        "RoomAmenity": RoomAmenity, "Contract": Contract,
        "ContractTenant": ContractTenant, "MeterReading": MeterReading,
        "Invoice": Invoice, "InvoiceDetail": InvoiceDetail,
        "InvoicePayment": InvoicePayment, "Subscription": Subscription,
        "SubscriptionPayment": SubscriptionPayment, "Review": Review,
        "Expense": Expense, "Notification": Notification,
        "LandlordSetting": LandlordSetting, "PaymentAccount": PaymentAccount,
    }
    session.commit()
    for name in order:
        rows = tables[name]
        if not rows:
            continue
        batch = 1500
        for start in range(0, len(rows), batch):
            session.bulk_insert_mappings(model_map[name], rows[start:start + batch])
        print(f"  + {name}: {len(rows)}")
    session.commit()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Ghi vào database")
    parser.add_argument("--reset", action="store_true", help="Xoá dữ liệu seed cũ trước khi seed")
    parser.add_argument("--landlords", type=int, default=40, help="Số chủ trọ mới (mặc định 40)")
    parser.add_argument("--seed", type=int, default=20261210, help="Random seed")
    parser.add_argument("--no-pay-existing", dest="pay_existing", action="store_false", help="Không thêm thanh toán tháng 12 cho chủ trọ cũ")
    args = parser.parse_args()

    load_dotenv()
    engine = create_engine(os.getenv("DATABASE_URL").strip())
    session = Session(engine)
    try:
        assert_no_seeded(session, args.reset)
        data = generate(session, args.landlords, args.seed, args.pay_existing)
        stats = data["stats"]

        print("\n=== KẾ HOẠCH SEED ===")
        for key, value in stats.items():
            print(f"  {key}: {value}")
        print("\nTổng quan dự kiến sau seed:")
        total_rooms = session.scalar(text('select count(*) from "Room"')) or 0
        total_rented = session.scalar(text('select count(*) from "Room" where status = \'RENTED\'')) or 0
        new_rooms = stats["rooms"]
        new_rented = stats["rented"]
        print(f"  Phòng: {total_rooms} -> {total_rooms + new_rooms}")
        print(f"  Phòng đang thuê: {total_rented} -> {total_rented + new_rented}")
        if total_rooms + new_rooms:
            print(f"  Độ phủ: {round((total_rented + new_rented) * 100 / (total_rooms + new_rooms), 1)}%")

        if not args.apply:
            print("\nDRY RUN - chưa ghi gì. Thêm --apply để ghi DB.")
            return

        insert_all(session, data["tables"])
        session.commit()
        print("\nĐã seed xong.")
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    main()
