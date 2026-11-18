from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException, Query
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.schema.user import Create_User, Response_User, Update_Profile
from src.services  import Contract_service

router = APIRouter(prefix="/contract", tags=["Contract"])

@router.get("/all")
def list_contracts(
    room_id: Optional[UUID] = Query(None),
    is_active: Optional[bool] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return Contract_service.get_contracts(
        session=session,
        landlord_id=current_user.id,
        room_id=room_id,
        is_active=is_active,
    )