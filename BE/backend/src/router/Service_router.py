from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.User import User
from src.router.auth_router import require_role
from src.schema.service import ServiceCreate
from src.services import Service_service
from src.services import Landlord_freeze_service

router = APIRouter(prefix="/service", tags=["Service"])


def _ensure_active_package(session: Session, current_user: User) -> None:
    if not Landlord_freeze_service.has_active_subscription(session, current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Gói dịch vụ đã hết hạn. Vui lòng gia hạn để tiếp tục sử dụng.",
        )


@router.get("", response_model=List[dict])
def get_all_service(
    house_id: Optional[UUID] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    return Service_service.get_services(session, current_user.id, house_id)


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_service(
    payload: ServiceCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    _ensure_active_package(session, current_user)
    try:
        new_service = Service_service.add_service(
            session, payload, current_user.id
        )
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))

    if new_service is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy dãy trọ")
    return new_service


@router.put("/{service_id}", response_model=dict)
def update_service(
    service_id: UUID,
    payload: ServiceCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    _ensure_active_package(session, current_user)
    try:
        updated_service = Service_service.update_service(
            session, service_id, payload, current_user.id
        )
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))

    if updated_service is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy dịch vụ")
    return updated_service


@router.delete("/{service_id}", response_model=dict)
def delete_service(
    service_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    _ensure_active_package(session, current_user)
    try:
        deleted_service = Service_service.delete_service(
            session, service_id, current_user.id
        )
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))

    if deleted_service is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy dịch vụ")
    return deleted_service
