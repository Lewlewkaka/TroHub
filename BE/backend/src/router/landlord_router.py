from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import get_current_user
from src.models.User import User
from src.services import Dashboard_service

router = APIRouter(prefix="/landlord/dashboard", tags=["LandlordDashboard"])


def _require_allowed(data):
    if data is None:
        raise HTTPException(403, "Không có quyền truy cập dashboard landlord")
    return data


@router.get("/alerts")
def get_alerts(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return _require_allowed(
            Dashboard_service.get_landlord_alerts(session, current_user.id)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi alerts: {str(e)}")


@router.get("/stats")
def get_stats(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return _require_allowed(
            Dashboard_service.get_landlord_stats(session, current_user.id)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi stats: {str(e)}")


@router.get("/revenue")
def get_revenue(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return _require_allowed(
            Dashboard_service.get_landlord_revenue(session, current_user.id)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi revenue: {str(e)}")

@router.get("/roundchart")
def get_round_chart(session: Session = Depends(get_session), cur_user: User = Depends(get_current_user)):
    try:
        return _require_allowed(
            Dashboard_service.get_round_chart_house_effectiveness(session,cur_user.id)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, f"Lỗi revenue: {str(e)}")