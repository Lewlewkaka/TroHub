from datetime import date, datetime
from typing import Optional
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Enum import InvoiceStatus
from src.models.House import House
from src.models.Invoice import Invoice
from src.models.Notification import Notification
from src.models.Package import Package
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.Room import Room
from src.models.User import User
from src.services import Landlord_freeze_service, Notify_service

REMINDER_DAYS = (7, 3, 1, 0)


def _get_active_subscription(session: Session, landlord_id: UUID):
    return session.scalar(
        select(Subscription)
        .where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
        )
        .order_by(Subscription.endDate.desc())
    )


def _days_left(end_date: datetime) -> int:
    return (end_date.date() - datetime.utcnow().date()).days


def _reminder_content(package_name: str, end_date: datetime, days_left: int) -> tuple[str, str]:
    end_text = end_date.strftime("%d/%m/%Y")

    if days_left > 0:
        title = f"{package_name} sắp hết hạn"
        content = (
            f"{package_name} sẽ hết hạn sau {days_left} ngày ({end_text}). "
            "Vui lòng gia hạn để tiếp tục thêm phòng và sử dụng hệ thống."
        )
    elif days_left == 0:
        title = f"{package_name} hết hạn hôm nay"
        content = (
            f"{package_name} hết hạn hôm nay ({end_text}). "
            "Vui lòng gia hạn để tiếp tục sử dụng."
        )
    else:
        title = f"{package_name} đã hết hạn"
        content = (
            f"{package_name} đã hết hạn từ ngày {end_text}. "
            "Vui lòng gia hạn để tiếp tục sử dụng."
        )

    return title, content


def _create_reminder(session: Session, landlord_id: UUID, title: str, content: str) -> bool:
    exists = session.scalar(
        select(Notification.id).where(
            Notification.receiverId == landlord_id,
            Notification.type == "BILLING",
            Notification.title == title,
            Notification.content == content,
        )
    )
    if exists is not None:
        return False

    session.add(
        Notification(
            title=title,
            content=content,
            type="BILLING",
            receiverId=landlord_id,
        )
    )
    session.commit()
    return True


def _subscription_summary(session: Session, subscription, reminder_created: bool = False) -> dict:
    package = session.get(Package, subscription.packageId)
    used_rooms = session.scalar(
        select(func.count(Room.id)).where(Room.landlordId == subscription.landlordId)
    )

    return {
        "hasSubscription": True,
        "packageId": str(subscription.packageId),
        "packageName": package.name if package else "Gói dịch vụ",
        "price": float(package.price) if package else 0,
        "startDate": subscription.startDate.isoformat() if subscription.startDate else None,
        "endDate": subscription.endDate.isoformat() if subscription.endDate else None,
        "status": subscription.status,
        "autoRenew": bool(subscription.autoRenew),
        "daysLeft": _days_left(subscription.endDate),
        "maxRooms": package.maxRooms if package else 0,
        "maxHouses": package.maxHouses if package else 0,
        "usedRooms": used_rooms,
        "reminderCreated": reminder_created,
    }


# Endpoint: PATCH /subscription/auto-renew — Subscription_router.update_auto_renew
# Việc làm: Bật/tắt tự động gia hạn gói của landlord.
def set_auto_renew(session: Session, landlord_id: UUID, enabled: bool) -> dict:
    subscription = _get_active_subscription(session, landlord_id)
    if subscription is None:
        raise ValueError("Không có gói dịch vụ đang hoạt động")

    subscription.autoRenew = enabled
    session.commit()
    return _subscription_summary(session, subscription)


# Endpoint: GET /notifications — Notify_router.list_notifications
# Endpoint: GET /notifications/unread-count — Notify_router.unread_count
# Endpoint: GET /subscription/my — Subscription_router.get_my_subscription
# Endpoint: POST /subscription/renew — Subscription_router.renew_subscription
# Việc làm: Tóm tắt gói hiện tại + nhắc gói sắp hết hạn; tự đóng băng phòng nếu không còn gói.
def check_subscription_reminder(session: Session, landlord_id: UUID) -> dict:
    subscription = _get_active_subscription(session, landlord_id)

    if subscription is None:
        Landlord_freeze_service.freeze_landlord_rooms(session, landlord_id)
        latest = session.scalar(
            select(Subscription)
            .where(Subscription.landlordId == landlord_id)
            .order_by(Subscription.endDate.desc())
        )
        if latest is None:
            return {"hasSubscription": False}
        return _subscription_summary(session, latest)

    package = session.get(Package, subscription.packageId)
    package_name = package.name if package else "Gói dịch vụ"
    days_left = _days_left(subscription.endDate)
    reminder_created = False

    if days_left < 0:
        title, content = _reminder_content(package_name, subscription.endDate, days_left)
        reminder_created = _create_reminder(session, landlord_id, title, content)
        subscription.status = "EXPIRED"
        session.commit()
        Landlord_freeze_service.freeze_landlord_rooms(session, landlord_id)
    else:
        Landlord_freeze_service.unfreeze_landlord_rooms(session, landlord_id)
        if days_left in REMINDER_DAYS:
            title, content = _reminder_content(package_name, subscription.endDate, days_left)
            reminder_created = _create_reminder(session, landlord_id, title, content)

    return _subscription_summary(session, subscription, reminder_created)


