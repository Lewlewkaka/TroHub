"""Autotest E2E cho cơ chế đóng băng dữ liệu khi gói dịch vụ hết hạn.

Luồng kiểm thử:
1. Chủ trọ chưa có gói -> không tạo được nhà/phòng.
2. Gia hạn gói -> tạo nhà, phòng bình thường.
3. Gói hết hạn -> toàn bộ phòng chuyển *_FROZEN, chặn tạo hợp đồng/dịch vụ.
4. Gia hạn lại -> phòng trở về trạng thái gốc, tạo hợp đồng được.
5. Gói hết hạn khi phòng đang RENTED -> RENTED_FROZEN; tenant vẫn xem được hợp đồng.
6. Thanh lý hợp đồng lúc hết gói -> phòng về EMPTY_FROZEN.
7. Phòng đã đóng thủ công (FROZEN) không bị mở lại khi gia hạn.

Dữ liệu test dùng prefix autotest_, được dọn sạch trong finally.
Chạy:
    cd BE/backend
    python tests/autotest_freeze_flow.py
"""

import json
import sys
from datetime import datetime, timedelta
from pathlib import Path
from uuid import UUID

import requests
from sqlalchemy import delete, func, or_, select

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.auth.security import hash_password  # noqa: E402
from src.config.database import SessionLocal  # noqa: E402
from src.models.Amenity import Amenity  # noqa: E402
from src.models.Contract import Contract  # noqa: E402
from src.models.Contract_tenant import ContractTenant  # noqa: E402
from src.models.Expense import Expense  # noqa: E402
from src.models.House import House  # noqa: E402
from src.models.Image import Image  # noqa: E402
from src.models.Invoice import Invoice  # noqa: E402
from src.models.Invoice_detail import InvoiceDetail  # noqa: E402
from src.models.Invoice_payment import InvoicePayment  # noqa: E402
from src.models.Landlord_setting import LandlordSetting  # noqa: E402
from src.models.Meter_reading import MeterReading  # noqa: E402
from src.models.Notification import Notification  # noqa: E402
from src.models.Package import Package  # noqa: E402
from src.models.PaymentAccount import PaymentAccount  # noqa: E402
from src.models.Review import Review  # noqa: E402
from src.models.Room import Room  # noqa: E402
from src.models.RoomCategory import RoomCategory  # noqa: E402
from src.models.RoomImage import RoomImage  # noqa: E402
from src.models.Room_amenity import RoomAmenity  # noqa: E402
from src.models.Service import Service  # noqa: E402
from src.models.Service_registration import ServiceRegistration  # noqa: E402
from src.models.Subcription import Subscription  # noqa: E402
from src.models.Subcription_payment import SubscriptionPayment  # noqa: E402
from src.models.SystemConfig import SystemConfig  # noqa: E402
from src.models.Ticket import Ticket  # noqa: E402
from src.models.TicketImage import TicketImage  # noqa: E402
from src.models.TicketReply import TicketReply  # noqa: E402
from src.models.User import User  # noqa: E402

BASE_URL = "http://127.0.0.1:8000"
TS = datetime.now().strftime("%Y%m%d%H%M%S")
PASSWORD = "Autotest@123"
MONEY_PACKAGE = 550_000
MONEY_ROOM = 3_000_000

RESULTS = []
CURRENT_GROUP = "Khởi tạo"
START_COUNTS = {}
CTX = {}


def group(name):
    global CURRENT_GROUP
    CURRENT_GROUP = name
    RESULTS.append({"group": name, "name": "", "ok": True, "detail": "—"})
    print(f"\n=== {name} ===")


def check(name, ok, detail="—"):
    RESULTS.append(
        {"group": CURRENT_GROUP, "name": name, "ok": bool(ok), "detail": detail}
    )
    print(("  [PASS] " if ok else "  [FAIL] ") + name + ("" if ok else f" -> {detail}"))
    return ok


def req(method, path, token=None, body=None, timeout=40):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    response = requests.request(
        method, BASE_URL + path, json=body, headers=headers, timeout=timeout
    )
    try:
        data = response.json()
    except ValueError:
        data = response.text
    return response.status_code, data


