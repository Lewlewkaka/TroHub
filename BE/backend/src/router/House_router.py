from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.schema.house import HouseCreate, HouseResponse
from src.services import House_service
from src.services import Landlord_freeze_service

router = APIRouter(prefix="/house", tags=["House"])


def _is_admin(user: User) -> bool:
    return user.role == "SUPER_ADMIN"


def _ensure_owner(session: Session, house_id: UUID, current_user: User) -> None:
    if _is_admin(current_user):
        return
    house = House_service.get_house(session, house_id, current_user.id)
    if house is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy dãy trọ")


def _ensure_active_package(session: Session, current_user: User) -> None:
    if current_user.role == "LANDLORD" and not Landlord_freeze_service.has_active_subscription(
        session, current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="Gói dịch vụ đã hết hạn. Vui lòng gia hạn để tiếp tục sử dụng.",
        )


@router.get("/all", response_model=list[dict])
def get_all_house(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return House_service.get_houses(session, current_user.id)


@router.post("", response_model=HouseResponse, status_code=status.HTTP_201_CREATED)
def create_house(
    payload: HouseCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    _ensure_active_package(session, current_user)
    return House_service.add_house(session, payload, current_user.id)


@router.put("/{house_id}", response_model=HouseResponse)
def update_house(
    house_id: UUID,
    payload: HouseCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    _ensure_owner(session, house_id, current_user)
    _ensure_active_package(session, current_user)
    updated = House_service.update_house(session, house_id, payload)
    if updated is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy dãy trọ")
    return updated


@router.delete("/{house_id}", response_model=HouseResponse)
def delete_house(
    house_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    _ensure_owner(session, house_id, current_user)
    _ensure_active_package(session, current_user)
    deleted = House_service.delete_house(session, house_id)
    if deleted is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy dãy trọ")
    return deleted
