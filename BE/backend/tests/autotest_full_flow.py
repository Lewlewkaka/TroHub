"""
Autotest E2E cho hệ thống TrọHub (3 vai trò: SUPER_ADMIN, LANDLORD, TENANT).

Nguyên tắc an toàn dữ liệu:
- Mọi dữ liệu tạo ra đều mang prefix "autotest_".
- Trước và sau khi test, script dọn sạch toàn bộ dữ liệu autotest_ (kể cả
  dữ liệu còn sót từ lần chạy lỗi trước).
- Không sửa/xoá dữ liệu mẫu. SystemConfig chỉ được PUT lại đúng giá trị cũ.
- Snapshot số dòng các bảng chính trước/sau để chứng minh dữ liệu mẫu
  không bị thay đổi.

Chạy:
    cd BE/backend
    python tests/autotest_full_flow.py
"""

import json
import sys
from datetime import date, datetime, timedelta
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

BASE_URL = "http://localhost:8000"
TS = datetime.now().strftime("%Y%m%d%H%M%S")
PASSWORD = "Autotest@123"
NEW_PASSWORD = "Autotest@456"
MONEY_ROOM = 3_000_000
MONEY_ELECTRIC = 3_500
MONEY_WATER = 25_000
MONEY_INTERNET = 100_000
MONEY_PACKAGE = 550_000
MONEY_EXPENSE = 200_000
CURRENT_MONTH = date.today().strftime("%Y-%m")
if date.today().month == 1:
    PREV_MONTH = f"{date.today().year - 1}-12"
else:
    PREV_MONTH = f"{date.today().year}-{date.today().month - 1:02d}"

RESULTS = []
CURRENT_GROUP = "Khởi tạo"
START_COUNTS = {}
CTX = {}


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------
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


def check_status(name, code, data, expected, extra_ok=True, detail=""):
    ok = code in (expected if isinstance(expected, (list, tuple, set)) else (expected,))
    message = detail or f"status={code}, body={json.dumps(data, ensure_ascii=False)[:220]}"
    return check(name, ok and extra_ok, message)


def login(email, password):
    code, data = req("POST", "/auth/login", body={"email": email, "password": password})
    return code, data


# --------------------------------------------------------------------------
# DB snapshot / cleanup
# --------------------------------------------------------------------------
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


# Bảng có thể tăng do hoạt động thật của người dùng đang chạy song song
# (broadcast thông báo, chat...). Với các bảng này ta kiểm tra riêng rằng
# không còn bản ghi nào gắn với dữ liệu autotest_.
VOLATILE_TABLES = {"Notification"}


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


def _ids(session, stmt):
    return set(session.scalars(stmt).all())


def cleanup_autotest_data():
    """Xoá toàn bộ dữ liệu test theo prefix autotest_ (thứ tự an toàn FK)."""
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

        run(
            Review,
            inn(Review.tenantId, user_ids),
            inn(Review.roomId, room_ids),
            inn(Review.houseId, house_ids),
        )
        run(
            Notification,
            inn(Notification.receiverId, user_ids),
            inn(Notification.senderId, user_ids),
        )
        run(
            TicketImage,
            inn(TicketImage.ticketId, ticket_ids),
            inn(TicketImage.uploadedBy, user_ids),
        )
        run(
            TicketReply,
            inn(TicketReply.ticketId, ticket_ids),
            inn(TicketReply.authorId, user_ids),
        )
        run(Ticket, inn(Ticket.id, ticket_ids), inn(Ticket.createdBy, user_ids))
        run(
            InvoicePayment,
            inn(InvoicePayment.invoiceId, invoice_ids),
            inn(InvoicePayment.createdBy, user_ids),
        )
        run(InvoiceDetail, inn(InvoiceDetail.invoiceId, invoice_ids))
        run(Invoice, inn(Invoice.id, invoice_ids))
        run(MeterReading, inn(MeterReading.roomId, room_ids))
        run(
            ServiceRegistration,
            inn(ServiceRegistration.contractId, contract_ids),
            inn(ServiceRegistration.serviceId, service_ids),
        )
        run(
            ContractTenant,
            inn(ContractTenant.contractId, contract_ids),
            inn(ContractTenant.tenantId, user_ids),
        )
        run(
            Contract,
            inn(Contract.id, contract_ids),
            inn(Contract.roomId, room_ids),
        )
        run(Expense, inn(Expense.landlordId, user_ids))
        run(RoomImage, inn(RoomImage.roomId, room_ids))
        run(
            RoomAmenity,
            inn(RoomAmenity.roomId, room_ids),
            inn(RoomAmenity.amenityId, amenity_ids),
        )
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


# --------------------------------------------------------------------------
# DB fixtures
# --------------------------------------------------------------------------
def create_admin_user():
    session = SessionLocal()
    try:
        admin = User(
            email=f"autotest_admin_{TS}@example.com",
            password=hash_password(PASSWORD),
            name=f"autotest_admin_{TS}",
            role="SUPER_ADMIN",
            status="ACTIVE",
            phone="0900000001",
        )
        session.add(admin)
        session.commit()
        session.refresh(admin)
        return str(admin.id)
    finally:
        session.close()


def create_subscription_fixture(landlord_id, package_id):
    session = SessionLocal()
    try:
        now = datetime.now()
        subscription = Subscription(
            landlordId=UUID(landlord_id),
            packageId=UUID(package_id),
            startDate=now - timedelta(days=1),
            endDate=now + timedelta(days=30),
            status="ACTIVE",
            autoRenew=True,
        )
        session.add(subscription)
        session.flush()
        payment = SubscriptionPayment(
            subscriptionId=subscription.id,
            amount=MONEY_PACKAGE,
            paymentMethod="Chuyển khoản",
            status="COMPLETED",
        )
        session.add(payment)
        session.commit()
        return str(subscription.id)
    finally:
        session.close()


