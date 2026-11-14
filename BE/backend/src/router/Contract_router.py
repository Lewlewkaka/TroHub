from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException, Query
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import get_current_user, require_role
from src.models.User import User
from src.schema.user import Create_User, Response_User, Update_Profile
from src.services  import Contract_service

router = APIRouter(prefix="/contract", tags="Contract")

router.get("/all")
def get_all_contract(landlord_id: UUID,  session: Session = Depends(get_session)):
    try:
        return
    except:
        raise HTTPException(500, detail="Khong tim thay hop dong")