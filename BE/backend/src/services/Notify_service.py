from uuid import UUID
from typing import Optional
from sqlalchemy import or_, select, func, text, update
from sqlalchemy.orm import Session, aliased

from src.models.Notification import Notification
from src.models.User import User


def _build_base_notif_stmt():
    # Câu SELECT nền: lấy thông báo + thông tin người gửi/người nhận (outer join vì có thể null)
    Sender = aliased(User)
    Receiver = aliased(User)
    stmt = (
        select(
            Notification.id,
            Notification.title,
            Notification.content,
            Notification.type,
            Notification.isRead,
            Notification.createdAt,
            Notification.senderId,
            Notification.receiverId,
            Sender.name.label("senderName"),
            Sender.role.label("senderRole"),
            Receiver.name.label("receiverName"),
            Receiver.role.label("receiverRole"),
        )
        .select_from(Notification)
        .outerjoin(Sender, Sender.id == Notification.senderId)
        .outerjoin(Receiver, Receiver.id == Notification.receiverId)
    )
    return stmt


def _fetch_received(session: Session, receiver_id: UUID, limit: int = 100) -> list[dict]:
    # Hộp thư đến: thông báo gửi cho user này, mới nhất trước
    stmt = (
        _build_base_notif_stmt()
        .where(Notification.receiverId == receiver_id)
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
            "senderId": str(r.senderId) if r.senderId else None,
            "senderName": r.senderName or "Hệ thống",
            "senderRole": r.senderRole,
            "receiverId": str(r.receiverId) if r.receiverId else None,
            "receiverName": r.receiverName or "Người dùng",
            "receiverRole": r.receiverRole,
        }
        for r in rows
    ]


def _fetch_sent_grouped(session: Session, sender_id: UUID, limit: int = 100) -> list[dict]:
    # Hộp thư đã gửi: gom các thông báo cùng tiêu đề + nội dung + thời điểm thành 1 dòng
    # (gửi 1 lần cho nhiều người sẽ hiện 1 dòng "N người nhận (x/N đã đọc)")
    stmt = (
        _build_base_notif_stmt()
        .where(Notification.senderId == sender_id)
        .order_by(Notification.createdAt.desc())
        .limit(1000)
    )
    rows = session.execute(stmt).mappings().all()

    grouped: dict[tuple, list] = {}
    for r in rows:
        time_bucket = r.createdAt.strftime("%Y-%m-%d %H:%M:%S") if r.createdAt else ""
        key = (r.title, r.content, r.type, time_bucket)
        grouped.setdefault(key, []).append(r)

    results = []
    for group in list(grouped.values())[:limit]:
        first = group[0]
        count = len(group)
        read_count = sum(1 for item in group if item.isRead)
        if count == 1:
            target_label = first.receiverName or "Người dùng"
        else:
            target_label = f"{count} người nhận ({read_count}/{count} đã đọc)"

        results.append(
            {
                "id": str(first.id),
                "title": first.title,
                "content": first.content,
                "type": first.type,
                "isRead": True,
                "createdAt": first.createdAt.isoformat() if first.createdAt else None,
                "senderId": str(first.senderId) if first.senderId else None,
                "senderName": f"Gửi tới: {target_label}",
                "senderRole": first.senderRole,
                "receiverId": str(first.receiverId) if count == 1 and first.receiverId else None,
                "receiverName": target_label,
                "receiverRole": first.receiverRole if count == 1 else None,
                "recipientCount": count,
                "readCount": read_count,
            }
        )
    return results


# Endpoint: GET /notifications — Notify_router.list_notifications
# Việc làm: Lấy thông báo đã nhận/đã gửi (hoặc gộp cả hai) theo filter.
def get_notifications(
    session: Session,
    user_id: Optional[UUID] = None,
    receiver_id: Optional[UUID] = None,
    sender_id: Optional[UUID] = None,
    limit: int = 100,
):
    # Điều phối: sender_id -> đã gửi; receiver_id -> đã nhận; user_id -> gộp cả hai, mới nhất trước
    if sender_id is not None and receiver_id is None:
        return _fetch_sent_grouped(session, sender_id, limit=limit)

    if receiver_id is not None and sender_id is None:
        return _fetch_received(session, receiver_id, limit=limit)

    if user_id is not None:
        received = _fetch_received(session, user_id, limit=limit)
        sent = _fetch_sent_grouped(session, user_id, limit=limit)
        combined = received + sent
        combined.sort(key=lambda x: x["createdAt"] or "", reverse=True)
        return combined[:limit]

    raise ValueError("Thiếu thông tin người dùng")


# Endpoint: GET /notifications/unread-count — Notify_router.unread_count
# Việc làm: Đếm số thông báo chưa đọc của user.
def get_unread_count(session: Session, user_id: UUID) -> int:
    # Đếm số thông báo chưa đọc của user
    count = session.scalar(
        select(func.count())
        .select_from(Notification)
        .where(
            Notification.receiverId == user_id,
            Notification.isRead == False,
        )
    )
    return count or 0


# Endpoint: PATCH /notifications/{notif_id}/read — Notify_router.mark_read
# Việc làm: Đánh dấu 1 thông báo đã đọc (chỉ người nhận).
def mark_read(session: Session, notif_id: UUID, user_id: UUID) -> dict:
    # Đánh dấu 1 thông báo đã đọc; chỉ người nhận mới được đánh dấu
    notif = session.get(Notification, notif_id)
    if not notif:
        raise ValueError("Không tìm thấy thông báo")
    if notif.receiverId != user_id:
        raise PermissionError("Không phải thông báo của bạn")

    notif.isRead = True
    session.commit()
    return {"success": True}


