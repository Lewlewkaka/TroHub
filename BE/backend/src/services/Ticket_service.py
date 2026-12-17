from typing import List, Optional
from uuid import UUID
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session, aliased

from src.schema.ticket import TicketCreate, TicketResponse, TicketUpdate
from src.models.Ticket import Ticket
from src.models.Enum import TicketStatus
from src.models.User import User
from src.models.TicketReply import TicketReply
from src.models.Room import Room
from src.models.Image import Image
from src.models.TicketImage import TicketImage


def _avatar_map(session: Session, user_ids) -> dict:
    ids = [uid for uid in user_ids if uid]
    if not ids:
        return {}
    rows = session.execute(
        select(Image.userId, Image.url)
        .where(Image.userId.in_(ids))
        .order_by(Image.userId, Image.createdAt.desc())
    ).all()
    avatars = {}
    for uid, url in rows:
        avatars.setdefault(uid, url)
    return avatars


def _image_map(session: Session, ticket_ids) -> dict:
    ids = [tid for tid in ticket_ids if tid]
    if not ids:
        return {}
    rows = session.execute(
        select(TicketImage.ticketId, TicketImage.url)
        .where(TicketImage.ticketId.in_(ids))
        .order_by(TicketImage.createdAt.asc())
    ).all()
    images = {}
    for ticket_id, url in rows:
        images.setdefault(ticket_id, []).append(url)
    return images


# Endpoint: GET /api/ticket — Ticket_router.get_tickets
# Việc làm: Danh sách ticket có lọc theo room_id/created_by/status/landlord_id.
def get_tickets(
    session: Session,
    room_id: Optional[UUID] = None,
    created_by: Optional[UUID] = None,
    status: Optional[TicketStatus] = None,
    landlord_id: Optional[UUID] = None,
) -> List[TicketResponse]:
    stmt = select(Ticket)

    if room_id is not None:
        stmt = stmt.where(Ticket.roomId == room_id)
    if created_by is not None:
        stmt = stmt.where(Ticket.createdBy == created_by)
    if status is not None:
        stmt = stmt.where(Ticket.status == status)
    if landlord_id is not None:

        stmt = stmt.outerjoin(Room, Room.id == Ticket.roomId).where(
            or_(Ticket.createdBy == landlord_id, Room.landlordId == landlord_id)
        )
    stmt = stmt.order_by(Ticket.createdAt.desc())
    tickets = session.scalars(stmt).all()
    return [TicketResponse.model_validate(t) for t in tickets]


# Endpoint: POST /api/ticket — Ticket_router.create_ticket
# Việc làm: Tạo ticket mới (sự cố) cho người dùng.
def add_ticket(
    session: Session, ticket_create: TicketCreate, created_by: UUID
) -> TicketResponse:
    ticket = Ticket(**ticket_create.model_dump(), createdBy=created_by)
    session.add(ticket)
    session.commit()
    session.refresh(ticket)
    return TicketResponse.model_validate(ticket)


# Endpoint: DELETE /api/ticket/{ticket_id} — Ticket_router.delete_ticket
# Việc làm: Xoá ticket.
def delete_ticket(session: Session, ticket_id: UUID) -> Optional[TicketResponse]:
    ticket_deleted = session.get(Ticket, ticket_id)
    if not ticket_deleted:
        return None
    deleted = TicketResponse.model_validate(ticket_deleted)
    session.delete(ticket_deleted)
    session.commit()
    return deleted


# Endpoint: PUT /api/ticket/{ticket_id} — Ticket_router.update_ticket
# Việc làm: Cập nhật ticket (trạng thái, người xử lý, nội dung...).
def update_ticket(
    session: Session,
    ticket_id: UUID,
    new_ticket: TicketUpdate,
) -> Optional[TicketResponse]:
    ticket_updated = session.get(Ticket, ticket_id)
    if not ticket_updated:
        return None
    try:
        for key, value in new_ticket.model_dump(exclude_unset=True).items():
            setattr(ticket_updated, key, value)
        session.commit()
        session.refresh(ticket_updated)
        return TicketResponse.model_validate(ticket_updated)
    except Exception as e:
        session.rollback()
        raise e


# Endpoint: (được gọi trong) PUT /api/ticket/{ticket_id} — Ticket_router.update_ticket
# Việc làm: Tìm landlord của phòng gắn với ticket.
def get_landlord_id_of_ticket(session: Session, ticket: Ticket) -> Optional[UUID]:
    if not ticket.roomId:
        return None
    return session.scalar(select(Room.landlordId).where(Room.id == ticket.roomId))


# Endpoint: (được gọi trong) các endpoint /api/ticket/{ticket_id}... — Ticket_router._ensure_can_access
# Việc làm: Kiểm tra user có quyền xem/xử lý ticket (admin, người tạo, người được gán, landlord sở hữu phòng).
def user_can_access_ticket(session: Session, ticket: Ticket, user: User) -> bool:
    if user.role == "SUPER_ADMIN":
        return True
    if ticket.createdBy == user.id or ticket.assignedTo == user.id:
        return True
    return get_landlord_id_of_ticket(session, ticket) == user.id


