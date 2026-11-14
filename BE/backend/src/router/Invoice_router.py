from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.Enum import InvoiceStatus
from src.models.User import User
from src.router.auth_router import get_current_user
from src.services import Invoice_service

router = APIRouter(prefix="/invoice", tags=["Invoice"])


@router.get("/all")
def list_invoices(
    billing_month: Optional[str] = Query(None),
    status: Optional[InvoiceStatus] = Query(None),
    house_id: Optional[UUID] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    return Invoice_service.get_invoice_list(
        session=session,
        landlord_id=current_user.id,
        billing_month=billing_month,
        status=status,
        house_id=house_id,
    )
