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

FROZEN_SUFFIX = "_FROZEN"  # Hậu tố đánh dấu phòng tạm đóng do hết gói

# 3 trạng thái bình thường có thể bị đóng băng khi hết gói
_BASE_STATUSES = (RoomStatus.EMPTY, RoomStatus.RENTED, RoomStatus.MAINTENANCE)
# 3 trạng thái đã đóng băng theo gói (KHÔNG gồm FROZEN đóng thủ công)
_FROZEN_PACKAGE_STATUSES = (RoomStatus.EMPTY_FROZEN, RoomStatus.RENTED_FROZEN, RoomStatus.MAINTENANCE_FROZEN)

def _build_freeze_case():
    # Map trạng thái thường -> *_FROZEN; else giữ nguyên (FROZEN thủ công không bị đổi)
    return case(
        (Room.status == RoomStatus.EMPTY, RoomStatus.EMPTY_FROZEN),
        (Room.status == RoomStatus.RENTED, RoomStatus.RENTED_FROZEN),
        (Room.status == RoomStatus.MAINTENANCE, RoomStatus.MAINTENANCE_FROZEN),
        else_=Room.status,
    )

def _build_unfreeze_case():
    # Map ngược *_FROZEN -> trạng thái gốc để gia hạn gói xong phòng trở lại đúng trạng thái cũ
    return case(
        (Room.status == RoomStatus.EMPTY_FROZEN, RoomStatus.EMPTY),
        (Room.status == RoomStatus.RENTED_FROZEN, RoomStatus.RENTED),
        (Room.status == RoomStatus.MAINTENANCE_FROZEN, RoomStatus.MAINTENANCE),
        else_=Room.status,
    )

def get_active_subscription(session: Session, landlord_id: UUID) -> Optional[Subscription]:
    # Lấy gói ACTIVE còn hạn (endDate >= now UTC) có hạn muộn nhất của landlord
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


# Endpoint: (không trực tiếp) — router gọi qua _ensure_active_package (Room/House/Service...) và các service kiểm tra gói
# Việc làm: Kiểm tra landlord còn ít nhất 1 gói ACTIVE chưa hết hạn.
def has_active_subscription(session: Session, landlord_id: UUID) -> bool:
    """True nếu chủ trọ còn ít nhất một gói ACTIVE chưa hết hạn."""
    return get_active_subscription(session, landlord_id) is not None


def is_frozen_status(status) -> bool:
    """True với cả phòng tạm đóng do hết gói (*_FROZEN) và phòng đóng thủ công."""
    value = status.value if hasattr(status, "value") else str(status)
    return value == RoomStatus.FROZEN.value or value.endswith(FROZEN_SUFFIX)


def freeze_landlord_rooms(session: Session, landlord_id: UUID) -> int:
    # Đóng băng hàng loạt phòng của landlord bằng 1 câu UPDATE:
    # chỉ đổi 3 trạng thái gốc -> *_FROZEN; trả về số phòng đã đổi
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
    # Rã đông hàng loạt: chỉ đổi phòng *_FROZEN -> trạng thái gốc; trả về số phòng đã đổi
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

