from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID

from src.config.database import get_session
from src.models.User import User
from src.models.Room import Room
from src.models.Contract import Contract
from src.models.Image import Image
from src.models.RoomImage import RoomImage
from src.models.Enum import RoomStatus
from src.router.auth_router import get_current_user, get_optional_current_user, require_role
from src.services import Landlord_freeze_service, Room_service
from src.services.Booking_service import instant_book_room, request_room_viewing
from src.schema.room import RoomCreate, RoomDetailResponse, RoomResponse
from src.schema.booking import BookingRequest

router = APIRouter(prefix="/api/rooms", tags=["Rooms"])


class RoomStatusUpdate(BaseModel):
    status: RoomStatus


def _ensure_active_package(session: Session, current_user: User) -> None:
    if current_user.role == "LANDLORD" and not Landlord_freeze_service.has_active_subscription(
        session, current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="Gói dịch vụ đã hết hạn. Vui lòng gia hạn để tiếp tục sử dụng.",
        )


@router.get("/listings")
def get_room_listings(
    session: Session = Depends(get_session),
):
    return Room_service.get_room_listings(session)


@router.post("/{room_id}/book")
def book_room(
    room_id: str,
    payload: BookingRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    try:
        room_uuid = UUID(room_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    return instant_book_room(session, current_user.id, room_uuid, payload)


@router.post("/{room_id}/viewing-request")
def request_viewing(
    room_id: str,
    payload: BookingRequest,
    session: Session = Depends(get_session),
):
    try:
        room_uuid = UUID(room_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    return request_room_viewing(session, room_uuid, payload)


@router.get("/landlord_get_room")
def landlord_get_rooms(
    houseId: Optional[UUID] = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    rooms = Room_service.get_room_for_landlord(
        session, current_user.id, house_id=houseId
    )
    if rooms is None:
        raise HTTPException(status_code=403, detail="Không có quyền truy cập danh sách phòng")
    return rooms


@router.get("/room_quota")
def get_room_quota(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    return Room_service.get_room_quota(session, current_user.id)


@router.get("/{id}/quick-view")
def get_room_quick_view(
    id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    summary = Room_service.get_room_quick_view(session, id, current_user.id)
    if not summary:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    return summary


@router.post("", response_model=RoomResponse, status_code=status.HTTP_201_CREATED)
def create_room(
    payload: RoomCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    _ensure_active_package(session, current_user)
    try:
        return Room_service.add_room(session, payload, current_user.id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/{id}", response_model=RoomDetailResponse)
def get_room_detail(
    id: str,
    session: Session = Depends(get_session),
    current_user: Optional[User] = Depends(get_optional_current_user),
):
    detail = Room_service.get_room_detail(session, id, current_user)
    if not detail:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    return detail


@router.put("/{id}", response_model=RoomResponse)
def update_room(
    id: str,
    payload: RoomCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    room = session.get(Room, room_uuid)
    if not room:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    if room.landlordId != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền sửa phòng này")

    _ensure_active_package(session, current_user)
    updated = Room_service.update_room(session, room_uuid, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    return updated


@router.delete("/{id}")
def delete_room(
    id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    room = session.get(Room, room_uuid)
    if not room:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    if room.landlordId != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền xoá phòng này")
    _ensure_active_package(session, current_user)
    if room.status != RoomStatus.EMPTY:
        raise HTTPException(status_code=400, detail="Chỉ được xoá phòng đang trống")

    room.status = RoomStatus.FROZEN
    session.commit()
    session.refresh(room)
    return {"message": "Đã đóng phòng (Frozen)", "room": RoomResponse.model_validate(room)}


@router.patch("/{id}/status", response_model=RoomResponse)
def update_room_status(
    id: str,
    payload: RoomStatusUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    room = session.get(Room, room_uuid)
    if not room:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    if room.landlordId != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền sửa phòng này")

    _ensure_active_package(session, current_user)
    if room.status in (
        RoomStatus.FROZEN,
        RoomStatus.EMPTY_FROZEN,
        RoomStatus.RENTED_FROZEN,
        RoomStatus.MAINTENANCE_FROZEN,
    ):
        raise HTTPException(
            status_code=400,
            detail="Phòng đang tạm đóng do gói dịch vụ đã hết hạn. Vui lòng gia hạn trước khi đổi trạng thái.",
        )
    active_contract_id = session.scalar(
        select(Contract.id).where(
            Contract.roomId == room.id,
            Contract.isActive.is_(True),
        )
    )
    if active_contract_id is not None:
        raise HTTPException(
            status_code=400,
            detail="Phòng đang có hợp đồng thuê. Vui lòng thanh lý hợp đồng trước khi đổi trạng thái.",
        )
    if payload.status == RoomStatus.RENTED:
        raise HTTPException(
            status_code=400,
            detail="Trạng thái Đã cho thuê được cập nhật tự động khi lập hợp đồng",
        )
    if payload.status not in (RoomStatus.EMPTY, RoomStatus.MAINTENANCE):
        raise HTTPException(
            status_code=400,
            detail="Chỉ được đặt trạng thái Còn trống hoặc Bảo trì",
        )
    room.status = payload.status
    session.commit()
    session.refresh(room)
    return RoomResponse.model_validate(room)


class RoomListingUpdate(BaseModel):
    isListing: bool


@router.patch("/{id}/listing", response_model=RoomResponse)
def update_room_listing(
    id: str,
    payload: RoomListingUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    room = session.get(Room, room_uuid)
    if not room:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    if room.landlordId != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền sửa phòng này")
    _ensure_active_package(session, current_user)
    if room.status != RoomStatus.EMPTY:
        raise HTTPException(status_code=400, detail="Chỉ được đăng tin khi phòng đang trống")

    room.isListing = payload.isListing
    session.commit()
    session.refresh(room)
    return RoomResponse.model_validate(room)


class RoomImageUpdate(BaseModel):
    imageUrl: str


class RoomImagesUpdate(BaseModel):
    imageUrls: List[str]


MAX_ROOM_IMAGES = 3


@router.put("/{room_id}/images")
def update_room_images(
    room_id: str,
    payload: RoomImagesUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    """Thay thế toàn bộ ảnh của phòng bằng danh sách URL (tối đa 3 ảnh).
    Ảnh đầu tiên trong danh sách trở thành ảnh chính."""
    from datetime import datetime, timedelta

    try:
        room_uuid = UUID(room_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    room = session.get(Room, room_uuid)
    if not room:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")

    if current_user.role != "LANDLORD" or room.landlordId != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền đổi ảnh phòng này!")
    _ensure_active_package(session, current_user)

    urls = [url.strip() for url in payload.imageUrls if url and url.strip()]
    if len(urls) > MAX_ROOM_IMAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Chỉ được tải lên tối đa {MAX_ROOM_IMAGES} ảnh cho mỗi phòng",
        )

    existing = session.scalars(
        select(RoomImage).where(RoomImage.roomId == room_uuid)
    ).all()
    for image in existing:
        session.delete(image)
    session.flush()

    base_time = datetime.utcnow()
    for index, url in enumerate(urls):
        session.add(
            RoomImage(
                url=url,
                isMain=index == 0,
                roomId=room_uuid,
                createdAt=base_time + timedelta(seconds=index),
            )
        )
    session.commit()

    images = session.scalars(
        select(RoomImage)
        .where(RoomImage.roomId == room_uuid)
        .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)
    ).all()

    return {
        "message": "Cập nhật ảnh phòng thành công",
        "images": [
            {"id": str(image.id), "url": image.url, "isMain": image.isMain}
            for image in images
        ],
    }


@router.put("/{room_id}/image")
def update_room_image(
    room_id: str,
    payload: RoomImageUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(room_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID phòng không hợp lệ")

    room = session.get(Room, room_uuid)
    if not room:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")

    if current_user.role != "LANDLORD" or room.landlordId != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền đổi ảnh phòng này!")
    _ensure_active_package(session, current_user)

    existing = session.scalars(
        select(RoomImage).where(
            RoomImage.roomId == room_uuid,
            RoomImage.isMain == True,
        )
    ).first()

    if existing:
        existing.url = payload.imageUrl
        session.add(existing)
    else:
        room_image = RoomImage(
            url=payload.imageUrl,
            isMain=True,
            roomId=room_uuid,
        )
        session.add(room_image)

    session.commit()
    return {"message": "Cập nhật ảnh phòng thành công", "url": payload.imageUrl}
