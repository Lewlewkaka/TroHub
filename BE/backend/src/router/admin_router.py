from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import get_current_user
from src.models.User import User
from src.services import Dashboard_service

router = APIRouter(prefix="/admin/dashboard", tags=["Dashboard"])



@router.get("/alerts")
def get_alerts(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return Dashboard_service.get_dashboard_alerts(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi alerts: {str(e)}")

@router.get("/stats")
def get_stats(session: Session = Depends(get_session), current_user: User = Depends(get_current_user),):
    try:
        return Dashboard_service.get_dashboard_stat(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi stats: {str(e)}")

@router.get("/chart")
def get_chart(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return Dashboard_service.get_revenue_chart(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi thông tin")


@router.get("/categorychart")
def get_chart(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return Dashboard_service.get_categoryChart_admin(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi thông tin")


@router.get("/pending-landlords")
def get_chart(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return Dashboard_service.get_PendingLandlord(session, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi thông tin")