from uuid import UUID, uuid4
from typing import Optional
from sqlalchemy import Text, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class InvoiceDetail(Base):
    __tablename__ = "InvoiceDetail"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text)
    quantity: Mapped[float] = mapped_column(Numeric(15, 2))
    unitPrice: Mapped[float] = mapped_column(Numeric(15, 2))
    total: Mapped[float] = mapped_column(Numeric(15, 2))
    type: Mapped[str] = mapped_column(Text, default="SERVICE")
    invoiceId: Mapped[UUID] = mapped_column(ForeignKey("Invoice.id", ondelete="CASCADE"))
    serviceId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("Service.id", ondelete="SET NULL"), nullable=True)