def create_room_category_and_amenity(landlord_id):
    session = SessionLocal()
    try:
        category = RoomCategory(
            name=f"autotest_category_{TS}",
            descript="Loại phòng phục vụ autotest",
            landlord_id=UUID(landlord_id),
        )
        amenity = Amenity(name=f"autotest_amenity_{TS}", iconName="wifi")
        session.add_all([category, amenity])
        session.commit()
        session.refresh(category)
        session.refresh(amenity)
        return str(category.id), str(amenity.id)
    finally:
        session.close()


def link_room_amenity(room_id, amenity_id):
    session = SessionLocal()
    try:
        session.add(RoomAmenity(roomId=UUID(room_id), amenityId=UUID(amenity_id)))
        session.commit()
    finally:
        session.close()


# --------------------------------------------------------------------------
# Test flow
# --------------------------------------------------------------------------
def main():
    print(f"TrọHub autotest — {TS}")
    print(f"Server: {BASE_URL} | Kỳ hoá đơn: {CURRENT_MONTH}")

    # Kiểm tra server & dọn dữ liệu cũ
    try:
        requests.get(BASE_URL + "/package/all", timeout=10)
    except Exception as exc:  # noqa: BLE001
        print(f"Không kết nối được backend {BASE_URL}: {exc}")
        sys.exit(2)

    removed = cleanup_autotest_data()
    START_COUNTS = snapshot_counts()
    print("Đã dọn dữ liệu autotest cũ:", removed)

    admin_id = create_admin_user()
    admin_email = f"autotest_admin_{TS}@example.com"
    tenant1_email = f"autotest_tenant1_{TS}@example.com"
    tenant2_email = f"autotest_tenant2_{TS}@example.com"
    landlord_email = f"autotest_landlord_{TS}@example.com"
    CTX.update(admin_id=admin_id, admin_email=admin_email)

    # ======================================================================
    group("1. AUTH & PROFILE")
    # ======================================================================
    code, data = req(
        "POST",
        "/auth/register",
        body={
            "email": tenant1_email,
            "password": PASSWORD,
            "name": "autotest_tenant_1",
            "phone": "0901234567",
            "role": "TENANT",
        },
    )
    check_status("Đăng ký tenant 1 (ACTIVE ngay)", code, data, 201)
    check(
        "Tenant 1 có status ACTIVE",
        data.get("user", {}).get("status") == "ACTIVE",
        str(data.get("user", {}).get("status")),
    )
    CTX["tenant1_id"] = data["user"]["id"]

    code, data = req(
        "POST",
        "/auth/register",
        body={
            "email": tenant1_email,
            "password": PASSWORD,
            "name": "autotest_tenant_1_dup",
            "role": "TENANT",
        },
    )
    check_status("Chặn đăng ký trùng email", code, data, 400)

    code, data = req(
        "POST",
        "/auth/register",
        body={
            "email": f"autotest_short_{TS}@example.com",
            "password": "123",
            "name": "autotest_short",
            "role": "TENANT",
        },
    )
    check_status("Chặn mật khẩu dưới 6 ký tự", code, data, 400)

    code, data = req(
        "POST",
        "/auth/register",
        body={
            "email": tenant2_email,
            "password": PASSWORD,
            "name": "autotest_tenant_2",
            "phone": "0901234568",
            "role": "TENANT",
        },
    )
    check_status("Đăng ký tenant 2 (phục vụ test RBAC)", code, data, 201)
    CTX["tenant2_id"] = data["user"]["id"]

    code, data = req(
        "POST",
        "/auth/register",
        body={
            "email": landlord_email,
            "password": PASSWORD,
            "name": "autotest_landlord",
            "phone": "0901234569",
            "role": "LANDLORD",
        },
    )
    check_status("Đăng ký landlord (PENDING)", code, data, 201)
    check(
        "Landlord mới ở trạng thái PENDING",
        data.get("user", {}).get("status") == "PENDING",
        str(data.get("user", {}).get("status")),
    )
    CTX["landlord_id"] = data["user"]["id"]

    code, data = login(landlord_email, PASSWORD)
    check_status("Chặn login landlord khi còn PENDING", code, data, 403)

    code, data = login(admin_email, PASSWORD)
    check_status("Đăng nhập admin (JWT)", code, data, 200)
    CTX["admin_token"] = data.get("access_token")
    check("Admin nhận được access_token", bool(CTX.get("admin_token")))

    code, data = req("GET", "/auth/me", token=CTX.get("admin_token"))
    check_status("GET /auth/me admin", code, data, 200)
    check("JWT admin đúng role", data.get("role") == "SUPER_ADMIN", str(data.get("role")))

    code, data = login(tenant1_email, PASSWORD)
    check_status("Đăng nhập tenant 1", code, data, 200)
    CTX["tenant1_token"] = data.get("access_token")

    code, data = req("GET", "/auth/me", token=CTX.get("tenant1_token"))
    check_status("GET /auth/me tenant 1", code, data, 200)
    check("JWT tenant đúng email", data.get("email") == tenant1_email, str(data.get("email")))

    code, data = req(
        "PUT",
        "/api/user/me",
        token=CTX.get("tenant1_token"),
        body={
            "name": "autotest_tenant_1_updated",
            "phone": "0912345678",
            "address": "autotest_address_1",
            "gender": "Nam",
        },
    )
    check_status("Cập nhật hồ sơ tenant 1", code, data, 200)
    check("Hồ sơ trả về tên mới", data.get("name") == "autotest_tenant_1_updated", str(data.get("name")))

    code, data = req("GET", "/api/user/me", token=CTX.get("tenant1_token"))
    check_status("Đọc lại hồ sơ tenant 1", code, data, 200)
    profile = (data or {}).get("user", data) or {}
    check(
        "Hồ sơ đã lưu đúng địa chỉ",
        profile.get("address") == "autotest_address_1",
        str(profile.get("address")),
    )

    code, data = req(
        "POST",
        "/auth/change-password",
        token=CTX.get("tenant1_token"),
        body={"currentPassword": PASSWORD, "newPassword": NEW_PASSWORD},
    )
    check_status("Đổi mật khẩu tenant 1", code, data, 200)

    code, data = login(tenant1_email, PASSWORD)
    check_status("Login bằng mật khẩu cũ bị chặn", code, data, 401)

    code, data = login(tenant1_email, NEW_PASSWORD)
    check_status("Login bằng mật khẩu mới", code, data, 200)
    CTX["tenant1_token"] = data.get("access_token")

    code, data = req(
        "POST",
        "/auth/change-password",
        token=CTX.get("tenant1_token"),
        body={"currentPassword": "wrong-pass", "newPassword": "Whatever@123"},
    )
    check_status("Chặn đổi mật khẩu khi sai mật khẩu hiện tại", code, data, 400)

    # ======================================================================
    group("2. SUPER_ADMIN")
    # ======================================================================
    code, data = req(
        "GET",
        "/admin/user/list?type=PENDING",
        token=CTX.get("admin_token"),
    )
    check_status("Admin xem danh sách chờ duyệt", code, data, 200)
    pending_ids = [str(item.get("id")) for item in (data or [])]
    check(
        "Landlord autotest nằm trong danh sách chờ duyệt",
        CTX["landlord_id"] in pending_ids,
        f"{CTX['landlord_id']} not in {pending_ids[:5]}",
    )

    code, data = req(
        "PATCH",
        f"/admin/user/{CTX['landlord_id']}/status",
        token=CTX.get("admin_token"),
        body={"status": "ACTIVE"},
    )
    check_status("Admin duyệt landlord PENDING -> ACTIVE", code, data, 200)
    check("Trạng thái trả về ACTIVE", data.get("status") == "ACTIVE", str(data.get("status")))

    code, data = login(landlord_email, PASSWORD)
    check_status("Landlord login được sau khi duyệt", code, data, 200)
    CTX["landlord_token"] = data.get("access_token")

    code, data = req(
        "PATCH",
        f"/admin/user/{CTX['landlord_id']}/status",
        token=CTX.get("admin_token"),
        body={"status": "SUSPENDED"},
    )
    check_status("Admin tạm khoá landlord", code, data, 200)

    code, data = login(landlord_email, PASSWORD)
    check_status("Chặn login landlord bị SUSPENDED", code, data, 403)

    code, data = req(
        "PATCH",
        f"/admin/user/{CTX['landlord_id']}/status",
        token=CTX.get("admin_token"),
        body={"status": "ACTIVE"},
    )
    check_status("Admin mở khoá landlord", code, data, 200)

    code, data = login(landlord_email, PASSWORD)
    check_status("Landlord login lại sau khi mở khoá", code, data, 200)
    CTX["landlord_token"] = data.get("access_token")

    package_payload = {
        "name": f"autotest_pkg_{TS}",
        "price": MONEY_PACKAGE,
        "durationDays": 30,
        "maxHouses": 2,
        "maxRooms": 10,
        "description": "Gói phục vụ autotest",
    }
    code, data = req(
        "POST", "/package/add", token=CTX.get("admin_token"), body=package_payload
    )
    check_status("Admin tạo gói dịch vụ", code, data, 200)
    CTX["package_id"] = data.get("id")
    check("Gói mới có giá đúng", float(data.get("price", 0)) == MONEY_PACKAGE, str(data.get("price")))

    code, data = req("GET", "/package/all")
    check_status("Danh sách gói dịch vụ (public)", code, data, 200)
    check(
        "Gói autotest có trong danh sách",
        any(item.get("id") == CTX["package_id"] for item in (data or [])),
    )

    code, data = req(
        "PUT",
        f"/package/{CTX['package_id']}",
        token=CTX.get("admin_token"),
        body={"price": MONEY_PACKAGE, "description": "Gói autotest đã cập nhật"},
    )
    check_status("Admin cập nhật gói dịch vụ", code, data, 200)
    check(
        "Mô tả gói đã cập nhật",
        data.get("description") == "Gói autotest đã cập nhật",
        str(data.get("description")),
    )

    code, data = req(
        "POST",
        "/package/add",
        token=CTX.get("admin_token"),
        body={**package_payload, "name": f"autotest_pkg_tmp_{TS}"},
    )
    check_status("Admin tạo gói tạm để test xoá", code, data, 200)
    tmp_package_id = data.get("id")

    code, data = req(
        "DELETE", f"/package/{tmp_package_id}", token=CTX.get("admin_token")
    )
    check_status("Admin xoá gói không còn ai dùng", code, data, 200)

    code, data = req(
        "GET", "/admin/config/system", token=CTX.get("admin_token")
    )
    check_status("Admin đọc SystemConfig", code, data, 200)
    if code == 200:
        config_payload = {
            key: data.get(key)
            for key in (
                "systemName",
                "companyName",
                "hotline",
                "email",
                "website",
                "address",
                "fanpage",
            )
        }
        code2, data2 = req(
            "PUT",
            "/admin/config/system",
            token=CTX.get("admin_token"),
            body=config_payload,
        )
        check_status("Admin cập nhật SystemConfig (giữ nguyên giá trị)", code2, data2, 200)
        check(
            "SystemConfig giữ nguyên systemName",
            data2.get("systemName") == data.get("systemName"),
            f"{data2.get('systemName')} != {data.get('systemName')}",
        )

    for path, name in (
        ("/admin/dashboard/stats", "Admin xem thống kê"),
        ("/admin/dashboard/chart", "Admin xem biểu đồ doanh thu"),
        ("/admin/dashboard/categorychart", "Admin xem biểu đồ gói"),
        ("/admin/dashboard/alerts", "Admin xem cảnh báo"),
        ("/admin/dashboard/pending-landlords", "Admin xem landlord chờ duyệt"),
        ("/expenses/cashflow", "Admin xem dòng tiền"),
    ):
        code, data = req("GET", path, token=CTX.get("admin_token"))
        check_status(name, code, data, 200)

    code, data = req(
        "GET", "/admin/user/list?type=LANDLORD", token=CTX.get("admin_token")
    )
    check_status("Admin xem danh sách landlord", code, data, 200)
    check(
        "Landlord autotest có trong danh sách",
        any(str(item.get("id")) == CTX["landlord_id"] for item in (data or [])),
    )

    code, data = req(
        "GET", f"/admin/user/{CTX['tenant1_id']}", token=CTX.get("admin_token")
    )
    check_status("Admin xem chi tiết user", code, data, 200)
    check(
        "Chi tiết đúng user",
        str((data.get("user") or {}).get("id")) == CTX["tenant1_id"],
        str((data.get("user") or {}).get("id")),
    )

    # ======================================================================
    group("3. CHỦ TRỌ — HOUSE / ROOM / SERVICE / CONTRACT")
    # ======================================================================
    CTX["subscription_id"] = create_subscription_fixture(
        CTX["landlord_id"], CTX["package_id"]
    )
    CTX["category_id"], CTX["amenity_id"] = create_room_category_and_amenity(
        CTX["landlord_id"]
    )

    code, data = req("GET", "/subscription/my", token=CTX.get("landlord_token"))
    check_status("Landlord xem gói dịch vụ của mình", code, data, 200)
    check("Gói đang hoạt động", data.get("hasSubscription") is True, str(data.get("hasSubscription")))
    check("Hạn mức phòng = 10", data.get("maxRooms") == 10, str(data.get("maxRooms")))

    code, data = req(
        "POST",
        "/house",
        token=CTX.get("landlord_token"),
        body={
            "name": f"autotest_house_{TS}",
            "address": "autotest_địa_chỉ",
            "rules": ["autotest_rule_1", "autotest_rule_2"],
        },
    )
    check_status("Landlord tạo khu trọ", code, data, 201)
    CTX["house_id"] = data.get("id")

    code, data = req("GET", "/house/all", token=CTX.get("landlord_token"))
    check_status("Landlord xem danh sách khu trọ", code, data, 200)
    check(
        "Khu trọ autotest có trong danh sách",
        any(item.get("id") == CTX["house_id"] for item in (data or [])),
    )

    def create_room(name):
        code, data = req(
            "POST",
            "/api/rooms",
            token=CTX.get("landlord_token"),
            body={
                "name": name,
                "price": MONEY_ROOM,
                "deposit": MONEY_ROOM * 2,
                "area": 25,
                "capacity": 2,
                "houseId": CTX["house_id"],
                "categoryId": CTX["category_id"],
                "description": {"note": "autotest_room"},
            },
        )
        return code, data

    code, data = create_room(f"autotest_room_1_{TS}")
    check_status("Landlord tạo phòng 1", code, data, 201)
    CTX["room1_id"] = data.get("id")
    check("Phòng mới ở trạng thái EMPTY", str(data.get("status")) == "RoomStatus.EMPTY" or data.get("status") == "EMPTY")

    link_room_amenity(CTX["room1_id"], CTX["amenity_id"])

    code, data = req("GET", f"/api/rooms/{CTX['room1_id']}")
    check_status("Xem chi tiết phòng (public)", code, data, 200)
    check("Phòng có loại phòng autotest", data.get("categoryName") == f"autotest_category_{TS}", str(data.get("categoryName")))
    check(
        "Phòng có tiện ích autotest",
        any(a.get("name") == f"autotest_amenity_{TS}" for a in data.get("amenities", [])),
    )

    code, data = req("GET", "/api/rooms/room_quota", token=CTX.get("landlord_token"))
    check_status("Landlord xem hạn mức phòng", code, data, 200)
    check("Còn được thêm phòng", data.get("canAdd") is True, str(data.get("canAdd")))

    def create_service(name, unit, price, metered):
        return req(
            "POST",
            "/service",
            token=CTX.get("landlord_token"),
            body={
                "name": name,
                "unit": unit,
                "price": price,
                "isMetered": metered,
                "isDefault": True,
                "houseId": CTX["house_id"],
            },
        )

    code, data = create_service(f"autotest_Điện_{TS}", "kWh", MONEY_ELECTRIC, True)
    check_status("Lord tạo dịch vụ Điện (metered)", code, data, 201)
    CTX["electric_id"] = data.get("id")

    code, data = create_service(f"autotest_Nước_{TS}", "m3", MONEY_WATER, True)
    check_status("Landlord tạo dịch vụ Nước (metered)", code, data, 201)
    CTX["water_id"] = data.get("id")

    code, data = create_service(f"autotest_Internet_{TS}", "tháng", MONEY_INTERNET, False)
    check_status("Landlord tạo dịch vụ Internet (cố định)", code, data, 201)
    CTX["internet_id"] = data.get("id")

    code, data = create_service(f"autotest_Điện_{TS}", "kWh", MONEY_ELECTRIC, True)
    check_status("Chặn tạo dịch vụ trùng tên trong cùng khu trọ", code, data, 409)

    code, data = req(
        "GET", f"/service?house_id={CTX['house_id']}", token=CTX.get("landlord_token")
    )
    check_status("Landlord xem danh sách dịch vụ", code, data, 200)
    check("Có đủ 3 dịch vụ autotest", len(data or []) >= 3, str(len(data or [])))

    start_dt = (datetime.now() - timedelta(days=60)).isoformat()
    end_dt = (datetime.now() + timedelta(days=180)).isoformat()
    contract_payload = {
        "startDate": start_dt,
        "endDate": end_dt,
        "deposit": MONEY_ROOM * 2,
        "roomId": CTX["room1_id"],
        "tenantId": CTX["tenant1_id"],
    }
    code, data = req(
        "POST", "/contract", token=CTX.get("landlord_token"), body=contract_payload
    )
    check_status("Landlord lập hợp đồng", code, data, 201)
    CTX["contract1_id"] = data.get("id")

    code, data = req("GET", f"/api/rooms/{CTX['room1_id']}")
    check_status("Đọc lại phòng sau khi lập hợp đồng", code, data, 200)
    check("Phòng tự chuyển RENTED", str(data.get("status")) in ("RENTED", "RoomStatus.RENTED"), str(data.get("status")))

    code, data = req(
        "POST", "/contract", token=CTX.get("landlord_token"), body=contract_payload
    )
    check_status("Chặn lập hợp đồng trùng phòng đang RENTED", code, data, 409)

    code, data = req(
        "GET", "/contract/all", token=CTX.get("landlord_token")
    )
    check_status("Landlord xem danh sách hợp đồng", code, data, 200)
    check(
        "Hợp đồng autotest có trong danh sách",
        any(item.get("id") == CTX["contract1_id"] for item in (data or [])),
    )

    code, data = req(
        "GET", "/contract/tenants", token=CTX.get("landlord_token")
    )
    check_status("Landlord xem danh sách người thuê", code, data, 200)

    # ======================================================================
    group("4. CHỐT CHỈ SỐ — HOÁ ĐƠN — THANH TOÁN — CHI PHÍ")
    # ======================================================================
    code, data = req(
        "PUT",
        "/meter-reading",
        token=CTX.get("landlord_token"),
        body={
            "billingMonth": CURRENT_MONTH,
            "items": [
                {
                    "roomId": CTX["room1_id"],
                    "serviceId": CTX["electric_id"],
                    "oldValue": 100,
                    "newValue": 150,
                },
                {
                    "roomId": CTX["room1_id"],
                    "serviceId": CTX["water_id"],
                    "oldValue": 20,
                    "newValue": 25,
                },
            ],
        },
    )
    check_status("Chốt chỉ số điện + nước kỳ hiện tại", code, data, 200)
    check("Đã lưu 2 chỉ số", data.get("saved") == 2, str(data.get("saved")))

    code, data = req(
        "PUT",
        "/meter-reading",
        token=CTX.get("landlord_token"),
        body={
            "billingMonth": CURRENT_MONTH,
            "items": [
                {
                    "roomId": CTX["room1_id"],
                    "serviceId": CTX["electric_id"],
                    "oldValue": 200,
                    "newValue": 190,
                }
            ],
        },
    )
    check_status("Chặn chỉ số mới < chỉ số cũ", code, data, 400)

    code, data = req(
        "GET",
        f"/meter-reading?billing_month={CURRENT_MONTH}",
        token=CTX.get("landlord_token"),
    )
    check_status("Landlord xem bảng chỉ số", code, data, 200)
    rows = [r for r in (data or {}).get("rows", []) if r.get("roomId") == CTX["room1_id"]]
    check("Bảng chỉ số có 2 dòng của phòng autotest", len(rows) == 2, str(len(rows)))
    check("Chưa có hoá đơn nên hasInvoice=false", all(r.get("hasInvoice") is False for r in rows))

    code, data = req(
        "POST",
        "/invoice",
        token=CTX.get("landlord_token"),
        body={"contractId": CTX["contract1_id"], "billingMonth": PREV_MONTH},
    )
    check_status("Chặn xuất hoá đơn khi chưa chốt đủ chỉ số", code, data, 409)
    check(
        "Thông báo lỗi nêu rõ chưa chốt chỉ số",
        isinstance(data, dict) and "Chưa chốt chỉ số" in str(data.get("detail", "")),
        str(data),
    )

    code, data = req(
        "GET",
        f"/invoice/preview?contract_id={CTX['contract1_id']}&billing_month={CURRENT_MONTH}",
        token=CTX.get("landlord_token"),
    )
    check_status("Preview hoá đơn kỳ hiện tại", code, data, 200)
    expected_total = MONEY_ROOM + 50 * MONEY_ELECTRIC + 5 * MONEY_WATER + MONEY_INTERNET
    check(
        f"Tổng tiền preview đúng công thức ({expected_total:,.0f})",
        float(data.get("totalAmount", 0)) == expected_total,
        str(data.get("totalAmount")),
    )
    detail_names = {d.get("name") for d in data.get("details", [])}
    check(
        "Preview đủ 4 dòng (phòng, điện, nước, internet)",
        len(data.get("details", [])) == 4,
        str(detail_names),
    )

    code, data = req(
        "POST",
        "/invoice",
        token=CTX.get("landlord_token"),
        body={"contractId": CTX["contract1_id"], "billingMonth": CURRENT_MONTH},
    )
    check_status("Landlord xuất hoá đơn", code, data, 201)
    CTX["invoice1_id"] = data.get("id")
    check(
        "Tổng hoá đơn đúng công thức",
        float(data.get("totalAmount", 0)) == expected_total,
        str(data.get("totalAmount")),
    )
    check("Hoá đơn mới ở trạng thái UNPAID", str(data.get("status")) in ("UNPAID", "InvoiceStatus.UNPAID"))

    code, data = req(
        "POST",
        "/invoice",
        token=CTX.get("landlord_token"),
        body={"contractId": CTX["contract1_id"], "billingMonth": CURRENT_MONTH},
    )
    check_status("Chặn xuất trùng hoá đơn cùng kỳ", code, data, 409)

    code, data = req(
        "GET",
        f"/invoice/all?billing_month={CURRENT_MONTH}",
        token=CTX.get("landlord_token"),
    )
    check_status("Landlord xem danh sách hoá đơn", code, data, 200)
    check(
        "Hoá đơn autotest có trong danh sách",
        any(item.get("id") == CTX["invoice1_id"] for item in (data or [])),
    )

    code, data = req(
        "GET",
        f"/meter-reading?billing_month={CURRENT_MONTH}",
        token=CTX.get("landlord_token"),
    )
    rows = [r for r in (data or {}).get("rows", []) if r.get("roomId") == CTX["room1_id"]]
    check("Sau khi xuất hoá đơn, chỉ số bị khoá (hasInvoice=true)", all(r.get("hasInvoice") for r in rows))

    code, data = req(
        "PUT",
        "/meter-reading",
        token=CTX.get("landlord_token"),
        body={
            "billingMonth": CURRENT_MONTH,
            "items": [
                {
                    "roomId": CTX["room1_id"],
                    "serviceId": CTX["electric_id"],
                    "oldValue": 100,
                    "newValue": 160,
                }
            ],
        },
    )
    check_status("Chặn sửa chỉ số khi phòng đã có hoá đơn", code, data, 400)

    code, data = req(
        "POST",
        "/expenses/",
        token=CTX.get("landlord_token"),
        body={
            "title": f"autotest_expense_{TS}",
            "amount": MONEY_EXPENSE,
            "category": "MAINTENANCE",
            "roomId": CTX["room1_id"],
            "payeeName": "autotest_payee",
        },
    )
    check_status("Landlord ghi nhận chi phí", code, data, 201)
    expense_id = data.get("id")

    code, data = req(
        "PUT",
        f"/expenses/{expense_id}",
        token=CTX.get("landlord_token"),
        body={
            "title": f"autotest_expense_{TS}",
            "amount": MONEY_EXPENSE,
            "category": "MAINTENANCE",
            "roomId": CTX["room1_id"],
            "payeeName": "autotest_payee_updated",
        },
    )
    check_status("Landlord cập nhật chi phí", code, data, 200)
    check("Chi phí đã cập nhật payee", data.get("payeeName") == "autotest_payee_updated")

    code, data = req(
        "POST",
        "/expenses/",
        token=CTX.get("tenant1_token"),
        body={"title": "autotest_forbidden", "amount": 1000},
    )
    check_status("Chặn tenant ghi chi phí", code, data, 403)

    code, data = req("GET", "/expenses/cashflow", token=CTX.get("landlord_token"))
    check_status("Landlord xem dòng tiền trước thanh toán", code, data, 200)
    summary = (data or {}).get("summary", {})
    check(
        "Dòng tiền ghi nhận chi phí + gói (Out = 750.000)",
        float(summary.get("totalOut", 0)) == MONEY_EXPENSE + MONEY_PACKAGE,
        str(summary),
    )

    # ======================================================================
    group("5. NGƯỜI THUÊ — RBAC / TICKET / THÔNG BÁO / ĐÁNH GIÁ")
    # ======================================================================
    code, data = req("GET", "/contract/me", token=CTX.get("tenant1_token"))
    check_status("Tenant 1 xem hợp đồng của mình", code, data, 200)
    check("Hợp đồng đúng phòng 1", str(data.get("id")) == CTX["contract1_id"], str(data.get("id")))

    code, data = req("GET", "/invoice/my", token=CTX.get("tenant1_token"))
    check_status("Tenant 1 xem hoá đơn của mình", code, data, 200)
    check(
        "Hoá đơn autotest có trong danh sách",
        any(item.get("id") == CTX["invoice1_id"] for item in (data or [])),
    )
    check(
        "Không lẫn hoá đơn hợp đồng khác",
        all(item.get("contractId") == CTX["contract1_id"] for item in (data or [])),
    )

    code, data = req("GET", "/invoice/all", token=CTX.get("tenant1_token"))
    check_status("Chặn tenant xem toàn bộ hoá đơn", code, data, 403)

    code, data = req("GET", "/house/all", token=CTX.get("tenant1_token"))
    check_status("Chặn tenant xem quản lý khu trọ", code, data, 403)

    code, data = req(
        "POST",
        "/house",
        token=CTX.get("tenant1_token"),
        body={"name": "autotest_forbidden_house", "address": "x"},
    )
    check_status("Chặn tenant tạo khu trọ", code, data, 403)

    code, data = req("GET", f"/api/user/{CTX['tenant2_id']}", token=CTX.get("tenant1_token"))
    check_status("Chặn tenant xem hồ sơ tenant khác", code, data, 403)

    code, data = req("GET", "/admin/user/list", token=CTX.get("tenant1_token"))
    check_status("Chặn tenant gọi API admin", code, data, 403)

    code, data = req(
        "POST",
        "/api/ticket",
        token=CTX.get("tenant1_token"),
        body={
            "title": f"autotest_ticket_{TS}",
            "description": "autotest_mô_tả_sự_cố",
            "roomId": CTX["room1_id"],
        },
    )
    check_status("Tenant gửi ticket sự cố", code, data, 201)
    CTX["ticket1_id"] = data.get("id")
    check("Ticket mới ở trạng thái OPEN", str(data.get("status")) in ("OPEN", "TicketStatus.OPEN"), str(data.get("status")))

    code, data = req("GET", "/api/ticket", token=CTX.get("tenant1_token"))
    check_status("Tenant xem danh sách ticket của mình", code, data, 200)
    check(
        "Chỉ thấy ticket do chính mình tạo",
        all(str(item.get("createdBy")) == CTX["tenant1_id"] for item in (data or [])),
    )

    code, data = req(
        "GET", "/api/ticket?status=OPEN", token=CTX.get("landlord_token")
    )
    check_status("Landlord xem ticket chờ tiếp nhận", code, data, 200)
    check(
        "Ticket autotest có trong danh sách của landlord",
        any(item.get("id") == CTX["ticket1_id"] for item in (data or [])),
    )

    code, data = req(
        "PUT",
        f"/api/ticket/{CTX['ticket1_id']}",
        token=CTX.get("tenant1_token"),
        body={"status": "RESOLVED"},
    )
    check_status("Chặn tenant tự đổi trạng thái ticket", code, data, 403)

    code, data = req(
        "PUT",
        f"/api/ticket/{CTX['ticket1_id']}",
        token=CTX.get("landlord_token"),
        body={"status": "IN_PROGRESS"},
    )
    check_status("Landlord chuyển ticket sang IN_PROGRESS", code, data, 200)

    code, data = req("GET", "/notifications?limit=100", token=CTX.get("tenant1_token"))
    check_status("Tenant đọc thông báo", code, data, 200)
    notifs = data or []
    check(
        "Tenant nhận thông báo đổi trạng thái từ landlord",
        any(
            n.get("type") == "TICKET"
            and "Cập nhật yêu cầu" in (n.get("title") or "")
            and "Đang xử lý" in (n.get("content") or "")
            and n.get("senderRole") == "LANDLORD"
            for n in notifs
        ),
        str([n.get("title") for n in notifs[:5]]),
    )

    code, data = req(
        "POST",
        f"/api/ticket/{CTX['ticket1_id']}/replies",
        token=CTX.get("landlord_token"),
        body={"content": "autotest_landlord_reply_1"},
    )
    check_status("Landlord phản hồi ticket", code, data, 201)

    code, data = req(
        "GET", f"/api/ticket/{CTX['ticket1_id']}/replies", token=CTX.get("tenant1_token")
    )
    check_status("Tenant xem luồng phản hồi", code, data, 200)
    check(
        "Tenant thấy phản hồi của landlord",
        any(
            r.get("authorRole") == "LANDLORD"
            and r.get("content") == "autotest_landlord_reply_1"
            for r in (data or [])
        ),
    )

    code, data = req("GET", "/notifications?limit=100", token=CTX.get("tenant1_token"))
    check(
        "Tenant nhận thông báo có phản hồi mới",
        any(
            "Phản hồi mới" in (n.get("title") or "")
            and n.get("senderRole") == "LANDLORD"
            for n in (data or [])
        ),
    )

    code, data = req(
        "POST",
        f"/api/ticket/{CTX['ticket1_id']}/replies",
        token=CTX.get("tenant1_token"),
        body={"content": "autotest_tenant_reply_1"},
    )
    check_status("Tenant phản hồi lại ticket", code, data, 201)

    code, data = req(
        "GET", f"/api/ticket/{CTX['ticket1_id']}/replies", token=CTX.get("landlord_token")
    )
    check(
        "Landlord thấy phản hồi của tenant",
        any(r.get("content") == "autotest_tenant_reply_1" for r in (data or [])),
    )

    code, data = req(
        "PUT",
        f"/api/ticket/{CTX['ticket1_id']}",
        token=CTX.get("landlord_token"),
        body={"status": "RESOLVED"},
    )
    check_status("Landlord chuyển ticket sang RESOLVED", code, data, 200)

    code, data = req("GET", f"/api/ticket/{CTX['ticket1_id']}", token=CTX.get("tenant1_token"))
    check_status("Tenant xem chi tiết ticket sau xử lý", code, data, 200)
    check("Ticket đã RESOLVED", str(data.get("status")) in ("RESOLVED", "TicketStatus.RESOLVED"), str(data.get("status")))

    code, data = req("GET", "/notifications?limit=100", token=CTX.get("tenant1_token"))
    check(
        "Tenant nhận thông báo đã giải quyết",
        any("Đã giải quyết" in (n.get("content") or "") for n in (data or [])),
    )

    code, data = req("POST", "/invoice/me/pay", token=CTX.get("tenant1_token"))
    check_status("Tenant thanh toán hoá đơn", code, data, 200)
    check("Thanh toán xong chuyển PAID", data.get("status") == "PAID", str(data.get("status")))
    check(
        "Số tiền thanh toán đúng",
        float(data.get("amount", 0)) == expected_total,
        str(data.get("amount")),
    )

    code, data = req("GET", "/invoice/my", token=CTX.get("tenant1_token"))
    paid_invoice = next(
        (item for item in (data or []) if item.get("id") == CTX["invoice1_id"]), None
    )
    check("Hoá đơn của tenant đã PAID", bool(paid_invoice) and paid_invoice.get("status") == "PAID", str(paid_invoice and paid_invoice.get("status")))
    check(
        "Đã ghi nhận InvoicePayment",
        bool(paid_invoice)
        and paid_invoice.get("payment", {}).get("amount") == expected_total
        and paid_invoice.get("payment", {}).get("status") == "COMPLETED",
        str(paid_invoice.get("payment") if paid_invoice else None),
    )

    code, data = req("GET", "/notifications?limit=100", token=CTX.get("landlord_token"))
    check_status("Landlord đọc thông báo", code, data, 200)
    check(
        "Landlord nhận thông báo tenant thanh toán",
        any(
            "Khách thuê đã thanh toán" in (n.get("title") or "")
            and n.get("senderRole") == "TENANT"
            for n in (data or [])
        ),
        str([n.get("title") for n in (data or [])[:5]]),
    )

    code, data = req("GET", "/expenses/cashflow", token=CTX.get("landlord_token"))
    check_status("Landlord xem dòng tiền sau thanh toán", code, data, 200)
    summary = (data or {}).get("summary", {})
    check(
        "Dòng tiền In đúng tiền hoá đơn",
        float(summary.get("totalIn", 0)) == expected_total,
        str(summary),
    )
    check(
        "Lợi nhuận = In - Out",
        float(summary.get("profit", 0)) == expected_total - MONEY_PACKAGE - MONEY_EXPENSE,
        str(summary),
    )

    code, data = req(
        "POST",
        "/review/",
        token=CTX.get("tenant1_token"),
        body={"rating": 5, "comment": f"autotest_review_{TS}", "roomId": CTX["room1_id"]},
    )
    check_status("Tenant gửi đánh giá", code, data, 200)

    code, data = req(
        "POST",
        "/review/",
        token=CTX.get("tenant1_token"),
        body={"rating": 4, "comment": "autotest_duplicate", "roomId": CTX["room1_id"]},
    )
    check_status("Chặn đánh giá trùng phòng", code, data, 409)

    code, data = req("GET", "/review/me", token=CTX.get("tenant1_token"))
    check_status("Tenant xem đánh giá của mình", code, data, 200)
    check(
        "Đánh giá autotest có trong danh sách",
        any(item.get("comment") == f"autotest_review_{TS}" for item in (data or [])),
    )

    code, data = req("GET", f"/review/room/{CTX['room1_id']}")
    check_status("Công khai đánh giá theo phòng", code, data, 200)
    check(
        "Đánh giá hiển thị theo phòng",
        any(item.get("comment") == f"autotest_review_{TS}" for item in (data or [])),
    )

    # Tạo phòng 2 + hợp đồng cho tenant 2 để test RBAC chéo
    code, data = create_room(f"autotest_room_2_{TS}")
    check_status("Landlord tạo phòng 2", code, data, 201)
    CTX["room2_id"] = data.get("id")
    code, data = req(
        "POST",
        "/contract",
        token=CTX.get("landlord_token"),
        body={
            "startDate": start_dt,
            "endDate": end_dt,
            "deposit": MONEY_ROOM * 2,
            "roomId": CTX["room2_id"],
            "tenantId": CTX["tenant2_id"],
        },
    )
    check_status("Landlord lập hợp đồng cho tenant 2", code, data, 201)
    CTX["contract2_id"] = data.get("id")

    code, data = login(tenant2_email, PASSWORD)
    check_status("Đăng nhập tenant 2", code, data, 200)
    CTX["tenant2_token"] = data.get("access_token")

    code, data = req("GET", "/contract/me", token=CTX.get("tenant2_token"))
    check_status("Tenant 2 xem hợp đồng của mình", code, data, 200)
    check("Tenant 2 thấy đúng hợp đồng 2", str(data.get("id")) == CTX["contract2_id"], str(data.get("id")))

    code, data = req(
        "POST",
        "/api/ticket",
        token=CTX.get("tenant2_token"),
        body={
            "title": f"autotest_ticket_tenant2_{TS}",
            "description": "autotest_ticket_tenant_2",
            "roomId": CTX["room2_id"],
        },
    )
    check_status("Tenant 2 gửi ticket riêng", code, data, 201)
    CTX["ticket2_id"] = data.get("id")

    code, data = req(
        "GET", f"/api/ticket/{CTX['ticket2_id']}", token=CTX.get("tenant1_token")
    )
    check_status("Chặn tenant 1 xem ticket của tenant 2", code, data, 403)

    code, data = req(
        "PUT",
        f"/api/ticket/{CTX['ticket2_id']}",
        token=CTX.get("tenant1_token"),
        body={"title": "autotest_hijack"},
    )
    check_status("Chặn tenant 1 sửa ticket của tenant 2", code, data, 403)

    code, data = req(
        "POST",
        "/review/",
        token=CTX.get("tenant2_token"),
        body={"rating": 1, "comment": "autotest_cross_review", "roomId": CTX["room1_id"]},
    )
    check_status("Chặn tenant 2 đánh giá phòng không thuê", code, data, 403)

    # ======================================================================
    group("6. DỌN DỮ LIỆU & KIỂM TRA AN TOÀN")
    # ======================================================================
    remaining = cleanup_autotest_data()
    check(
        "Không còn user autotest_",
        remaining.get("User", 0) == 0,
        str(remaining),
    )
    check(
        "Không còn package/amenity autotest_",
        remaining.get("Package", 0) == 0 and remaining.get("Amenity", 0) == 0,
        str(remaining),
    )

    end_counts = snapshot_counts()
    diff = {
        table: (START_COUNTS.get(table, 0), end_counts.get(table, 0))
        for table in START_COUNTS
        if table not in VOLATILE_TABLES
        and START_COUNTS.get(table, 0) != end_counts.get(table, 0)
    }
    check(
        "Dữ liệu mẫu không thay đổi (snapshot trước/sau)",
        not diff,
        json.dumps(diff, ensure_ascii=False),
    )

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


def write_report():
    report_path = Path(__file__).with_name("autotest_report.md")
    lines = [
        "# Kết quả autotest TrọHub",
        "",
        f"- Thời điểm: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}",
        f"- Server: {BASE_URL}",
        f"- Kỳ hoá đơn test: {CURRENT_MONTH}",
        f"- Prefix dữ liệu test: `autotest_`",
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
    failed = total - passed
    lines += [
        "",
        f"**Tổng: {passed}/{total} PASS, {failed} FAIL**",
        "",
    ]
    report_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nĐã ghi báo cáo: {report_path}")
    return total, passed, failed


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
