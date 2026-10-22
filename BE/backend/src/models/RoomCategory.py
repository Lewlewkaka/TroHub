from uuid import UUID, uuid4
from typing import Optional
from sqlalchemy import Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base 

class RoomCategory(Base):
    __tablename__ = "RoomCategory"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text)
    descript: Mapped[Optional[str]] = mapped_column(Text, nullable=True) 
    landlord_id: Mapped[UUID] = mapped_column(ForeignKey("users.id"))