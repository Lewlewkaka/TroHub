from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.User import User
from src.router.auth_router import require_role
from src.schema.meter_reading import MeterReadingSave
from src.services import Meter_reading_service

router = APIRouter(prefix="/meter-reading", tags=["MeterReading"])


@router.get("")
def get_meter_readings(
    billing_month: str = Query(default=None),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    month = billing_month or datetime.now().strftime("%Y-%m")
    try:
        return Meter_reading_service.get_meter_readings_for_landlord(
            session, current_user.id, month
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.put("")
def save_meter_readings(
    payload: MeterReadingSave,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Meter_reading_service.save_meter_readings_for_landlord(
            session, current_user.id, payload
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
