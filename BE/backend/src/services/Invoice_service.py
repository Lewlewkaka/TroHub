from typing import List, Optional
from sqlalchemy import select, func, text, or_, case
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.schema.invoice import InvoiceCreate, InvoiceResponse
from src.models.Invoice import Invoice
from src.models.Invoice_detail import InvoiceDetail
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Room import Room
from src.models.House import House
from src.models.User import User
from src.models.Service import Service
from src.models.Enum import InvoiceStatus


def get_invoice(session: Session, invoice_id: UUID) -> Optional[InvoiceResponse]:
    invoice = session.get(Invoice, invoice_id)
    if invoice is None:
        return None
    return InvoiceResponse.model_validate(invoice)


def get_invoices(
    session: Session,
    contract_id: Optional[UUID] = None,
    billing_month: Optional[str] = None,
) -> List[InvoiceResponse]:
    conditions = []
    if contract_id is not None:
        conditions.append(Invoice.contractId == contract_id)
    if billing_month is not None:
        conditions.append(Invoice.billingMonth == billing_month)

    stmt = select(Invoice).where(*conditions)
    
    invoices = session.scalars(stmt).all()
    return [InvoiceResponse.model_validate(inv) for inv in invoices]


def add_invoice(session: Session, invoice_create: InvoiceCreate) -> InvoiceResponse:
    try:
        invoice = Invoice(**invoice_create.model_dump())
        session.add(invoice)
        session.commit()
        session.refresh(invoice)
        return InvoiceResponse.model_validate(invoice)
    except Exception as e:
        session.rollback()
        raise e


def delete_invoice(session: Session, invoice_id: UUID) -> Optional[InvoiceResponse]:
    # Dùng session.get()
    invoice_deleted = session.get(Invoice, invoice_id)
    if invoice_deleted is None:
        return None
    deleted_response = InvoiceResponse.model_validate(invoice_deleted)
    try:
        session.delete(invoice_deleted)
        session.commit()
        return deleted_response
    except Exception as e:
        session.rollback()
        raise e


def update_invoice(
    session: Session,
    invoice_id: UUID,
    new_invoice: InvoiceCreate,
) -> Optional[InvoiceResponse]:
    # Dùng session.get()
    invoice_updated = session.get(Invoice, invoice_id)
    if invoice_updated is None:
        return None

    try:
        for key, value in new_invoice.model_dump(exclude_unset=True).items():
            setattr(invoice_updated, key, value)
        session.commit()
        session.refresh(invoice_updated)
        return InvoiceResponse.model_validate(invoice_updated)
    except Exception as e:
        session.rollback()
        raise e


def get_invoice_list(
    session: Session,
    landlord_id: UUID,
    billing_month: Optional[str] = None,
    status: Optional[InvoiceStatus] = None,
    house_id: Optional[UUID] = None,
) -> List[dict]:
    conditions = [House.landlord_id == landlord_id]
    if billing_month is not None:
        conditions.append(Invoice.billingMonth == billing_month)
    if status is not None:
        conditions.append(Invoice.status == status)
    if house_id is not None:
        conditions.append(House.id == house_id)

    stmt = (
        select(
            Invoice,
            Room.name.label("room_name"),
            House.name.label("house_name"),
        )
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(*conditions)
        .order_by(Invoice.billingMonth.desc(), Invoice.createdAt.desc())
    )
    rows = session.execute(stmt).all()

    invoice_ids = [row.Invoice.id for row in rows]
    contract_ids = [row.Invoice.contractId for row in rows]
    details_map = _get_details_map(session, invoice_ids)
    tenant_map = _get_tenant_map(session, contract_ids)

    result = []
    for row in rows:
        invoice = row.Invoice
        tenant = tenant_map.get(invoice.contractId) or {}
        result.append({
            "id": invoice.id,
            "billingMonth": invoice.billingMonth,
            "totalAmount": float(invoice.totalAmount),
            "amountPaid": float(invoice.amountPaid),
            "status": invoice.status,
            "paymentProof": invoice.paymentProof,
            "contractId": invoice.contractId,
            "createdAt": invoice.createdAt,
            "updatedAt": invoice.updatedAt,
            "roomName": row.room_name,
            "houseName": row.house_name,
            "tenantName": tenant.get("name"),
            "tenantPhone": tenant.get("phone"),
            "details": details_map.get(invoice.id, []),
        })
    return result


def _get_details_map(session: Session, invoice_ids: list[UUID]) -> dict:
    if not invoice_ids:
        return {}
    rows = session.execute(
        select(InvoiceDetail, Service.unit)
        .outerjoin(Service, Service.id == InvoiceDetail.serviceId)
        .where(InvoiceDetail.invoiceId.in_(invoice_ids))
        .order_by(InvoiceDetail.invoiceId, InvoiceDetail.type, InvoiceDetail.name)
    ).all()
    result: dict = {}
    for detail, unit in rows:
        result.setdefault(detail.invoiceId, []).append({
            "id": detail.id,
            "name": detail.name,
            "type": _detail_type(detail.type, unit),
            "quantity": float(detail.quantity),
            "unitPrice": float(detail.unitPrice),
            "total": float(detail.total),
        })
    return result


def _detail_type(detail_type: str, unit: Optional[str]) -> str:
    if detail_type == "ROOM":
        return "RENT"
    if detail_type == "SERVICE" and unit:
        normalized = unit.strip().lower()
        if normalized == "kwh":
            return "ELECTRICITY"
        if normalized in ("m3", "m³"):
            return "WATER"
    return detail_type


def _get_tenant_map(session: Session, contract_ids: list[UUID]) -> dict:
    if not contract_ids:
        return {}
    rows = session.execute(
        select(ContractTenant.contractId, User.name, User.phone)
        .join(User, User.id == ContractTenant.tenantId)
        .where(ContractTenant.contractId.in_(contract_ids))
        .order_by(ContractTenant.contractId, ContractTenant.isMainTenant.desc())
    ).all()
    result: dict = {}
    for row in rows:
        result.setdefault(row.contractId, {"name": row.name, "phone": row.phone})
    return result