from uuid import UUID, uuid4
from datetime import datetime
from decimal import Decimal
from typing import Optional
from sqlalchemy import Text, ForeignKey, Numeric, DateTime, CheckConstraint, Index, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base


class InvoicePayment(Base):
    __tablename__ = "InvoicePayment"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    invoiceId: Mapped[UUID] = mapped_column(
        ForeignKey("Invoice.id", ondelete="CASCADE"), nullable=False
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    paymentMethod: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    paymentDate: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=func.now()
    )
    status: Mapped[str] = mapped_column(Text, nullable=False, default="COMPLETED")
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    proofUrl: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    createdBy: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("User.id", ondelete="SET NULL"), nullable=True
    )
    createdAt: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=func.now()
    )

    __table_args__ = (
        CheckConstraint("amount > 0", name="check_invoice_payment_amount"),
        CheckConstraint(
            "status IN ('COMPLETED', 'PENDING', 'FAILED')",
            name="check_invoice_payment_status",
        ),
        Index("idx_invoice_payment_invoice", "invoiceId"),
        Index("idx_invoice_payment_date", "paymentDate"),
    )
