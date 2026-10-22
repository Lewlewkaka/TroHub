from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import get_current_user, require_role
from src.models.User import User
from src.services import Dashboard_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


# Endpoint 1: Full dashboard (3 role)
@router.get("")
def get_dashboard(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        if current_user.role == "SUPER_ADMIN":
            return Dashboard_service.get_admin_dashboard(session, current_user.id)
        elif current_user.role == "LANDLORD":
            return Dashboard_service.get_landlord_dashboard(session, current_user.id)
        elif current_user.role == "TENANT":
            return Dashboard_service.get_tenant_dashboard(session, current_user.id)
        else:
            raise HTTPException(403, f"Role {current_user.role} không có dashboard")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi dashboard: {str(e)}")


# Endpoint 2: Chỉ 3 số alerts cho banner admin
@router.get("/alerts")
def get_alerts(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    try:
        return Dashboard_service.get_dashboard_alerts(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi alerts: {str(e)}")

@router.get("/stats")
def get_stats(session: Session = Depends(get_session), current_user: User = Depends(require_role("SUPER_ADMIN")),):
    try:
        return Dashboard_service.get_dashboard_stat(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi stats: {str(e)}")

@router.get("/chart")
def get_chart(session: Session = Depends(get_session)):
    try:
        return Dashboard_service.get_revenue_chart(session)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi thông tin")

@router.get("/admin/categorychart")
def get_chart(session: Session = Depends(get_session)):
    try:
        return Dashboard_service.get_categoryChart_admin(session)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi thông tin")

@router.get("/admin/pending-landlords")
def get_chart(session: Session = Depends(get_session)):
    try:
        return Dashboard_service.get_PendingLandlord(session)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi thông tin")