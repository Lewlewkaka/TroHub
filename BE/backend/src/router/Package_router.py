from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import get_current_user, require_role
from src.services import Package_service 
from src.schema.package import PackageCreate, PackageResponse

router = APIRouter(prefix="/package", tags=["Packages"])

@router.get("/all")
def get_all_package (session: Session = Depends(get_session)):
    try:
        packages = Package_service.get_packages(session)
        return packages
    except Exception as e:
            raise HTTPException(500, f"Lỗi: {str(e)}")

@router.post("/add", response_model=PackageResponse)
def add_a_package ( package: PackageCreate ,session: Session = Depends(get_session)):
    return Package_service.add_package(session, package)