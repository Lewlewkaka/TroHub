from uuid import UUID, uuid4
from sqlalchemy import Text, ForeignKey, Numeric, Boolean
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Service(Base):
    __tablename__ = "Service"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text)
    unit: Mapped[str] = mapped_column(Text)
    price: Mapped[float] = mapped_column(Numeric(15, 2))
    isMetered: Mapped[bool] = mapped_column(Boolean, default=False)
    isDefault: Mapped[bool] = mapped_column(Boolean, default=True)
    houseId: Mapped[UUID] = mapped_column(ForeignKey("House.id", ondelete="CASCADE"))