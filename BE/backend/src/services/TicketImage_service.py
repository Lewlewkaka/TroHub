from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.TicketImage import TicketImage
from src.schema.ticket_image import TicketImageCreate, TicketImageResponse


# Endpoint: GET /api/ticket/{ticket_id}/images — Ticket_router.get_ticket_images
# Việc làm: Danh sách ảnh của ticket.
def get_ticket_images(session: Session, ticket_id: UUID) -> List[TicketImageResponse]:
    rows = session.scalars(
        select(TicketImage)
        .where(TicketImage.ticketId == ticket_id)
        .order_by(TicketImage.createdAt.asc())
    ).all()
    return [TicketImageResponse.model_validate(row) for row in rows]


# Endpoint: POST /api/ticket/{ticket_id}/images — Ticket_router.add_ticket_images
# Việc làm: Thêm ảnh vào ticket (kèm replyId nếu là ảnh phản hồi).
def add_ticket_images(
    session: Session,
    ticket_id: UUID,
    data: TicketImageCreate,
    uploaded_by: UUID,
) -> List[TicketImageResponse]:
    images = [
        TicketImage(
            ticketId=ticket_id,
            replyId=data.replyId,
            url=url,
            uploadedBy=uploaded_by,
        )
        for url in data.imageUrls
    ]
    session.add_all(images)
    session.commit()
    for image in images:
        session.refresh(image)
    return [TicketImageResponse.model_validate(image) for image in images]


# Endpoint: (được gọi trong) DELETE /api/ticket/images/{image_id} — Ticket_router.delete_ticket_image
# Việc làm: Lấy bản ghi TicketImage theo id trước khi xoá.
def get_ticket_image(session: Session, image_id: UUID) -> Optional[TicketImage]:
    return session.get(TicketImage, image_id)


# Endpoint: DELETE /api/ticket/images/{image_id} — Ticket_router.delete_ticket_image
# Việc làm: Xoá ảnh ticket.
def delete_ticket_image(session: Session, image: TicketImage) -> None:
    session.delete(image)
    session.commit()
