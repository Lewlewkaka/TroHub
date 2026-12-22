from uuid import UUID, uuid4
from typing import Optional
from sqlalchemy import Text, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime
from src.config.database import Base

class SubscriptionPayment(Base):
    __tablename__ = "SubscriptionPayment"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    subscriptionId: Mapped[UUID] = mapped_column(ForeignKey("Subscription.id", ondelete="CASCADE"))
    amount: Mapped[float] = mapped_column(Numeric(15, 2))
    paymentMethod: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    paymentDate: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    status: Mapped[str] = mapped_column(Text, default="COMPLETED")
    proofUrl: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
