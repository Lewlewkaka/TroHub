from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import select

from src.config.database import get_session
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Enum import ReplyAuthorRole, TicketStatus
from src.models.Notification import Notification
from src.models.Room import Room
from src.models.Ticket import Ticket
from src.models.TicketReply import TicketReply
from src.models.User import User
from src.router.auth_router import get_current_user, require_role
from src.schema.ticket import TicketCreate, TicketResponse, TicketUpdate
from src.schema.ticket_image import TicketImageCreate, TicketImageResponse
from src.schema.ticket_reply import TicketReplyCreate, TicketReplyResponse
from src.services import TicketImage_service, TicketReply_service, Ticket_service

router = APIRouter(prefix="/api/ticket", tags=["Tickets"])


def _reply_role_of(user: User) -> ReplyAuthorRole:
    if user.role == "SUPER_ADMIN":
        return ReplyAuthorRole.ADMIN
    if user.role == "LANDLORD":
        return ReplyAuthorRole.LANDLORD
    return ReplyAuthorRole.TENANT


def _get_ticket_or_404(session: Session, ticket_id: UUID) -> Ticket:
    ticket = session.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Không tìm thấy ticket")
    return ticket


def _ensure_can_access(session: Session, ticket: Ticket, user: User) -> None:
    if not Ticket_service.user_can_access_ticket(session, ticket, user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bạn không có quyền truy cập ticket này",
        )


@router.get("/all")
def get_all_ticket(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    try:
        return Ticket_service.get_admin_tickets_view(session)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi tải danh sách ticket: {str(e)}",
        )

@router.get("/landlord/me", response_model=List[dict])
def get_my_landlord_tickets(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Ticket_service.get_landlord_tickets_view(current_user.id, session)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi tải danh sách ticket: {str(e)}",
        )


@router.get("/landlord/{landlord_id}", response_model=List[dict])
def get_landlord_tickets(
    landlord_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN", "LANDLORD")),
):
    if current_user.role == "LANDLORD":
        landlord_id = current_user.id
    try:
        return Ticket_service.get_landlord_tickets_view(landlord_id, session)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi tải danh sách ticket: {str(e)}",
        )


@router.get("", response_model=List[TicketResponse])
def get_tickets(
    room_id: Optional[UUID] = Query(None),
    ticket_status: Optional[TicketStatus] = Query(None, alias="status"),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == "SUPER_ADMIN":
        return Ticket_service.get_tickets(
            session, room_id=room_id, status=ticket_status
        )
    if current_user.role == "LANDLORD":
        return Ticket_service.get_tickets(
            session,
            room_id=room_id,
            status=ticket_status,
            landlord_id=current_user.id,
        )
    return Ticket_service.get_tickets(
        session,
        room_id=room_id,
        status=ticket_status,
        created_by=current_user.id,
    )


@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)
    _ensure_can_access(session, ticket, current_user)
    return TicketResponse.model_validate(ticket)


@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_ticket(
    payload: TicketCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    data = payload.model_dump()

    if current_user.role == "TENANT":

        if payload.roomId:
            room = session.get(Room, payload.roomId)
            if not room:
                raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
            is_renting = session.scalar(
                select(Contract.id)
                .join(ContractTenant, ContractTenant.contractId == Contract.id)
                .where(
                    Contract.roomId == room.id,
                    Contract.isActive.is_(True),
                    ContractTenant.tenantId == current_user.id,
                    ContractTenant.isActive.is_(True),
                )
                .limit(1)
            )
            if is_renting is None:
                raise HTTPException(
                    status_code=403,
                    detail="Bạn không phải người đang thuê phòng này",
                )
            data["assignedTo"] = room.landlordId
        else:
            data["assignedTo"] = None

    elif current_user.role == "LANDLORD":

        admin = session.scalars(select(User).where(User.role == "SUPER_ADMIN")).first()
        data["assignedTo"] = admin.id if admin else None

    elif current_user.role == "SUPER_ADMIN":
        pass

    return Ticket_service.add_ticket( session, TicketCreate(**data), created_by=current_user.id)


@router.put("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: UUID,
    payload: TicketUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)
    _ensure_can_access(session, ticket, current_user)

    is_admin = current_user.role == "SUPER_ADMIN"
    is_creator = ticket.createdBy == current_user.id
    is_landlord = (
        Ticket_service.get_landlord_id_of_ticket(session, ticket) == current_user.id
    )

    data = payload.model_dump(exclude_unset=True)
    if not data:
        raise HTTPException(status_code=400, detail="Không có dữ liệu để cập nhật")

    if is_admin:
        allowed = set(data)
    else:
        allowed = set()
        if is_creator:
            allowed.update({"title", "description"})
        if is_landlord:
            allowed.update({"description", "status", "assignedTo"})
        if not (is_creator or is_landlord):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Bạn không có quyền cập nhật ticket này",
            )

    filtered = {key: value for key, value in data.items() if key in allowed}
    if not filtered:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bạn không có quyền sửa các trường này",
        )

    previous_status = ticket.status
    updated = Ticket_service.update_ticket(
        session, ticket_id, TicketUpdate(**filtered)
    )

    if (
        updated
        and "status" in filtered
        and updated.status != previous_status
        and ticket.createdBy != current_user.id
    ):
        status_labels = {
            "OPEN": "Chờ tiếp nhận",
            "IN_PROGRESS": "Đang xử lý",
            "RESOLVED": "Đã giải quyết",
            "CLOSED": "Đã đóng",
        }
        try:
            session.add(
                Notification(
                    title=f"Cập nhật yêu cầu: {ticket.title}",
                    content=(
                        f"Yêu cầu của bạn đã chuyển sang trạng thái: "
                        f"{status_labels.get(updated.status.value, updated.status.value)}."
                    ),
                    type="TICKET",
                    senderId=current_user.id,
                    receiverId=ticket.createdBy,
                    isRead=False,
                )
            )
            session.commit()
        except Exception:
            session.rollback()

    return updated


