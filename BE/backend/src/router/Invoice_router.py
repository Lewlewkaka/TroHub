from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.Enum import InvoiceStatus
from src.models.User import User
from src.router.auth_router import require_role
from src.schema.invoice import InvoiceGenerateRequest, InvoiceGenerateAllRequest
from src.services import Invoice_service

router = APIRouter(prefix="/invoice", tags=["Invoice"])


class PayInvoiceRequest(BaseModel):
    proofUrl: Optional[str] = None


class CollectInvoicePaymentRequest(BaseModel):
    paymentMethod: Optional[str] = None


@router.post("/me/pay")
def pay_my_invoice(
    payload: Optional[PayInvoiceRequest] = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    try:
        return Invoice_service.pay_current_invoice(
            session,
            current_user.id,
            proof_url=payload.proofUrl if payload else None,
        )
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.post("/{invoice_id}/pay")
def collect_invoice_payment(
    invoice_id: UUID,
    payload: Optional[CollectInvoicePaymentRequest] = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    try:
        return Invoice_service.collect_invoice_payment(
            session,
            current_user.id,
            invoice_id,
            payment_method=payload.paymentMethod if payload else None,
            is_admin=current_user.role == "SUPER_ADMIN",
        )
    except LookupError as error:
        raise HTTPException(status_code=404, detail=str(error))
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.get("/my")
def get_my_invoices(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    return Invoice_service.get_tenant_invoices(session, current_user.id)


@router.get("/my/preview")
def preview_my_invoice(
    billing_month: str = Query(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    try:
        return Invoice_service.preview_my_invoice(
            session, current_user.id, billing_month
        )
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.get("/all")
def list_invoices(
    billing_month: Optional[str] = Query(None),
    status: Optional[InvoiceStatus] = Query(None),
    house_id: Optional[UUID] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return Invoice_service.get_invoice_list(
        session=session,
        landlord_id=current_user.id,
        billing_month=billing_month,
        status=status,
        house_id=house_id,
    )


@router.get("/board")
def invoice_board(
    billing_month: str = Query(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    try:
        return Invoice_service.get_invoice_board(
            session, current_user.id, billing_month
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/preview")
def preview_invoice(
    contract_id: UUID = Query(...),
    billing_month: str = Query(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    try:
        return Invoice_service.preview_invoice(
            session, current_user.id, contract_id, billing_month
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.post("/generate-all")
def generate_all_invoices(
    payload: InvoiceGenerateAllRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return Invoice_service.create_invoices_for_month(
        session, current_user, payload.billingMonth
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_invoice(
    payload: InvoiceGenerateRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    try:
        return Invoice_service.create_invoice_for_contract(
            session,
            current_user.id,
            payload.contractId,
            payload.billingMonth,
            notify_user=current_user,
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
