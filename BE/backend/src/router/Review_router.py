from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import get_current_user
from src.models.User import User
from src.schema.review import ReviewCreate, ReviewResponse
from src.services import Review_service

router = APIRouter(prefix="/review", tags=["Review"])

@router.post("/")
def post_review(data: ReviewCreate, session=Depends(get_session), current_user=Depends(get_current_user)):
    if current_user.role != "TENANT":
        raise HTTPException(403, "Chỉ khách thuê mới được đánh giá")
    return Review_service.create_review(session, current_user.id, data)

@router.get("/room/{room_id}")
def get_reviews(room_id: UUID, session=Depends(get_session)):
    return Review_service.get_room_reviews(session, room_id)

@router.get("/me")
def get_my_reviews(session=Depends(get_session), current_user=Depends(get_current_user)):
    if current_user.role != "TENANT":
        raise HTTPException(403, "Chỉ khách thuê mới có đánh giá")
    return Review_service.get_tenant_reviews(session, current_user.id)