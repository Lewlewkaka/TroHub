from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional, List, Dict, Any
from sqlalchemy import String, Text, ForeignKey, DateTime
from sqlalchemy.dialects.postgresql import JSONB  
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class House(Base):
    __tablename__ = "House"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text)
    address: Mapped[str] = mapped_column(Text)
    
    rules: Mapped[Optional[List[str]]] = mapped_column(JSONB, nullable=True) 
    
    landlord_id: Mapped[UUID] = mapped_column(ForeignKey("users.id")) 
    
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updatedAt: Mapped[datetime] = mapped_column(default=datetime.utcnow, onupdate=datetime.utcnow)