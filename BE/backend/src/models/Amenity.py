from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Amenity(Base):
    __tablename__ = "Amenity"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(String(255), unique=True)
    iconName: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)