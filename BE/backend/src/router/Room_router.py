from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.services import Room_service
from src.schema.room import RoomDetailResponse

router = APIRouter(prefix="/api/rooms", tags=["Rooms"])

@router.get("/listings")
def get_room_listings(
    session: Session = Depends(get_session),
):
    """
    API cho Tenant tìm phòng trống.
    Không cần token (public) hoặc thêm Depends(get_current_user) nếu bắt buộc login.
    """
    return Room_service.get_room_listings(session)


@router.get("/{id}", response_model=RoomDetailResponse)
def get_room_detail(
    id: str, 
    session: Session = Depends(get_session),
):
    detail = Room_service.get_room_detail(session, id)
    if not detail:
        raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
    return detail