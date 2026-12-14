from datetime import datetime, timezone # Thêm timezone
from typing import Optional
from uuid import UUID

from sqlalchemy import String, case, cast, func, select, update, not_
from sqlalchemy.orm import Session

from src.config.database import engine
from src.models.Enum import RoomStatus
from src.models.Room import Room
from src.models.Subcription import Subscription
from src.models.User import User

FROZEN_SUFFIX = "_FROZEN"

_BASE_STATUSES = (RoomStatus.EMPTY, RoomStatus.RENTED, RoomStatus.MAINTENANCE)
_FROZEN_PACKAGE_STATUSES = (RoomStatus.EMPTY_FROZEN, RoomStatus.RENTED_FROZEN, RoomStatus.MAINTENANCE_FROZEN)

def _build_freeze_case():
    return case(
        (Room.status == RoomStatus.EMPTY, RoomStatus.EMPTY_FROZEN),
        (Room.status == RoomStatus.RENTED, RoomStatus.RENTED_FROZEN),
        (Room.status == RoomStatus.MAINTENANCE, RoomStatus.MAINTENANCE_FROZEN),
        else_=Room.status,
    )

def _build_unfreeze_case():
    return case(
        (Room.status == RoomStatus.EMPTY_FROZEN, RoomStatus.EMPTY),
        (Room.status == RoomStatus.RENTED_FROZEN, RoomStatus.RENTED),
        (Room.status == RoomStatus.MAINTENANCE_FROZEN, RoomStatus.MAINTENANCE),
        else_=Room.status,
    )

def get_active_subscription(session: Session, landlord_id: UUID) -> Optional[Subscription]:
    now = datetime.now(timezone.utc) # 🔥 FIX 1: Dùng UTC
    return session.scalar(
        select(Subscription)
        .where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
            Subscription.endDate >= now,
        )
        .order_by(Subscription.endDate.desc())
    )


def has_active_subscription(session: Session, landlord_id: UUID) -> bool:
    """True nếu chủ trọ còn ít nhất một gói ACTIVE chưa hết hạn."""
    return get_active_subscription(session, landlord_id) is not None


def is_frozen_status(status) -> bool:
    """True với cả phòng tạm đóng do hết gói (*_FROZEN) và phòng đóng thủ công."""
    value = status.value if hasattr(status, "value") else str(status)
    return value == RoomStatus.FROZEN.value or value.endswith(FROZEN_SUFFIX)


def freeze_landlord_rooms(session: Session, landlord_id: UUID) -> int:
    result = session.execute(
        update(Room)
        .where(
            Room.landlordId == landlord_id,
            Room.status.in_(_BASE_STATUSES),
        )
        .values(status=_build_freeze_case())
    )
    changed = result.rowcount or 0
    if changed:
        session.commit()
    return changed

def unfreeze_landlord_rooms(session: Session, landlord_id: UUID) -> int:
    result = session.execute(
        update(Room)
        .where(
            Room.landlordId == landlord_id,
            Room.status.in_(_FROZEN_PACKAGE_STATUSES),
        )
        .values(status=_build_unfreeze_case())
    )
    changed = result.rowcount or 0
    if changed:
        session.commit()
    return changed

def sync_landlord_freeze_state(session: Session, landlord_id: UUID) -> dict:
    now = datetime.now(timezone.utc) # 🔥 FIX 1: Dùng UTC
    active = get_active_subscription(session, landlord_id)
    
    if active is not None:
        changed = unfreeze_landlord_rooms(session, landlord_id)
        return {"frozen": False, "changedRooms": changed, "expiredSubscriptions": 0}

    expired_res = session.execute(
        update(Subscription)
        .where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
            Subscription.endDate < now,
        )
        .values(status="EXPIRED")
    )
    expired_count = expired_res.rowcount or 0
    if expired_count:
        session.commit()

    changed = freeze_landlord_rooms(session, landlord_id)
    return {
        "frozen": True,
        "changedRooms": changed,
        "expiredSubscriptions": expired_count,
    }

def sync_all_landlords(session: Session) -> dict:
    now = datetime.now(timezone.utc) # 🔥 FIX 1: Dùng UTC

    active_user_landlords_sq = select(User.id).where(
        User.role == "LANDLORD",
        User.status == "ACTIVE",
    )
    active_sub_landlords_sq = select(Subscription.landlordId).where(
        Subscription.status == "ACTIVE",
        Subscription.endDate >= now,
    )

    expired_res = session.execute(
        update(Subscription)
        .where(
            Subscription.status == "ACTIVE",
            Subscription.endDate < now,
        )
        .values(status="EXPIRED")
    )
    expired_subs = expired_res.rowcount or 0

    freeze_res = session.execute(
        update(Room)
        .where(
            Room.landlordId.in_(active_user_landlords_sq),
            # 🔥 FIX 2: Dùng not_(in_) thay vì not_in để tránh lỗi NULL
            not_(Room.landlordId.in_(active_sub_landlords_sq)), 
            Room.status.in_(_BASE_STATUSES),
        )
        .values(status=_build_freeze_case())
    )

    unfreeze_res = session.execute(
        update(Room)
        .where(
            Room.landlordId.in_(active_user_landlords_sq),
            Room.landlordId.in_(active_sub_landlords_sq),
            Room.status.in_(_FROZEN_PACKAGE_STATUSES),
        )
        .values(status=_build_unfreeze_case())
    )

    total_landlords = (
        session.scalar(
            select(func.count())
            .select_from(User)
            .where(User.role == "LANDLORD", User.status == "ACTIVE")
        ) or 0
    )
    unfrozen_landlords = (
        session.scalar(
            select(func.count(func.distinct(Subscription.landlordId))).where(
                Subscription.landlordId.in_(active_user_landlords_sq),
                Subscription.status == "ACTIVE",
                Subscription.endDate >= now,
            )
        ) or 0
    )

    session.commit()

    return {
        "landlords": total_landlords,
        "frozen": max(0, total_landlords - unfrozen_landlords),
        "unfrozen": unfrozen_landlords,
        "changedRooms": (freeze_res.rowcount or 0) + (unfreeze_res.rowcount or 0),
        "expiredSubscriptions": expired_subs,
    }

def ensure_room_status_enum() -> None:
    """Thêm các nhãn mới vào PostgreSQL enum RoomStatus (idempotent)."""
    labels = [status.value for status in RoomStatus]
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as connection:
        for label in labels:
            if not label.replace("_", "").isalnum():
                continue
            connection.exec_driver_sql(
                f'ALTER TYPE "RoomStatus" ADD VALUE IF NOT EXISTS \'{label}\''
            )