# Endpoint: POST /auth/login — auth_router.login
# Endpoint: POST /subscription/renew — Subscription_router.renew_subscription
# Việc làm: Đồng bộ đóng/mở băng phòng của 1 landlord theo hạn gói (rã đông khi còn gói, đóng băng + EXPIRED khi hết).
def sync_landlord_freeze_state(session: Session, landlord_id: UUID) -> dict:
    # Đồng bộ trạng thái đóng băng cho 1 landlord (gọi khi login / mua gói / cập nhật gói):
    #   - Còn gói ACTIVE còn hạn -> rã đông phòng (trả frozen=False)
    #   - Không còn gói còn hạn  -> chuyển gói ACTIVE quá hạn sang EXPIRED rồi đóng băng phòng
    now = datetime.now(timezone.utc) # 🔥 FIX 1: Dùng UTC
    active = get_active_subscription(session, landlord_id)
    
    if active is not None:
        changed = unfreeze_landlord_rooms(session, landlord_id)
        return {"frozen": False, "changedRooms": changed, "expiredSubscriptions": 0}

    # Đánh dấu các gói ACTIVE đã quá hạn thành EXPIRED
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
    # Đồng bộ TOÀN BỘ landlord (chạy lúc khởi động server) để bù các gói hết hạn lúc server tắt:
    #   Bước 1: Subscription ACTIVE quá hạn -> EXPIRED
    #   Bước 2: đóng băng phòng của landlord active KHÔNG có gói còn hạn
    #   Bước 3: rã đông phòng của landlord active CÓ gói còn hạn
    #   Bước 4: đếm tổng landlord / landlord còn gói để trả báo cáo
    now = datetime.now(timezone.utc) # 🔥 FIX 1: Dùng UTC

    # Tập landlord đang hoạt động
    active_user_landlords_sq = select(User.id).where(
        User.role == "LANDLORD",
        User.status == "ACTIVE",
    )
    # Tập landlord có gói ACTIVE còn hạn
    active_sub_landlords_sq = select(Subscription.landlordId).where(
        Subscription.status == "ACTIVE",
        Subscription.endDate >= now,
    )

    # Bước 1: chuyển gói ACTIVE quá hạn -> EXPIRED
    expired_res = session.execute(
        update(Subscription)
        .where(
            Subscription.status == "ACTIVE",
            Subscription.endDate < now,
        )
        .values(status="EXPIRED")
    )
    expired_subs = expired_res.rowcount or 0

    # Bước 2: đóng băng phòng của landlord active không nằm trong tập có gói còn hạn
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

    # Bước 3: rã đông phòng của landlord active có gói còn hạn
    unfreeze_res = session.execute(
        update(Room)
        .where(
            Room.landlordId.in_(active_user_landlords_sq),
            Room.landlordId.in_(active_sub_landlords_sq),
            Room.status.in_(_FROZEN_PACKAGE_STATUSES),
        )
        .values(status=_build_unfreeze_case())
    )

    # Bước 4: đếm tổng landlord active và số landlord còn gói còn hạn (distinct)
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

    # Lưu tất cả thay đổi (expire gói + freeze + unfreeze) trong 1 lần commit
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
    # Đảm bảo enum PostgreSQL có đủ nhãn (kể cả *_FROZEN) trước khi dùng.
    # - Idempotent nhờ ADD VALUE IF NOT EXISTS
    # - Phải AUTOCOMMIT vì ALTER TYPE ADD VALUE không chạy được trong transaction block
    labels = [status.value for status in RoomStatus]
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as connection:
        for label in labels:
            if not label.replace("_", "").isalnum():
                continue
            connection.exec_driver_sql(
                f'ALTER TYPE "RoomStatus" ADD VALUE IF NOT EXISTS \'{label}\''
            )


# ================= TÓM TẮT CÁC HÀM TRONG FILE =================
# _build_freeze_case()          : Case SQL map EMPTY/RENTED/MAINTENANCE -> *_FROZEN (giữ nguyên FROZEN thủ công).
# _build_unfreeze_case()        : Case SQL map *_FROZEN -> trạng thái gốc tương ứng.
# get_active_subscription()     : Lấy gói Subscription ACTIVE còn hạn (endDate >= now UTC) của landlord.
# has_active_subscription()     : True nếu landlord còn gói ACTIVE chưa hết hạn (router/service dùng để chặn thao tác).
# is_frozen_status()            : True với phòng FROZEN thủ công hoặc phòng *_FROZEN do hết gói.
# freeze_landlord_rooms()       : UPDATE hàng loạt phòng của landlord sang *_FROZEN; trả số phòng đã đổi.
# unfreeze_landlord_rooms()     : UPDATE hàng loạt phòng *_FROZEN về trạng thái gốc; trả số phòng đã đổi.
# sync_landlord_freeze_state()  : Đồng bộ 1 landlord (login/mua gói): còn hạn -> unfreeze, hết hạn -> expire gói + freeze.
# sync_all_landlords()          : Đồng bộ toàn bộ landlord lúc khởi động server; trả báo cáo tổng hợp.
# ensure_room_status_enum()     : Thêm nhãn mới vào PostgreSQL enum RoomStatus (idempotent, AUTOCOMMIT).
#
# LUỒNG: gói hết hạn -> phòng đổi sang *_FROZEN (không xoá dữ liệu);
#        gia hạn gói -> phòng trở lại đúng trạng thái cũ (EMPTY/RENTED/MAINTENANCE).
# ================================================================