from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import List, Optional
from datetime import datetime
from uuid import UUID


class TicketImageCreate(BaseModel):
    imageUrls: List[str] = Field(min_length=1)
    replyId: Optional[UUID] = None

    @field_validator("imageUrls")
    @classmethod
    def clean_urls(cls, urls: List[str]) -> List[str]:
        result = []
        for url in urls:
            url = url.strip()
            if not url.startswith(("http://", "https://")):
                raise ValueError("URL ảnh không hợp lệ")
            if len(url) > 2048:
                raise ValueError("URL ảnh quá dài")
            result.append(url)
        return result


class TicketImageResponse(BaseModel):
    id: UUID
    ticketId: UUID
    replyId: Optional[UUID] = None
    url: str
    uploadedBy: Optional[UUID] = None
    createdAt: datetime

    model_config = ConfigDict(from_attributes=True)
