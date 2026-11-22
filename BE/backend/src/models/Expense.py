from sqlalchemy import Column, String, Numeric, ForeignKey, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from src.config.database import Base
import uuid

class Expense(Base):
    __tablename__ = "Expense"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    landlordId = Column(UUID(as_uuid=True), ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    amount = Column(Numeric(15, 2), nullable=False)
    category = Column(String, default="MAINTENANCE", nullable=False)
    expenseDate = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    createdAt = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # 2 CỘT MỚI
    payeeName = Column(String, nullable=True)
    roomId = Column(UUID(as_uuid=True), ForeignKey("Room.id", ondelete="SET NULL"), nullable=True)