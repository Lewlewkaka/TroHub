from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.invoice import InvoiceCreate, InvoiceResponse
from src.models.Invoice import Invoice
from uuid import UUID


# Lấy thông tin 1 hóa đơn theo id
def get_invoice(session: Session, invoice_id: UUID) -> Optional[InvoiceResponse]:
    stmt = session.query(Invoice).where(Invoice.id == invoice_id)
    invoice = session.scalars(stmt).one_or_none()
    if invoice is None:
        return None
    return InvoiceResponse.model_validate(invoice)


# Lấy danh sách hóa đơn (có thể lọc theo contractId hoặc billingMonth)
def get_invoices(
    session: Session,
    contract_id: Optional[UUID] = None,
    billing_month: Optional[str] = None,
) -> List[InvoiceResponse]:
    stmt = session.query(Invoice)
    if contract_id is not None:
        stmt = stmt.where(Invoice.contractId == contract_id)
    if billing_month is not None:
        stmt = stmt.where(Invoice.billingMonth == billing_month)
    invoices = session.scalars(stmt).all()
    return [InvoiceResponse.model_validate(inv) for inv in invoices]


# Tạo hóa đơn mới
def add_invoice(session: Session, invoice_create: InvoiceCreate) -> InvoiceResponse:
    invoice = Invoice(**invoice_create.model_dump())
    session.add(invoice)
    session.commit()
    session.refresh(invoice)
    return InvoiceResponse.model_validate(invoice)


# Xóa hóa đơn theo id
def delete_invoice(session: Session, invoice_id: UUID) -> Optional[InvoiceResponse]:
    stmt = session.query(Invoice).where(Invoice.id == invoice_id)
    invoice_deleted = session.scalars(stmt).one_or_none()
    if invoice_deleted is None:
        return None
    session.delete(invoice_deleted)
    session.commit()
    return InvoiceResponse.model_validate(invoice_deleted)


# Cập nhật hóa đơn theo id
def update_invoice(
    session: Session,
    invoice_id: UUID,
    new_invoice: InvoiceCreate,
) -> Optional[InvoiceResponse]:
    stmt = session.query(Invoice).where(Invoice.id == invoice_id)
    invoice_updated = session.scalars(stmt).one_or_none()
    if invoice_updated is None:
        return None
    for key, value in new_invoice.model_dump().items():
        setattr(invoice_updated, key, value)
    session.commit()
    session.refresh(invoice_updated)
    return InvoiceResponse.model_validate(invoice_updated)