# Endpoint: GET /api/ticket/all — Ticket_router.get_all_ticket
# Việc làm: Danh sách ticket cho admin kèm tên người tạo/người xử lý/số phản hồi.
def get_admin_tickets_view(session: Session):
    Assignee = aliased(User)
    reply_count_subq = (
        select(TicketReply.ticketId, func.count(TicketReply.id).label("replyCount"))
        .group_by(TicketReply.ticketId)
        .subquery() # bien thanh 1 bang ao
    )
    stmt = (
        select(
            Ticket,
            User.name.label("senderName"),
            User.role.label("senderRole"),
            User.email.label("senderEmail"),
            Assignee.name.label("assigneeName"),
            Assignee.email.label("assigneeEmail"),
            Assignee.role.label("assigneeRole"),
            func.coalesce(reply_count_subq.c.replyCount, 0).label("replyCount"), # coalesce de khi tra ve NULL thi tu dong doi sang 0
        )
        .select_from(Ticket)
        .join(User, User.id == Ticket.createdBy)
        .outerjoin(Assignee, Assignee.id == Ticket.assignedTo)
        .outerjoin(reply_count_subq, reply_count_subq.c.ticketId == Ticket.id)
        .order_by(Ticket.createdAt.desc())
    )
    results = session.execute(stmt).all()
    avatars = _avatar_map(
        session,
        {t.createdBy for t, *_ in results} | {t.assignedTo for t, *_ in results},
    )
    images = _image_map(session, [t.id for t, *_ in results])
    return [
        {
            "id": str(t.id),
            "title": t.title,
            "description": t.description,
            "status": t.status.value if t.status else None,
            "roomId": str(t.roomId) if t.roomId else None,
            "assignedTo": str(t.assignedTo) if t.assignedTo else None,
            "createdBy": str(t.createdBy) if t.createdBy else None,
            "createdAt": t.createdAt.isoformat() if t.createdAt else None,
            "updatedAt": t.updatedAt.isoformat() if t.updatedAt else None,
            "senderName": sender_name,
            "senderRole": sender_role,
            "senderEmail": sender_email,
            "senderAvatar": avatars.get(t.createdBy),
            "assigneeName": assignee_name,
            "assigneeEmail": assignee_email,
            "assigneeRole": assignee_role,
            "assigneeAvatar": avatars.get(t.assignedTo) if t.assignedTo else None,
            "replyCount": reply_count,
            "images": images.get(t.id, []),
        }
        for t, sender_name, sender_role, sender_email, assignee_name, assignee_email, assignee_role, reply_count in results
    ]


# Endpoint: GET /api/ticket/landlord/me — Ticket_router.get_my_landlord_tickets
# Endpoint: GET /api/ticket/landlord/{landlord_id} — Ticket_router.get_landlord_tickets
# Việc làm: Danh sách ticket thuộc phòng của landlord kèm người tạo/xử lý/số phản hồi.
def get_landlord_tickets_view(landlord_id: UUID, session: Session):
    Assignee = aliased(User)
    reply_count_subq = (
        select(TicketReply.ticketId, func.count(TicketReply.id).label("replyCount"))
        .group_by(TicketReply.ticketId)
        .subquery()
    )
    stmt = (
        select(
            Ticket,
            User.name.label("senderName"),
            User.role.label("senderRole"),
            User.email.label("senderEmail"),
            Assignee.name.label("assigneeName"),
            Assignee.email.label("assigneeEmail"),
            func.coalesce(reply_count_subq.c.replyCount, 0).label("replyCount"),
        )
        .select_from(Ticket)
        .join(User, User.id == Ticket.createdBy)
        .outerjoin(Assignee, Assignee.id == Ticket.assignedTo)
        .outerjoin(reply_count_subq, reply_count_subq.c.ticketId == Ticket.id)
        .outerjoin(Room, Room.id == Ticket.roomId)
        .where(
            or_(
                Room.landlordId == landlord_id,
                Ticket.createdBy == landlord_id,
                Ticket.assignedTo == landlord_id,
            )
        )
        .order_by(Ticket.createdAt.desc())
    )
    results = session.execute(stmt).all()
    avatars = _avatar_map(
        session,
        {t.createdBy for t, *_ in results} | {t.assignedTo for t, *_ in results},
    )
    images = _image_map(session, [t.id for t, *_ in results])
    return [
        {
            "id": str(t.id),
            "title": t.title,
            "description": t.description,
            "status": t.status.value if t.status else None,
            "roomId": str(t.roomId) if t.roomId else None,
            "assignedTo": str(t.assignedTo) if t.assignedTo else None,
            "createdBy": str(t.createdBy) if t.createdBy else None,
            "createdAt": t.createdAt.isoformat() if t.createdAt else None,
            "updatedAt": t.updatedAt.isoformat() if t.updatedAt else None,
            "senderName": sender_name,
            "senderRole": sender_role,
            "senderEmail": sender_email,
            "senderAvatar": avatars.get(t.createdBy),
            "assigneeName": assignee_name,
            "assigneeEmail": assignee_email,
            "assigneeAvatar": avatars.get(t.assignedTo) if t.assignedTo else None,
            "replyCount": reply_count,
            "images": images.get(t.id, []),
        }
        for t, sender_name, sender_role, sender_email, assignee_name, assignee_email, reply_count in results
    ]
