from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.schema.payment_account import PaymentAccountCreate, PaymentAccountResponse
from src.services import System_Configuration

router = APIRouter(prefix="/config", tags=["Payment Config"])


@router.get("/payment-account", response_model=PaymentAccountResponse)
def get_payment_account(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    account = System_Configuration.get_payment_account(session, current_user.id)
    if not account:
        raise HTTPException(404, "Chưa cấu hình tài khoản ngân hàng")
    return account


@router.put("/payment-account", response_model=PaymentAccountResponse)
def update_payment_account(
    data: PaymentAccountCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return System_Configuration.upsert_payment_account(session, current_user.id, data)