COUNT_MODELS = [
    User,
    House,
    Room,
    Service,
    Contract,
    ContractTenant,
    Invoice,
    InvoiceDetail,
    InvoicePayment,
    MeterReading,
    Expense,
    Ticket,
    TicketReply,
    TicketImage,
    Notification,
    Review,
    Package,
    Subscription,
    SubscriptionPayment,
    RoomCategory,
    Amenity,
    RoomAmenity,
    RoomImage,
    Image,
    LandlordSetting,
    PaymentAccount,
    SystemConfig,
]


def snapshot_counts():
    counts = {}
    session = SessionLocal()
    try:
        for model in COUNT_MODELS:
            counts[model.__tablename__] = session.scalar(
                select(func.count()).select_from(model)
            )
    finally:
        session.close()
    return counts


# Bảng có thể biến động do người dùng thật đang thao tác song song.
VOLATILE_TABLES = {"Notification"}


def _ids(session, stmt):
    return set(session.scalars(stmt).all())


def cleanup_autotest_data():
    session = SessionLocal()
    try:
        user_ids = _ids(
            session, select(User.id).where(User.email.like("autotest_%"))
        )
        house_ids = (
            _ids(session, select(House.id).where(House.landlord_id.in_(user_ids)))
            if user_ids
            else set()
        )
        room_ids = (
            _ids(
                session,
                select(Room.id).where(
                    or_(Room.houseId.in_(house_ids), Room.landlordId.in_(user_ids))
                ),
            )
            if (house_ids or user_ids)
            else set()
        )
        service_ids = (
            _ids(session, select(Service.id).where(Service.houseId.in_(house_ids)))
            if house_ids
            else set()
        )
        contract_ids = (
            _ids(session, select(Contract.id).where(Contract.roomId.in_(room_ids)))
            if room_ids
            else set()
        )
        invoice_ids = (
            _ids(session, select(Invoice.id).where(Invoice.contractId.in_(contract_ids)))
            if contract_ids
            else set()
        )
        ticket_ids = (
            _ids(
                session,
                select(Ticket.id).where(
                    or_(Ticket.createdBy.in_(user_ids), Ticket.roomId.in_(room_ids))
                ),
            )
            if (user_ids or room_ids)
            else set()
        )
        sub_ids = (
            _ids(
                session,
                select(Subscription.id).where(Subscription.landlordId.in_(user_ids)),
            )
            if user_ids
            else set()
        )
        category_ids = (
            _ids(
                session,
                select(RoomCategory.id).where(RoomCategory.landlord_id.in_(user_ids)),
            )
            if user_ids
            else set()
        )
        amenity_ids = _ids(
            session, select(Amenity.id).where(Amenity.name.like("autotest_%"))
        )
        package_ids = _ids(
            session, select(Package.id).where(Package.name.like("autotest_%"))
        )

        def run(model, *conditions):
            conditions = [c for c in conditions if c is not None]
            if not conditions:
                return 0
            return session.execute(
                delete(model).where(or_(*conditions) if len(conditions) > 1 else conditions[0])
            ).rowcount

        def inn(value, values):
            return value.in_(values) if values else None

        run(Review, inn(Review.tenantId, user_ids), inn(Review.roomId, room_ids), inn(Review.houseId, house_ids))
        run(Notification, inn(Notification.receiverId, user_ids), inn(Notification.senderId, user_ids))
        run(TicketImage, inn(TicketImage.ticketId, ticket_ids), inn(TicketImage.uploadedBy, user_ids))
        run(TicketReply, inn(TicketReply.ticketId, ticket_ids), inn(TicketReply.authorId, user_ids))
        run(Ticket, inn(Ticket.id, ticket_ids), inn(Ticket.createdBy, user_ids))
        run(InvoicePayment, inn(InvoicePayment.invoiceId, invoice_ids), inn(InvoicePayment.createdBy, user_ids))
        run(InvoiceDetail, inn(InvoiceDetail.invoiceId, invoice_ids))
        run(Invoice, inn(Invoice.id, invoice_ids))
        run(MeterReading, inn(MeterReading.roomId, room_ids))
        run(
            ServiceRegistration,
            inn(ServiceRegistration.contractId, contract_ids),
            inn(ServiceRegistration.serviceId, service_ids),
        )
        run(ContractTenant, inn(ContractTenant.contractId, contract_ids), inn(ContractTenant.tenantId, user_ids))
        run(Contract, inn(Contract.id, contract_ids), inn(Contract.roomId, room_ids))
        run(Expense, inn(Expense.landlordId, user_ids))
        run(RoomImage, inn(RoomImage.roomId, room_ids))
        run(RoomAmenity, inn(RoomAmenity.roomId, room_ids), inn(RoomAmenity.amenityId, amenity_ids))
        run(Room, inn(Room.id, room_ids), inn(Room.landlordId, user_ids))
        run(Service, inn(Service.id, service_ids))
        run(House, inn(House.id, house_ids))
        run(SubscriptionPayment, inn(SubscriptionPayment.subscriptionId, sub_ids))
        run(Subscription, inn(Subscription.id, sub_ids))
        run(Package, inn(Package.id, package_ids))
        run(LandlordSetting, inn(LandlordSetting.landlordId, user_ids))
        run(RoomCategory, inn(RoomCategory.id, category_ids))
        run(Amenity, inn(Amenity.id, amenity_ids))
        run(Image, inn(Image.userId, user_ids))
        run(PaymentAccount, inn(PaymentAccount.userId, user_ids))
        run(User, inn(User.id, user_ids))
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()

    session = SessionLocal()
    try:
        remaining = {
            "User": session.scalar(
                select(func.count()).select_from(User).where(User.email.like("autotest_%"))
            ),
            "Package": session.scalar(
                select(func.count()).select_from(Package).where(Package.name.like("autotest_%"))
            ),
            "Amenity": session.scalar(
                select(func.count()).select_from(Amenity).where(Amenity.name.like("autotest_%"))
            ),
        }
    finally:
        session.close()
    return remaining


