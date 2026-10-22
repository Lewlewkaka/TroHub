from uuid import UUID, uuid4
from sqlalchemy import Text, ForeignKey
from datetime import datetime
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Subscription(Base):
    __tablename__ = "Subscription"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    landlordId: Mapped[UUID] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"))
    packageId: Mapped[UUID] = mapped_column(ForeignKey("Package.id"))
    startDate: Mapped[datetime] = mapped_column()
    endDate: Mapped[datetime] = mapped_column()
    status: Mapped[str] = mapped_column(Text, default="ACTIVE")
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)