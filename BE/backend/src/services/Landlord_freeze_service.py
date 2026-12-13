"""Đóng băng / mở lại dữ liệu phòng khi gói dịch vụ của chủ trọ hết hạn.

Quy ước:
- Phòng đang EMPTY / RENTED / MAINTENANCE khi hết gói sẽ chuyển thành
  EMPTY_FROZEN / RENTED_FROZEN / MAINTENANCE_FROZEN.
- Khi chủ trọ gia hạn gói thành công, bỏ hậu tố _FROZEN để trở về trạng thái gốc.
- Phòng đã bị đóng thủ công (FROZEN) được giữ nguyên, không tự mở lại.
"""

from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from src.config.database import engine
from src.models.Enum import RoomStatus
from src.models.Room import Room
from src.models.Subcription import Subscription
from src.models.User import User

FROZEN_SUFFIX = "_FROZEN"

_FREEZE_MAP = {
    RoomStatus.EMPTY.value: RoomStatus.EMPTY_FROZEN,
    RoomStatus.RENTED.value: RoomStatus.RENTED_FROZEN,
    RoomStatus.MAINTENANCE.value: RoomStatus.MAINTENANCE_FROZEN,
}
_THAW_MAP = {frozen.value: RoomStatus(base) for base, frozen in _FREEZE_MAP.items()}


def room_status_value(status) -> str:
    """Trả về giá trị chuỗi của RoomStatus (hỗ trợ cả enum và string)."""
    if isinstance(status, RoomStatus):
        return status.value
    return str(status)


def is_frozen_status(status) -> bool:
    value = room_status_value(status)
    return value == RoomStatus.FROZEN.value or value.endswith(FROZEN_SUFFIX)


def get_active_subscription(session: Session, landlord_id: UUID) -> Optional[Subscription]:
    return session.scalar(
        select(Subscription)
        .where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
            Subscription.endDate >= datetime.now(),
        )
        .order_by(Subscription.endDate.desc())
    )


def has_active_subscription(session: Session, landlord_id: UUID) -> bool:
    return get_active_subscription(session, landlord_id) is not None


def freeze_landlord_rooms(session: Session, landlord_id: UUID) -> int:
    """Đánh dấu tạm đóng toàn bộ phòng còn ở trạng thái gốc."""
    rooms = session.scalars(
        select(Room).where(Room.landlordId == landlord_id)
    ).all()
    changed = 0
    for room in rooms:
        current = room_status_value(room.status)
        target = _FREEZE_MAP.get(current)
        if target is not None and room.status != target:
            room.status = target
            changed += 1
    if changed:
        session.commit()
    return changed


def unfreeze_landlord_rooms(session: Session, landlord_id: UUID) -> int:
    """Bỏ hậu tố _FROZEN cho toàn bộ phòng của chủ trọ."""
    rooms = session.scalars(
        select(Room).where(Room.landlordId == landlord_id)
    ).all()
    changed = 0
    for room in rooms:
        current = room_status_value(room.status)
        target = _THAW_MAP.get(current)
        if target is not None and room.status != target:
            room.status = target
            changed += 1
    if changed:
        session.commit()
    return changed


def sync_landlord_freeze_state(session: Session, landlord_id: UUID) -> dict:
    """Đồng bộ trạng thái đóng băng theo gói dịch vụ hiện tại.

    - Có gói ACTIVE còn hạn: mở lại các phòng đang _FROZEN.
    - Không có gói còn hạn: chuyển các gói ACTIVE quá hạn sang EXPIRED và
      đóng băng toàn bộ phòng.
    """
    now = datetime.now()
    active = get_active_subscription(session, landlord_id)
    if active is not None:
        changed = unfreeze_landlord_rooms(session, landlord_id)
        return {"frozen": False, "changedRooms": changed, "expiredSubscriptions": 0}

    expired = session.scalars(
        select(Subscription).where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
            Subscription.endDate < now,
        )
    ).all()
    for subscription in expired:
        subscription.status = "EXPIRED"
    if expired:
        session.commit()

    changed = freeze_landlord_rooms(session, landlord_id)
    return {
        "frozen": True,
        "changedRooms": changed,
        "expiredSubscriptions": len(expired),
    }


def sync_all_landlords(session: Session) -> dict:
    """Quét toàn bộ chủ trọ đang ACTIVE (dùng lúc khởi động server)."""
    landlords = session.scalars(
        select(User).where(User.role == "LANDLORD", User.status == "ACTIVE")
    ).all()
    summary = {
        "landlords": 0,
        "frozen": 0,
        "unfrozen": 0,
        "changedRooms": 0,
        "expiredSubscriptions": 0,
    }
    for landlord in landlords:
        result = sync_landlord_freeze_state(session, landlord.id)
        summary["landlords"] += 1
        summary["changedRooms"] += result["changedRooms"]
        summary["expiredSubscriptions"] += result["expiredSubscriptions"]
        summary["frozen" if result["frozen"] else "unfrozen"] += 1
    return summary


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