def _overdue_from(billing_month: str) -> Optional[date]:
    try:
        year, month = (int(part) for part in billing_month.split("-"))
        if month < 1 or month > 12:
            return None
        if month == 12:
            return date(year + 1, 1, 1)
        return date(year, month + 1, 1)
    except (AttributeError, TypeError, ValueError):
        return None


def _format_money(value) -> str:
    return f"{value:,.0f}".replace(",", ".")


# Endpoint: GET /notifications — Notify_router.list_notifications
# Endpoint: GET /notifications/unread-count — Notify_router.unread_count
# Việc làm: Tạo thông báo nhắc hoá đơn quá hạn cho tenant (gọi mỗi lần xem/đếm thông báo).
def check_overdue_invoice_reminders(session: Session, user: User) -> int:
    if user.role != "TENANT":
        return 0

    rows = session.execute(
        select(
            Invoice.billingMonth,
            Invoice.totalAmount,
            Invoice.amountPaid,
            Room.name.label("roomName"),
            House.name.label("houseName"),
        )
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .where(
            ContractTenant.tenantId == user.id,
            Invoice.status == InvoiceStatus.UNPAID,
        )
    ).mappings().all()

    today = date.today()
    created = 0

    for row in rows:
        overdue_from = _overdue_from(row.billingMonth)
        if overdue_from is None or today < overdue_from:
            continue

        label = f"{row.billingMonth[5:7]}/{row.billingMonth[:4]}"
        title = f"Hóa đơn tháng {label} đã quá hạn"

        exists = session.scalar(
            select(Notification.id).where(
                Notification.receiverId == user.id,
                Notification.type == "BILLING",
                Notification.title == title,
            )
        )
        if exists is not None:
            continue

        remaining = (row.totalAmount or 0) - (row.amountPaid or 0)
        session.add(Notification(
            title=title,
            content=(
                f"Phòng {row.roomName} - {row.houseName}: hóa đơn tháng {label} "
                f"còn {_format_money(remaining)} đ chưa thanh toán. "
                "Vui lòng đóng tiền trọ ngay."
            ),
            type="BILLING",
            receiverId=user.id,
            isRead=False,
        ))
        created += 1

    if created:
        session.commit()

    return created

def unpaid_landlord(session: Session) -> Optional[list[UUID]]:
    active_subscription_exists = (
        select(Subscription.id)
        .where(
            Subscription.landlordId == User.id,
            Subscription.status == "ACTIVE",
        )
        .exists()
    )
    paid_exists = (
        select(SubscriptionPayment.id)
        .join(Subscription, Subscription.id == SubscriptionPayment.subscriptionId)
        .where(
            Subscription.landlordId == User.id,
            Subscription.status == "ACTIVE",
            SubscriptionPayment.status == "COMPLETED",
            func.to_char(SubscriptionPayment.paymentDate, "YYYY-MM") == func.to_char(func.now(), "YYYY-MM"), # co thanh toan trong thang nay hay chua???
        )
        .exists()
    )

    stmt = select(User.id).where(
        User.role == "LANDLORD",
        User.status == "ACTIVE",
        active_subscription_exists,
        ~paid_exists,
    )
    return list(session.scalars(stmt).all())

def notify_all_unpaid_landlord (session: Session, current_admin: User):
    ids = unpaid_landlord(session)
    if not ids:
        return {
            "success": False,
            "message": "Không có chủ trọ nào cần nhắc",
            "count": 0,
        }
    return Notify_service.send_notifications(session,
                                            sender=current_admin,
                                            receiver_ids=ids,title="Nhắc thanh toán phí gói dịch vụ",
                                            content="Gói của quý khách hàng đã quá hạn, vui lòng thanh toán để sử dụng tiếp tục dịch vụ của chúng tôi. Cảm ơn quý khách hàng",
                                            type="BILLING",)

def unpaid_tenant(session: Session, landlord_id: UUID) -> list[UUID]:
    now = datetime.now()
    current_month = now.strftime("%Y-%m")
    stmt = (
        select(User.id)
        .join(ContractTenant, ContractTenant.tenantId == User.id)
        .join(Contract, Contract.id == ContractTenant.contractId)
        .join(Invoice, Invoice.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(House.landlord_id == landlord_id,
                Contract.isActive.is_(True),
                User.role == "TENANT",
                User.status == "ACTIVE",
                Invoice.status == InvoiceStatus.UNPAID,
                Invoice.billingMonth <= current_month,
        )
        .distinct()
    )
    return list(session.scalars(stmt).all())

def notify_all_unpaid_tenant(session: Session, current_landlord: User):
    ids = unpaid_tenant(session, current_landlord.id)
    if not ids:
        return {
            "success": False,
            "message": "Không có người thuê nào cần nhắc",
            "count": 0,
        }

    return Notify_service.send_notifications(
        session,
        sender=current_landlord,
        receiver_ids=ids,
        title="Nhắc thanh toán tiền nhà",
        content=(
            "Kính gửi quý khách, hệ thống ghi nhận quý khách còn hoá đơn tiền nhà chưa thanh toán. "
            "Vui lòng kiểm tra và thanh toán sớm tại ứng dụng TrọHub. Cảm ơn quý khách."
        ),
        type="BILLING",
    )