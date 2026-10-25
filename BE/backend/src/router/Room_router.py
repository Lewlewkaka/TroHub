from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.services import Room_service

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