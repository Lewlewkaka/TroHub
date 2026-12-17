from typing import List
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.schema.ticket_reply import TicketReplyCreate, TicketReplyResponse
from src.models.Ticket import Ticket
from src.models.TicketReply import TicketReply
from src.models.User import User
from src.models.Image import Image
from src.models.Notification import Notification
from src.models.Enum import ReplyAuthorRole


# Endpoint: POST /api/ticket/{ticket_id}/replies — Ticket_router.create_reply
# Việc làm: Tạo phản hồi cho ticket (lưu DB) và kiểm tra quyền/vai trò.
def create_reply(
    session: Session,
    reply_in: TicketReplyCreate,
    author: User,
    author_role: ReplyAuthorRole,
) -> TicketReplyResponse:
    if not reply_in.ticketId:
        raise ValueError("Thiếu ticketId")

    ticket = session.get(Ticket, reply_in.ticketId)
    if not ticket:
        raise ValueError("Ticket không tồn tại")

    reply = TicketReply(
        ticketId=ticket.id,
        authorId=author.id,
        authorRole=author_role,
        content=reply_in.content.strip(),
    )
    session.add(reply)
    session.commit()
    session.refresh(reply)


    avatar = session.scalar(
        select(Image.url)
        .where(Image.userId == author.id)
        .order_by(Image.createdAt.desc())
        .limit(1)
    )

    if ticket.createdBy != author.id:
        snippet = reply.content
        if len(snippet) > 180:
            snippet = snippet[:177] + "..."
        try:
            session.add(
                Notification(
                    title=f"Phản hồi mới cho yêu cầu: {ticket.title}",
                    content=f"{author.name or 'Người dùng'}: {snippet}",
                    type="TICKET",
                    senderId=author.id,
                    receiverId=ticket.createdBy,
                    isRead=False,
                )
            )
            session.commit()
        except Exception:
            session.rollback()

    return TicketReplyResponse(
        id=reply.id,
        ticketId=reply.ticketId,
        authorId=reply.authorId,
        authorRole=reply.authorRole,
        content=reply.content,
        createdAt=reply.createdAt,
        authorName=author.name or "Người dùng",
        authorEmail=author.email,
        authorAvatar=avatar,
    )


# Endpoint: GET /api/ticket/{ticket_id}/replies — Ticket_router.get_replies
# Việc làm: Danh sách phản hồi của ticket kèm tên/email người trả lời.
def get_replies_by_ticket(session: Session, ticket_id: UUID) -> List[TicketReplyResponse]:
    stmt = (
        select(TicketReply, User.name, User.email)
        .select_from(TicketReply)
        .join(User, User.id == TicketReply.authorId)
        .where(TicketReply.ticketId == ticket_id)
        .order_by(TicketReply.createdAt.asc())
    )

    rows = session.execute(stmt).all()
    if not rows:
        return []


    author_ids = {reply.authorId for reply, _, _ in rows}
    avatar_rows = session.execute(
        select(Image.userId, Image.url)
        .where(Image.userId.in_(author_ids))
        .order_by(Image.userId, Image.createdAt.desc())
    ).all()

    avatars: dict[UUID, str] = {}
    for user_id, url in avatar_rows:
        avatars.setdefault(user_id, url)

    result = []
    for reply, author_name, author_email in rows:
        res_dict = TicketReplyResponse.model_validate(reply).model_dump()
        res_dict["authorName"] = author_name
        res_dict["authorEmail"] = author_email
        res_dict["authorAvatar"] = avatars.get(reply.authorId)
        result.append(TicketReplyResponse(**res_dict))

    return result


# Endpoint: DELETE /api/ticket/replies/{reply_id} — Ticket_router.delete_reply
# Việc làm: Xoá phản hồi (tác giả hoặc SUPER_ADMIN).
def delete_reply(session: Session, reply_id: UUID, user: User) -> bool:
    reply = session.get(TicketReply, reply_id)
    if not reply:
        return False

    if reply.authorId != user.id and user.role != "SUPER_ADMIN":
        raise PermissionError("Bạn không có quyền xóa phản hồi này")

    session.delete(reply)
    session.commit()
    return True
