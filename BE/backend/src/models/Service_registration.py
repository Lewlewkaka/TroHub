from uuid import UUID, uuid4
from datetime import datetime
from decimal import Decimal
from typing import Optional
from sqlalchemy import Text, ForeignKey, Numeric, CheckConstraint, Index, UniqueConstraint, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base


class ServiceRegistration(Base):
    __tablename__ = "ServiceRegistration"
    __table_args__ = (
        UniqueConstraint("contractId", "serviceId", "billingMonth", name="ServiceRegistration_unique"),
        CheckConstraint("quantity > 0", name="check_service_registration_quantity"),
        CheckConstraint("status IN ('ACTIVE', 'CANCELLED')", name="check_service_registration_status"),
        Index("idx_service_registration_contract", "contractId", "billingMonth"),
        Index("idx_service_registration_service", "serviceId"),
    )

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    contractId: Mapped[UUID] = mapped_column(ForeignKey("Contract.id", ondelete="CASCADE"))
    serviceId: Mapped[UUID] = mapped_column(ForeignKey("Service.id", ondelete="CASCADE"))
    billingMonth: Mapped[str] = mapped_column(Text)
    quantity: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=1)
    status: Mapped[str] = mapped_column(Text, default="ACTIVE")
    requestedBy: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("User.id", ondelete="SET NULL"), nullable=True
    )
    createdAt: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updatedAt: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
