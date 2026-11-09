from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.User import User
from src.router.auth_router import get_current_user
from src.services import Room_service
from src.schema.room import RoomDetailResponse

router = APIRouter(prefix="/api/rooms", tags=["Rooms"])

@router.get("/listings")
def get_room_listings(
    session: Session = Depends(get_session),
):
    return Room_service.get_room_listings(session)

@router.get("/landlord_get_room")
def landlord_get_rooms(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    rooms = Room_service.get_room_for_landlord(session, current_user.id)
    if rooms is None:
        raise HTTPException(status_code=403, detail="Không có quyền truy cập danh sách phòng")
    return rooms

@router.get("/{id}", response_model=RoomDetailResponse)
def get_room_detail(
    id: str,
    session: Session = Depends(get_session),
):
    detail = Room_service.get_room_detail(session, id)
    if not detail:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    return detail

