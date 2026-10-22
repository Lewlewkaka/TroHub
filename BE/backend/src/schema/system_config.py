from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class SystemConfigBase(BaseModel):
    systemName: str
    companyName: str
    hotline: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    fanpage: Optional[str] = None

class SystemConfigCreate(SystemConfigBase):
    pass

class SystemConfigResponse(SystemConfigBase):
    id: UUID
    updatedAt: datetime

    model_config = ConfigDict(from_attributes=True)
