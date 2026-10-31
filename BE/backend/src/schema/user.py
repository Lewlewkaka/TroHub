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
    avatar: Optional[str] = None
    cccd: Optional[str] = None
    cccdIssueDate: Optional[datetime] = None
    cccdIssuePlace: Optional[str] = None
    dob: Optional[datetime] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    bio: Optional[str] = None

class Response_User(BaseModel):
    id: UUID
    email: str
    name: str
    phone: Optional[str] = None
    role: str
    status: str
    createdAt: datetime 
    updatedAt: datetime
    avatar: Optional[str] = None
    cccd: Optional[str] = None
    cccdIssueDate: Optional[datetime] = None
    cccdIssuePlace: Optional[str] = None
    dob: Optional[datetime] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    bio: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class Update_Profile(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    cccd: Optional[str] = None
    cccdIssueDate: Optional[datetime] = None
    cccdIssuePlace: Optional[str] = None
    dob: Optional[datetime] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    bio: Optional[str] = None