from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from src.config.database import get_session
from src.models.User import User
from src.models.Room import Room
from src.models.Enum import RoomStatus
from src.router.auth_router import require_role
from src.services import Room_service
from src.schema.room import RoomCreate, RoomDetailResponse, RoomResponse

router = APIRouter(prefix="/api/rooms", tags=["Rooms"])


class RoomStatusUpdate(BaseModel):
    status: RoomStatus

@router.get("/listings")
def get_room_listings(
    session: Session = Depends(get_session),
):
    return Room_service.get_room_listings(session)

@router.get("/landlord_get_room")
def landlord_get_rooms(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    rooms = Room_service.get_room_for_landlord(session, current_user.id)
    if rooms is None:
        raise HTTPException(status_code=403, detail="Không có quyền truy cập danh sách phòng")
    return rooms

@router.get("/room_quota")
def get_room_quota(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    return Room_service.get_room_quota(session, current_user.id)

@router.post("", response_model=RoomResponse, status_code=status.HTTP_201_CREATED)
def create_room(
    payload: RoomCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Room_service.add_room(session, payload, current_user.id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

@router.get("/{id}", response_model=RoomDetailResponse)
def get_room_detail(
    id: str,
    session: Session = Depends(get_session),
):
    detail = Room_service.get_room_detail(session, id)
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

    updated = Room_service.update_room(session, room_uuid, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    return updated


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

    room.status = payload.status
    session.commit()
    session.refresh(room)
    return RoomResponse.model_validate(room)

