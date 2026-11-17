from uuid import UUID
from typing import Optional
from sqlalchemy import select, func, text, update
from sqlalchemy.orm import Session, aliased

from src.models.Notification import Notification
from src.models.User import User


def get_notifications(
    session: Session,
    user_id: UUID,
    limit: int = 100,
):
    Sender = aliased(User)

    stmt = (
        select(
            Notification.id,
            Notification.title,
            Notification.content,
            Notification.type,
            Notification.isRead,
            Notification.createdAt,
            Sender.name.label("senderName"),
            Sender.role.label("senderRole"),
        )
        .select_from(Notification)
        .outerjoin(Sender, Sender.id == Notification.senderId)
        .where(Notification.receiverId == user_id)
        .order_by(Notification.createdAt.desc())
        .limit(limit)
    )

    rows = session.execute(stmt).mappings().all()

    return [
        {
            "id": str(r.id),
            "title": r.title,
            "content": r.content,
            "type": r.type,
            "isRead": r.isRead,
            "createdAt": r.createdAt.isoformat() if r.createdAt else None,
            "senderName": r.senderName or "Hệ thống",
            "senderRole": r.senderRole,
        }
        for r in rows
    ]


def get_unread_count(session: Session, user_id: UUID) -> int:
    count = session.scalar(
        select(func.count())
        .select_from(Notification)
        .where(
            Notification.receiverId == user_id,
            Notification.isRead == False,
        )
    )
    return count or 0


def mark_read(session: Session, notif_id: UUID, user_id: UUID) -> dict:
    notif = session.get(Notification, notif_id)
    if not notif:
        raise ValueError("Không tìm thấy thông báo")
    if notif.receiverId != user_id:
        raise PermissionError("Không phải thông báo của bạn")

    notif.isRead = True
    session.commit()
    return {"success": True}

def mark_all_read(session: Session, user_id: UUID) -> dict:
    result = session.execute(
        update(Notification)
        .where(Notification.receiverId == user_id, Notification.isRead == False)
        .values(isRead=True)
    )
    session.commit()
    return {"success": True, "updatedCount": result.rowcount}


def get_recipients(session: Session, sender: User) -> dict:
    if sender.role == "SUPER_ADMIN":
        landlords = session.scalars(
            select(User)
            .where(User.role == "LANDLORD", User.status == "ACTIVE")
            .order_by(User.name)
        ).all()

        return {
            "canBroadcast": True,
            "broadcastLabel": "Gửi tất cả landlord",
            "recipients": [
                {"id": str(u.id), "name": u.name, "email": u.email, "type": "LANDLORD"}
                for u in landlords
            ],
        }

    if sender.role == "LANDLORD":
        sql = text("""
            SELECT DISTINCT
                u.id, u.name, u.email,
                r.name AS room_name,
                h.name AS house_name,
                h.id AS house_id
            FROM "User" u
            JOIN "ContractTenant" ct ON ct."tenantId" = u.id
            JOIN "Contract" c ON c.id = ct."contractId"
            JOIN "Room" r ON r.id = c."roomId"
            JOIN "House" h ON h.id = r."houseId"
            WHERE h."landlord_id" = :lid
              AND c."isActive" = true
              AND u.role = 'TENANT'
              AND u.status = 'ACTIVE'
            ORDER BY h.name, r.name
        """)
        rows = session.execute(sql, {"lid": str(sender.id)}).mappings().all()

        houses_map = {}
        for r in rows:
            if r.house_id not in houses_map:
                houses_map[r.house_id] = {
                    "id": str(r.house_id),
                    "name": r.house_name,
                    "tenantCount": 0,
                }
            houses_map[r.house_id]["tenantCount"] += 1

        return {
            "canBroadcast": True,
            "broadcastLabel": "Gửi tất cả tenant",
            "recipients": [
                {
                    "id": str(r.id),
                    "name": r.name,
                    "email": r.email,
                    "type": "TENANT",
                    "roomName": r.room_name,
                    "houseName": r.house_name,
                }
                for r in rows
            ],
            "houses": list(houses_map.values()),
        }

    raise PermissionError("Chỉ Admin và Landlord mới gửi thông báo")


def send_notifications(session: Session, sender: User, receiver_ids: list[UUID], title: str, content: str, type: str = "ANNOUNCEMENT",) -> dict:
    unique_ids = list(dict.fromkeys(receiver_ids))
    if not unique_ids:
        raise ValueError("Danh sách người nhận trống")

    receivers = session.scalars(
        select(User).where(User.id.in_(unique_ids))
    ).all()

    if len(receivers) != len(unique_ids):
        raise ValueError("Có người nhận không tồn tại")

    allowed_ids = None
    if sender.role == "SUPER_ADMIN":
        allowed_ids = None
    elif sender.role == "LANDLORD":
        allowed_ids = {
            recipient["id"] for recipient in get_recipients(session, sender)["recipients"]
        }
    else:
        raise PermissionError("Bạn không có quyền gửi thông báo")

    for r in receivers:
        if sender.role == "SUPER_ADMIN":
            if r.role != "LANDLORD":
                raise PermissionError(f"Admin chỉ gửi landlord (không gửi {r.role})")
        elif sender.role == "LANDLORD":
            if r.role != "TENANT":
                raise PermissionError("Landlord chỉ gửi tenant")
            if str(r.id) not in allowed_ids:
                raise PermissionError("Chỉ được gửi cho tenant thuộc nhà của bạn")

    for rid in unique_ids:
        session.add(Notification(
            title=title.strip(),
            content=content.strip(),
            type=type,
            senderId=sender.id,
            receiverId=rid,
            isRead=False,
        ))
    session.commit()

    return {
        "success": True,
        "message": f"Đã gửi cho {len(unique_ids)} người",
        "count": len(unique_ids),
    }