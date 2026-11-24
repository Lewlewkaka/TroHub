from pydantic import BaseModel
from typing import Optional


class BookingRequest(BaseModel):
    fullName: str
    phone: str
    note: Optional[str] = None
