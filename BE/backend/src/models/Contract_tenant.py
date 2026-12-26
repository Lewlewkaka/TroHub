from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey, Integer, Float, Boolean, Enum
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base
from src.models.Enum import InvoiceStatus

class ContractTenant(Base):
    __tablename__ = "ContractTenant"
    contractId: Mapped[UUID] = mapped_column(ForeignKey("Contract.id", ondelete="CASCADE"), primary_key=True)
    tenantId: Mapped[UUID] = mapped_column(ForeignKey("User.id"), primary_key=True)
    isMainTenant: Mapped[bool] = mapped_column(Boolean, default=False)
    isActive: Mapped[bool] = mapped_column(Boolean, default=True)
    joinedAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    leftAt: Mapped[Optional[datetime]] = mapped_column(nullable=True)

