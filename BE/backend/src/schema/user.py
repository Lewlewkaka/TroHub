from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime

class Create_User(BaseModel):
    email: EmailStr  
    password: str
    name: str
    phone: Optional[str] = None
    role: Optional[str] = "TENANT"

class Response_User(BaseModel):
    id: UUID
    email: str
    name: str
    phone: Optional[str] = None
    role: str
    status: str
    createdAt: datetime 
    updatedAt: datetime
    model_config = ConfigDict(from_attributes=True)