def create_admin():
    session = SessionLocal()
    try:
        admin = User(
            email=f"autotest_freeze_admin_{TS}@example.com",
            password=hash_password(PASSWORD),
            name=f"autotest_freeze_admin_{TS}",
            role="SUPER_ADMIN",
            status="ACTIVE",
            phone="0900000009",
        )
        session.add(admin)
        session.commit()
        session.refresh(admin)
        return str(admin.id)
    finally:
        session.close()


def set_subscription_expired(landlord_id):
    session = SessionLocal()
    try:
        subscriptions = session.scalars(
            select(Subscription).where(
                Subscription.landlordId == UUID(landlord_id),
                Subscription.status == "ACTIVE",
            )
        ).all()
        for subscription in subscriptions:
            subscription.endDate = datetime.now() - timedelta(days=1)
        session.commit()
        return len(subscriptions)
    finally:
        session.close()


def get_room_status(room_id):
    session = SessionLocal()
    try:
        room = session.get(Room, UUID(room_id))
        return room.status.value if room and hasattr(room.status, "value") else str(room.status)
    finally:
        session.close()


def write_report():
    report_path = Path(__file__).with_name("autotest_freeze_report.md")
    lines = [
        "# Kết quả autotest đóng băng dữ liệu khi gói hết hạn",
        "",
        f"- Thời điểm: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}",
        f"- Server: {BASE_URL}",
        "- Prefix dữ liệu test: `autotest_`",
        "",
        "| Nhóm | Kịch bản | Kết quả | Ghi chú |",
        "| --- | --- | --- | --- |",
    ]
    groups_seen = []
    for item in RESULTS:
        if not item["name"]:
            if item["group"] not in groups_seen:
                groups_seen.append(item["group"])
                lines.append(f"| **{item['group']}** |  |  |  |")
            continue
        detail = str(item["detail"]).replace("|", "\\|").replace("\n", " ")[:180]
        lines.append(
            f"| {item['group']} | {item['name']} | "
            f"{'PASS' if item['ok'] else 'FAIL'} | {detail} |"
        )
    total = sum(1 for r in RESULTS if r["name"])
    passed = sum(1 for r in RESULTS if r["name"] and r["ok"])
    lines += ["", f"**Tổng: {passed}/{total} PASS, {total - passed} FAIL**", ""]
    report_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nĐã ghi báo cáo: {report_path}")
    return total, passed, total - passed


