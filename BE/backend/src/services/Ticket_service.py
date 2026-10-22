from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.ticket import TicketCreate, TicketResponse
from src.models.Ticket import Ticket
from src.models.Enum import TicketStatus
from uuid import UUID


# Lấy thông tin 1 sự cố/yêu cầu sửa chữa theo id
def get_ticket(session: Session, ticket_id: UUID) -> Optional[TicketResponse]:
    stmt = session.query(Ticket).where(Ticket.id == ticket_id)
    ticket = session.scalars(stmt).one_or_none()
    if ticket is None:
        return None
    return TicketResponse.model_validate(ticket)


# Lấy danh sách sự cố (có thể lọc theo roomId, người tạo, hoặc trạng thái)
def get_tickets(
    session: Session,
    room_id: Optional[UUID] = None,
    created_by: Optional[UUID] = None,
    status: Optional[TicketStatus] = None,
) -> List[TicketResponse]:
    stmt = session.query(Ticket)
    if room_id is not None:
        stmt = stmt.where(Ticket.roomId == room_id)
    if created_by is not None:
        stmt = stmt.where(Ticket.createdBy == created_by)
    if status is not None:
        stmt = stmt.where(Ticket.status == status)
    tickets = session.scalars(stmt).all()
    return [TicketResponse.model_validate(t) for t in tickets]


# Tạo sự cố mới (gắn createdBy là người gửi yêu cầu)
def add_ticket(session: Session, ticket_create: TicketCreate, created_by: UUID) -> TicketResponse:
    ticket = Ticket(**ticket_create.model_dump(), createdBy=created_by)
    session.add(ticket)
    session.commit()
    session.refresh(ticket)
    return TicketResponse.model_validate(ticket)


# Xóa sự cố theo id
def delete_ticket(session: Session, ticket_id: UUID) -> Optional[TicketResponse]:
    stmt = session.query(Ticket).where(Ticket.id == ticket_id)
    ticket_deleted = session.scalars(stmt).one_or_none()
    if ticket_deleted is None:
        return None
    session.delete(ticket_deleted)
    session.commit()
    return TicketResponse.model_validate(ticket_deleted)


# Cập nhật thông tin sự cố theo id
def update_ticket(
    session: Session,
    ticket_id: UUID,
    new_ticket: TicketCreate,
) -> Optional[TicketResponse]:
    stmt = session.query(Ticket).where(Ticket.id == ticket_id)
    ticket_updated = session.scalars(stmt).one_or_none()
    if ticket_updated is None:
        return None
    for key, value in new_ticket.model_dump().items():
        setattr(ticket_updated, key, value)
    session.commit()
    session.refresh(ticket_updated)
    return TicketResponse.model_validate(ticket_updated)