@router.delete("/{ticket_id}")
def delete_ticket(
    ticket_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)

    if current_user.role != "SUPER_ADMIN" and ticket.createdBy != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chỉ người tạo ticket hoặc SUPER_ADMIN mới được xóa",
        )

    deleted = Ticket_service.delete_ticket(session, ticket_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy ticket")
    return {"success": True, "message": "Xóa ticket thành công"}


@router.get("/{ticket_id}/replies", response_model=List[TicketReplyResponse])
def get_replies(
    ticket_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)
    _ensure_can_access(session, ticket, current_user)
    return TicketReply_service.get_replies_by_ticket(session, ticket_id)


@router.post("/{ticket_id}/replies",response_model=TicketReplyResponse,status_code=status.HTTP_201_CREATED,)
def create_reply(
    ticket_id: UUID,
    payload: TicketReplyCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)
    _ensure_can_access(session, ticket, current_user)


    payload = payload.model_copy(update={"ticketId": ticket_id})

    try:
        return TicketReply_service.create_reply(
            session,
            payload,
            author=current_user,
            author_role=_reply_role_of(current_user),
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{ticket_id}/images", response_model=List[TicketImageResponse])
def get_ticket_images(
    ticket_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)
    _ensure_can_access(session, ticket, current_user)
    return TicketImage_service.get_ticket_images(session, ticket_id)


@router.post(
    "/{ticket_id}/images",
    response_model=List[TicketImageResponse],
    status_code=status.HTTP_201_CREATED,
)
def add_ticket_images(
    ticket_id: UUID,
    payload: TicketImageCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    ticket = _get_ticket_or_404(session, ticket_id)
    _ensure_can_access(session, ticket, current_user)

    if payload.replyId:
        reply = session.get(TicketReply, payload.replyId)
        if not reply or reply.ticketId != ticket_id:
            raise HTTPException(
                status_code=400, detail="Phản hồi không thuộc ticket này"
            )
        if current_user.role != "SUPER_ADMIN" and reply.authorId != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Bạn chỉ được thêm ảnh vào phản hồi của mình",
            )

    return TicketImage_service.add_ticket_images(
        session, ticket_id, payload, current_user.id
    )


@router.delete("/images/{image_id}")
def delete_ticket_image(
    image_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    image = TicketImage_service.get_ticket_image(session, image_id)
    if not image:
        raise HTTPException(status_code=404, detail="Không tìm thấy ảnh")

    ticket = _get_ticket_or_404(session, image.ticketId)
    _ensure_can_access(session, ticket, current_user)

    can_delete = (
        current_user.role == "SUPER_ADMIN"
        or image.uploadedBy == current_user.id
        or ticket.createdBy == current_user.id
    )
    if not can_delete:
        raise HTTPException(
            status_code=403, detail="Bạn không có quyền xoá ảnh này"
        )

    TicketImage_service.delete_ticket_image(session, image)
    return {"success": True, "message": "Xoá ảnh thành công"}


@router.delete("/replies/{reply_id}")
def delete_reply(
    reply_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        deleted = TicketReply_service.delete_reply(session, reply_id, current_user)
    except PermissionError as e:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(e))

    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy phản hồi")
    return {"success": True, "message": "Xóa phản hồi thành công"}
