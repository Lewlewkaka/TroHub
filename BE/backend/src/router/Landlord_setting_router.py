from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.User import User
from src.router.auth_router import require_role
from src.schema.landlord_setting import LandlordSettingResponse, LandlordSettingUpdate
from src.services import Landlord_setting_service

router = APIRouter(prefix="/settings", tags=["Landlord Settings"])


@router.get("/me", response_model=LandlordSettingResponse)
def get_my_setting(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Landlord_setting_service.get_setting(session, current_user.id)
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))


@router.put("/me", response_model=LandlordSettingResponse)
def update_my_setting(
    data: LandlordSettingUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Landlord_setting_service.save_setting(session, current_user.id, data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
