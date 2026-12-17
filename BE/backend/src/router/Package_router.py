from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import require_role
from src.services import Package_service
from src.schema.package import PackageCreate, PackageResponse, PackageUpdate

router = APIRouter(prefix="/package", tags=["Packages"])

@router.get("/all")
def get_all_package (session: Session = Depends(get_session)):
    try:
        packages = Package_service.get_packages(session)
        return packages
    except Exception as e:
            raise HTTPException(500, f"Lỗi: {str(e)}")

@router.get("/{package_id}/subscribers")
def get_package_subscribers(
    package_id: UUID,
    session: Session = Depends(get_session),
    _admin = Depends(require_role("SUPER_ADMIN")),
):
    data = Package_service.get_package_subscribers(session, package_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy gói dịch vụ")
    return data


@router.post("/add", response_model=PackageResponse)
def add_a_package (
    package: PackageCreate,
    session: Session = Depends(get_session),
    _admin = Depends(require_role("SUPER_ADMIN")),
):
    return Package_service.add_package(session, package)

@router.put("/{package_id}", response_model=PackageResponse)
def update_package(
    package_id: UUID,
    package_in: PackageUpdate,
    session: Session = Depends(get_session),
    _admin = Depends(require_role("SUPER_ADMIN")),
):
    return Package_service.update_package(session, package_id, package_in)

@router.delete("/{package_id}", response_model=PackageResponse)
def delete_package(
    package_id: UUID,
    session: Session = Depends(get_session),
    _admin = Depends(require_role("SUPER_ADMIN")),
):
    deleted = Package_service.delete_package(session, package_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy gói dịch vụ")
    return deleted