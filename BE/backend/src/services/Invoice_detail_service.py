from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.invoice_detail import InvoiceDetailCreate, InvoiceDetailResponse
from src.models.Invoice_detail import InvoiceDetail
from uuid import UUID


# Lấy thông tin 1 mục chi tiết hóa đơn theo id
def get_invoice_detail(session: Session, detail_id: UUID) -> Optional[InvoiceDetailResponse]:
    stmt = session.query(InvoiceDetail).where(InvoiceDetail.id == detail_id)
    detail = session.scalars(stmt).one_or_none()
    if detail is None:
        return None
    return InvoiceDetailResponse.model_validate(detail)


# Lấy danh sách chi tiết các khoản thu (có thể lọc theo invoiceId)
def get_invoice_details(
    session: Session,
    invoice_id: Optional[UUID] = None,
) -> List[InvoiceDetailResponse]:
    stmt = session.query(InvoiceDetail)
    if invoice_id is not None:
        stmt = stmt.where(InvoiceDetail.invoiceId == invoice_id)
    details = session.scalars(stmt).all()
    return [InvoiceDetailResponse.model_validate(d) for d in details]


# Thêm mục chi tiết vào hóa đơn
def add_invoice_detail(
    session: Session,
    detail_create: InvoiceDetailCreate,
) -> InvoiceDetailResponse:
    detail = InvoiceDetail(**detail_create.model_dump())
    session.add(detail)
    session.commit()
    session.refresh(detail)
    return InvoiceDetailResponse.model_validate(detail)


# Xóa 1 mục chi tiết hóa đơn theo id
def delete_invoice_detail(session: Session, detail_id: UUID) -> Optional[InvoiceDetailResponse]:
    stmt = session.query(InvoiceDetail).where(InvoiceDetail.id == detail_id)
    detail_deleted = session.scalars(stmt).one_or_none()
    if detail_deleted is None:
        return None
    session.delete(detail_deleted)
    session.commit()
    return InvoiceDetailResponse.model_validate(detail_deleted)


# Cập nhật mục chi tiết hóa đơn theo id
def update_invoice_detail(
    session: Session,
    detail_id: UUID,
    new_detail: InvoiceDetailCreate,
) -> Optional[InvoiceDetailResponse]:
    stmt = session.query(InvoiceDetail).where(InvoiceDetail.id == detail_id)
    detail_updated = session.scalars(stmt).one_or_none()
    if detail_updated is None:
        return None
    for key, value in new_detail.model_dump().items():
        setattr(detail_updated, key, value)
    session.commit()
    session.refresh(detail_updated)
    return InvoiceDetailResponse.model_validate(detail_updated)