# Endpoint: PATCH /notifications/read-all — Notify_router.mark_all_read
# Việc làm: Đánh dấu tất cả thông báo chưa đọc của user là đã đọc.
def mark_all_read(session: Session, user_id: UUID) -> dict:
    # Đánh dấu tất cả thông báo chưa đọc của user là đã đọc
    result = session.execute(
        update(Notification)
        .where(Notification.receiverId == user_id, Notification.isRead == False)
        .values(isRead=True)
    )
    session.commit()
    return {"success": True, "updatedCount": result.rowcount}


# Endpoint: GET /notifications/recipients — Notify_router.get_recipients
# Việc làm: Danh sách người nhận hợp lệ theo vai trò người gửi (admin→landlord, landlord→tenant thuộc nhà).
def get_recipients(session: Session, sender: User) -> dict:
    # Danh sách NGƯỜI NHẬN HỢP LỆ theo role người gửi:
    #   Admin    -> landlord đang ACTIVE
    #   Landlord -> tenant ACTIVE, có hợp đồng active, thuộc nhà của landlord này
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


# Endpoint: POST /notifications — Notify_router.send_notification
# Việc làm: Gửi thông báo cho danh sách người nhận; kiểm tra toàn bộ trước khi ghi (all-or-nothing).
def send_notifications(session: Session, sender: User, receiver_ids: list[UUID], title: str, content: str, type: str = "ANNOUNCEMENT",) -> dict:
    # Gửi thông báo theo luật 2 tầng: Admin -> Landlord, Landlord -> Tenant thuộc nhà mình.
    # Kiểm tra TOÀN BỘ người nhận trước khi ghi: sai 1 người là hủy cả lô (all-or-nothing).

    # Bước 1: khử trùng ID và kiểm tra danh sách không rỗng
    unique_ids = list(dict.fromkeys(receiver_ids)) # lam cho no ko trung id
    if not unique_ids:
        raise ValueError("Danh sách người nhận trống")

    # Bước 2: lấy receiver từ DB, đảm bảo mọi ID đều tồn tại
    receivers = session.scalars(
        select(User).where(User.id.in_(unique_ids))
    ).all()

    if len(receivers) != len(unique_ids):
        raise ValueError("Có người nhận không tồn tại")

    # Bước 3: kiểm tra role người gửi + dựng danh sách trắng (whitelist) người được gửi
    allowed_ids = None
    if sender.role == "SUPER_ADMIN":
        allowed_ids = None
    elif sender.role == "LANDLORD":
        allowed_ids = {
            recipient["id"] for recipient in get_recipients(session, sender)["recipients"]
        }
    else:
        raise PermissionError("Bạn không có quyền gửi thông báo")

    # Bước 4: đối chiếu từng người nhận client gửi lên với whitelist ở Bước 3
    # (receiver_ids do client gửi nên phải chặn kiểu đoán UUID người ngoài nhà)
    for r in receivers:
        if sender.role == "SUPER_ADMIN":
            if r.role != "LANDLORD":
                raise PermissionError(f"Admin chỉ gửi landlord (không gửi {r.role})")
        elif sender.role == "LANDLORD":
            if r.role != "TENANT":
                raise PermissionError("Landlord chỉ gửi tenant")
            if str(r.id) not in allowed_ids:
                raise PermissionError("Chỉ được gửi cho tenant thuộc nhà của bạn")

    # Bước 5: mọi thứ hợp lệ -> ghi tất cả rồi commit 1 lần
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


# ================= TÓM TẮT CÁC HÀM TRONG FILE =================
# _build_base_notif_stmt()  : Tạo câu SELECT nền cho Notification, join thêm tên/role người gửi & người nhận.
# _fetch_received()         : Lấy danh sách thông báo user ĐÃ NHẬN (mới nhất trước, giới hạn limit).
# _fetch_sent_grouped()     : Lấy thông báo user ĐÃ GỬI, gom các bản ghi cùng tiêu đề/nội dung/thời điểm
#                             thành 1 dòng (hiện "N người nhận (x/N đã đọc)").
# get_notifications()       : API đọc thông báo: sender_id -> đã gửi; receiver_id -> đã nhận;
#                             user_id -> gộp cả hai, sắp xếp mới nhất trước.
# get_unread_count()        : Đếm số thông báo chưa đọc của user (badge chuông).
# mark_read()               : Đánh dấu 1 thông báo là đã đọc; chặn nếu không phải người nhận.
# mark_all_read()           : Đánh dấu TẤT CẢ thông báo chưa đọc của user là đã đọc.
# get_recipients()          : Trả danh sách người nhận hợp lệ theo role người gửi
#                             (Admin -> landlord ACTIVE; Landlord -> tenant ACTIVE thuộc nhà mình)
#                             kèm thông tin nhà/phòng để hiển thị UI chọn người nhận.
# send_notifications()      : Gửi thông báo cho danh sách receiver_ids theo luật 2 tầng:
#                             kiểm tra role người gửi, kiểm tra từng người nhận có trong whitelist,
#                             hợp lệ hết mới ghi tất cả vào DB rồi commit (all-or-nothing).
# ================================================================