def main():
    global START_COUNTS
    print(f"TrọHub freeze autotest — {TS}")
    print(f"Server: {BASE_URL}")
    leftovers = cleanup_autotest_data()
    print("Đã dọn dữ liệu autotest cũ:", leftovers)
    START_COUNTS = snapshot_counts()

    admin_id = create_admin()

    group("1. CHƯA CÓ GÓI — CHẶN TẠO DỮ LIỆU")
    code, data = req("POST", "/auth/login", body={"email": f"autotest_freeze_admin_{TS}@example.com", "password": PASSWORD})
    check("Đăng nhập admin", code == 200 and data.get("access_token"), f"status={code}")
    admin_token = data.get("access_token")

    code, data = req("POST", "/package/add", token=admin_token, body={
        "name": f"autotest_freeze_pkg_{TS}",
        "price": MONEY_PACKAGE,
        "durationDays": 30,
        "maxHouses": 3,
        "maxRooms": 10,
        "description": "Gói phục vụ autotest đóng băng",
    })
    check("Admin tạo gói dịch vụ", code == 200 and data.get("id"), f"status={code}, body={json.dumps(data, ensure_ascii=False)[:160]}")
    package_id = data.get("id")
    CTX["package_id"] = package_id

    code, data = req("POST", "/auth/register", body={
        "email": f"autotest_freeze_landlord_{TS}@example.com",
        "password": PASSWORD,
        "name": f"autotest_freeze_landlord_{TS}",
        "phone": "0900000010",
        "role": "LANDLORD",
    })
    check("Đăng ký landlord", code == 201, f"status={code}")
    landlord_id = data.get("user", {}).get("id")
    CTX["landlord_id"] = landlord_id

    code, data = req("PATCH", f"/admin/user/{landlord_id}/status", token=admin_token, body={"status": "ACTIVE"})
    check("Admin duyệt landlord", code == 200 and data.get("status") == "ACTIVE", f"status={code}")

    code, data = req("POST", "/auth/login", body={"email": f"autotest_freeze_landlord_{TS}@example.com", "password": PASSWORD})
    check("Landlord đăng nhập", code == 200 and data.get("access_token"), f"status={code}")
    landlord_token = data.get("access_token")
    CTX["landlord_token"] = landlord_token

    code, data = req("GET", "/subscription/my", token=landlord_token)
    check("Chưa có gói -> hasSubscription=false", code == 200 and data.get("hasSubscription") is False, f"status={code}, body={data}")

    code, data = req("POST", "/house", token=landlord_token, body={
        "name": f"autotest_freeze_house_{TS}",
        "address": "123 Đường Autotest",
        "rules": ["Giữ yên tĩnh"],
    })
    check("Chặn tạo nhà khi chưa có gói", code == 403, f"status={code}, body={json.dumps(data, ensure_ascii=False)[:160]}")

    group("2. GIA HẠN GÓI — MỞ DỮ LIỆU")
    code, data = req("POST", "/subscription/renew", token=landlord_token, body={"packageId": package_id, "paymentMethod": "Chuyển khoản"})
    check("Gia hạn gói thành công", code == 200 and data.get("status") == "ACTIVE", f"status={code}, body={json.dumps(data, ensure_ascii=False)[:200]}")
    check("Gói có hạn 30 ngày", data.get("daysLeft") in (29, 30), f"daysLeft={data.get('daysLeft')}")
    check("Đã ghi nhận thanh toán gói", data.get("paymentAmount") == MONEY_PACKAGE, f"amount={data.get('paymentAmount')}")

    code, data = req("POST", "/house", token=landlord_token, body={
        "name": f"autotest_freeze_house_{TS}",
        "address": "123 Đường Autotest",
        "rules": ["Giữ yên tĩnh"],
    })
    check("Tạo nhà sau khi có gói", code == 201 and data.get("id"), f"status={code}")
    house_id = data.get("id")
    CTX["house_id"] = house_id

    code, data = req("POST", "/api/rooms", token=landlord_token, body={
        "name": f"autotest_freeze_room_{TS}",
        "houseId": house_id,
        "price": MONEY_ROOM,
        "deposit": MONEY_ROOM,
        "area": 20,
        "capacity": 2,
    })
    check("Tạo phòng sau khi có gói", code == 201 and data.get("id"), f"status={code}, body={json.dumps(data, ensure_ascii=False)[:160]}")
    room_id = data.get("id")
    CTX["room_id"] = room_id
    check("Phòng mới ở trạng thái EMPTY", get_room_status(room_id) == "EMPTY", get_room_status(room_id))

    code, data = req("POST", "/auth/register", body={
        "email": f"autotest_freeze_tenant_{TS}@example.com",
        "password": PASSWORD,
        "name": f"autotest_freeze_tenant_{TS}",
        "phone": "0900000011",
        "role": "TENANT",
    })
    check("Đăng ký tenant", code == 201, f"status={code}")
    tenant_id = data.get("user", {}).get("id")

    group("3. GÓI HẾT HẠN — ĐÓNG BĂNG TOÀN BỘ PHÒNG")
    expired = set_subscription_expired(landlord_id)
    check("Đã đưa gói về quá hạn trong DB", expired >= 1, f"expired={expired}")

    code, data = req("GET", "/subscription/my", token=landlord_token)
    check("Gói chuyển EXPIRED", code == 200 and data.get("status") == "EXPIRED", f"status={code}, body={json.dumps(data, ensure_ascii=False)[:180]}")

    check("Phòng EMPTY -> EMPTY_FROZEN", get_room_status(room_id) == "EMPTY_FROZEN", get_room_status(room_id))

    code, data = req("POST", "/house", token=landlord_token, body={
        "name": f"autotest_freeze_house_blocked_{TS}",
        "address": "456 Đường Autotest",
        "rules": [],
    })
    check("Chặn tạo nhà khi gói hết hạn", code == 403, f"status={code}")

    code, data = req("POST", "/service", token=landlord_token, body={
        "name": f"autotest_freeze_service_{TS}",
        "unit": "kWh",
        "price": 3500,
        "isMetered": True,
        "isDefault": True,
        "houseId": house_id,
    })
    check("Chặn tạo dịch vụ khi gói hết hạn", code == 403, f"status={code}")

    code, data = req("PATCH", f"/api/rooms/{room_id}/status", token=landlord_token, body={"status": "EMPTY"})
    check("Chặn tự mở khóa trạng thái phòng", code == 403, f"status={code}")

    code, data = req("POST", "/contract", token=landlord_token, body={
        "roomId": room_id,
        "tenantId": tenant_id,
        "startDate": datetime.now().isoformat(),
        "endDate": (datetime.now() + timedelta(days=180)).isoformat(),
        "deposit": MONEY_ROOM,
    })
    check("Chặn lập hợp đồng khi gói hết hạn", code == 409 and "Gói dịch vụ đã hết hạn" in str(data.get("detail", "")), f"status={code}, body={json.dumps(data, ensure_ascii=False)[:180]}")

    code, data = req("GET", "/api/rooms/listings")
    listing_ids = [item.get("id") for item in data] if isinstance(data, list) else []
    check("Phòng tạm đóng không hiện công khai", room_id not in listing_ids, f"count={len(listing_ids)}")

    group("4. GIA HẠN LẠI — MỞ LẠI TRẠNG THÁI GỐC")
    code, data = req("POST", "/subscription/renew", token=landlord_token, body={"packageId": package_id, "paymentMethod": "Chuyển khoản"})
    check("Gia hạn lại thành công", code == 200 and data.get("status") == "ACTIVE", f"status={code}")
    check("Phòng EMPTY_FROZEN -> EMPTY", get_room_status(room_id) == "EMPTY", get_room_status(room_id))

    code, data = req("POST", "/contract", token=landlord_token, body={
        "roomId": room_id,
        "tenantId": tenant_id,
        "startDate": datetime.now().isoformat(),
        "endDate": (datetime.now() + timedelta(days=180)).isoformat(),
        "deposit": MONEY_ROOM,
    })
    check("Lập hợp đồng sau khi gia hạn", code == 201 and data.get("id"), f"status={code}, body={json.dumps(data, ensure_ascii=False)[:200]}")
    contract_id = data.get("id")
    CTX["contract_id"] = contract_id
    check("Phòng chuyển RENTED", get_room_status(room_id) == "RENTED", get_room_status(room_id))

    group("5. HẾT HẠN KHI ĐANG CHO THUÊ — TENANT VẪN DÙNG ĐƯỢC")
    expired = set_subscription_expired(landlord_id)
    check("Đưa gói về quá hạn lần 2", expired >= 1, f"expired={expired}")

    code, data = req("GET", "/subscription/my", token=landlord_token)
    check("Phòng RENTED -> RENTED_FROZEN", get_room_status(room_id) == "RENTED_FROZEN", get_room_status(room_id))

    code, data = req("POST", "/auth/login", body={"email": f"autotest_freeze_tenant_{TS}@example.com", "password": PASSWORD})
    check("Tenant đăng nhập được", code == 200 and data.get("access_token"), f"status={code}")
    tenant_token = data.get("access_token")

    code, data = req("GET", "/contract/me", token=tenant_token)
    check("Tenant vẫn xem được hợp đồng", code == 200 and data.get("id") == contract_id, f"status={code}, body={json.dumps(data, ensure_ascii=False)[:180]}")

    code, data = req("PATCH", f"/contract/{contract_id}/terminate", token=landlord_token, body={})
    check("Thanh lý hợp đồng khi gói hết hạn", code == 200, f"status={code}, body={json.dumps(data, ensure_ascii=False)[:180]}")
    check("Phòng về EMPTY_FROZEN", get_room_status(room_id) == "EMPTY_FROZEN", get_room_status(room_id))

    group("6. PHÒNG ĐÓNG THỦ CÔNG KHÔNG BỊ MỞ LẠI")
    code, data = req("POST", "/subscription/renew", token=landlord_token, body={"packageId": package_id, "paymentMethod": "Chuyển khoản"})
    check("Gia hạn lần 3", code == 200 and data.get("status") == "ACTIVE", f"status={code}")
    check("Phòng EMPTY_FROZEN -> EMPTY", get_room_status(room_id) == "EMPTY", get_room_status(room_id))

    code, data = req("DELETE", f"/api/rooms/{room_id}", token=landlord_token)
    check("Đóng phòng thủ công", code == 200, f"status={code}, body={json.dumps(data, ensure_ascii=False)[:160]}")
    check("Phòng chuyển FROZEN", get_room_status(room_id) == "FROZEN", get_room_status(room_id))

    set_subscription_expired(landlord_id)
    req("GET", "/subscription/my", token=landlord_token)
    check("FROZEN giữ nguyên khi hết gói", get_room_status(room_id) == "FROZEN", get_room_status(room_id))

    req("POST", "/subscription/renew", token=landlord_token, body={"packageId": package_id, "paymentMethod": "Chuyển khoản"})
    check("FROZEN không tự mở khi gia hạn", get_room_status(room_id) == "FROZEN", get_room_status(room_id))

    group("7. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN")
    leftovers = cleanup_autotest_data()
    check("Không còn user autotest_", leftovers.get("User") == 0, str(leftovers))
    check("Không còn package/amenity autotest_", leftovers.get("Package") == 0 and leftovers.get("Amenity") == 0, str(leftovers))

    end_counts = snapshot_counts()
    diff = {
        table: (START_COUNTS.get(table, 0), end_counts.get(table, 0))
        for table in START_COUNTS
        if table not in VOLATILE_TABLES
        and START_COUNTS.get(table, 0) != end_counts.get(table, 0)
    }
    check("Dữ liệu mẫu không thay đổi (snapshot trước/sau)", not diff, json.dumps(diff, ensure_ascii=False))

    session = SessionLocal()
    try:
        autotest_notifications = session.scalar(
            select(func.count())
            .select_from(Notification)
            .where(
                or_(
                    Notification.receiverId.in_(
                        select(User.id).where(User.email.like("autotest_%"))
                    ),
                    Notification.senderId.in_(
                        select(User.id).where(User.email.like("autotest_%"))
                    ),
                )
            )
        )
    finally:
        session.close()
    check(
        "Không còn thông báo gắn với dữ liệu autotest_",
        autotest_notifications == 0,
        f"count={autotest_notifications}",
    )


if __name__ == "__main__":
    exit_code = 0
    try:
        main()
    except Exception as exc:  # noqa: BLE001
        import traceback

        traceback.print_exc()
        RESULTS.append(
            {
                "group": CURRENT_GROUP,
                "name": "Luồng test dừng do lỗi không mong đợi",
                "ok": False,
                "detail": str(exc)[:250],
            }
        )
        exit_code = 1
    finally:
        try:
            leftovers = cleanup_autotest_data()
            print("Cleanup lần cuối:", leftovers)
        except Exception as exc:  # noqa: BLE001
            print("Cleanup lỗi:", exc)
            exit_code = 1

    total, passed, failed = write_report()
    print(f"KẾT QUẢ: {passed}/{total} PASS, {failed} FAIL")
    sys.exit(exit_code or (1 if failed else 0))
