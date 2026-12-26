from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey, Enum, Numeric
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base
from src.models.Enum import InvoiceStatus

class Invoice(Base):
    __tablename__ = "Invoice"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    billingMonth: Mapped[str] = mapped_column(Text)
    totalAmount: Mapped[float] = mapped_column(Numeric(15, 2))
    amountPaid: Mapped[float] = mapped_column(Numeric(15, 2), default=0)
    status: Mapped[InvoiceStatus] = mapped_column(Enum(InvoiceStatus), default=InvoiceStatus.UNPAID)
    paymentProof: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    tenantNameSnapshot: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    contractId: Mapped[UUID] = mapped_column(ForeignKey("Contract.id"))
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updatedAt: Mapped[datetime] = mapped_column(default=datetime.utcnow, onupdate=datetime.utcnow)
