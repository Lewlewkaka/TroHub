from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.notification import NotificationCreate, NotificationResponse
from src.models.Notification import Notification
from src.models.Contract import Contract
from src.schema.contract import ContractCreate, ContractResponse
from src.models.User import User
from src.schema.user import Create_User, Response_User
from src.models.Contract_tenant import ContractTenant
from src.schema.contract_tenant import ContractTenantCreate, ContractTenantResponse
from src.models.Room import Room
from src.services.Notification_service import add_notification
from uuid import UUID
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session, aliased

def create_new_request(
    session: Session,
    tenant_id: UUID,
    landlord_id: UUID,
    room_id: UUID,
) -> NotificationResponse:
    """Tenant bấm 'đặt phòng' → tạo thông báo cho landlord."""

    # --- 1. Validate ---
    tenant = session.get(User, tenant_id)
    if tenant is None:
        raise ValueError(f"Tenant {tenant_id} không tồn tại")

    landlord = session.get(User, landlord_id)
    if landlord is None:
        raise ValueError(f"Landlord {landlord_id} không tồn tại")

    room = session.get(Room, room_id)
    if room is None:
        raise ValueError(f"Room {room_id} không tồn tại")

    if room.landlordId != landlord_id:
        raise ValueError(f"Phòng '{room.name}' không thuộc landlord này")

    # Bắt buộc phòng còn trống mới cho đặt
    room_status = room.status.value if hasattr(room.status, "value") else str(room.status)
    if room_status != "EMPTY":
        raise ValueError(f"Phòng '{room.name}' hiện không còn trống (status={room_status})")

    # --- 2. Build notification ---
    notification_create = NotificationCreate(
        title="Yêu cầu đặt phòng mới",
        content=(
            f"{tenant.name} vừa gửi yêu cầu đặt phòng '{room.name}'. "
            f"Vui lòng kiểm tra và phản hồi."
        ),
        type="ANNOUNCEMENT",
        isRead=False,
        receiverId=landlord_id,
    )

    # --- 3. Gửi (sender = tenant) ---
    return add_notification(
        session=session,
        notification_create=notification_create,
        sender_id=tenant_id,
    )