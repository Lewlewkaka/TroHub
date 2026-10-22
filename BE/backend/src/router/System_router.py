from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.schema.system_config import SystemConfigCreate, SystemConfigResponse
from src.services import System_Configuration

router = APIRouter(prefix="/admin/config", tags=["Admin - SystemConfig"])


@router.get("/system", response_model=SystemConfigResponse)
def get_system_config(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    config = System_Configuration.get_system_config(session)
    if not config:
        raise HTTPException(404, "Chưa có cấu hình hệ thống")
    return config


@router.put("/system", response_model=SystemConfigResponse)
def update_system_config(
    data: SystemConfigCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    return System_Configuration.update_system_config(session, data)