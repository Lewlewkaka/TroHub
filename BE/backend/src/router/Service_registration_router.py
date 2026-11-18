from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.User import User
from src.router.auth_router import require_role
from src.schema.service_registration import ServiceRegistrationCreate
from src.services import Service_registration_service

router = APIRouter(prefix="/service-registration", tags=["ServiceRegistration"])


@router.get("/overview", response_model=dict)
def get_registration_overview(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    return Service_registration_service.get_tenant_overview(session, current_user.id)


@router.get("/my", response_model=List[dict])
def get_my_registrations(
    billing_month: Optional[str] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    return Service_registration_service.get_registrations_for_tenant(
        session, current_user.id, billing_month
    )


@router.get("/all", response_model=List[dict])
def get_landlord_registrations(
    billing_month: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    return Service_registration_service.get_registrations_for_landlord(
        session, current_user.id, billing_month, status_filter
    )


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_registration(
    payload: ServiceRegistrationCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    try:
        return Service_registration_service.create_registration(session, current_user, payload)
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.delete("/{registration_id}", response_model=dict)
def cancel_registration(
    registration_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT", "LANDLORD")),
):
    try:
        return Service_registration_service.cancel_registration(session, current_user, registration_id)
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
