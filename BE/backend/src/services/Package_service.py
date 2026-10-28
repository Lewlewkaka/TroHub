from typing import List, Optional
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from src.schema.package import PackageCreate, PackageResponse, PackageUpdate
from src.models.Package import Package
from src.models.Subcription import Subscription 
from fastapi import HTTPException 

# ============================================================
# CRUD CƠ BẢN: PACKAGE (GÓI DỊCH VỤ)
# ============================================================

def get_package(session: Session, package_id: UUID) -> Optional[PackageResponse]:
    """Lấy thông tin 1 gói cước theo ID (Tối ưu bằng session.get)"""
    pkg = session.get(Package, package_id)
    if not pkg:
        return None
    return PackageResponse.model_validate(pkg)


def get_packages(session: Session) -> List[PackageResponse]:
    """Lấy danh sách toàn bộ gói cước (Sắp xếp theo giá tăng dần cho đẹp)"""
    stmt = select(Package).order_by(Package.price.asc())
    packages = session.scalars(stmt).all()
    return [PackageResponse.model_validate(p) for p in packages]


def add_package(session: Session, package_create: PackageCreate) -> PackageResponse:
    """Thêm gói cước mới"""
    pkg = Package(**package_create.model_dump())
    session.add(pkg)
    session.commit()
    session.refresh(pkg)
    return PackageResponse.model_validate(pkg)


def update_package(session: Session, package_id: UUID, new_package: PackageUpdate) -> Optional[PackageResponse]:
    pkg_updated = session.get(Package, package_id)
    if not pkg_updated:
        return None
    try:
        update_data = new_package.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(pkg_updated, key, value)
        session.commit()
        session.refresh(pkg_updated)
        return PackageResponse.model_validate(pkg_updated)
    except Exception as e:
        session.rollback()
        raise e


def delete_package(session: Session, package_id: UUID) -> Optional[PackageResponse]:
    pkg_deleted = session.get(Package, package_id)
    if not pkg_deleted:
        return None

    active_subs = session.scalar(
        select(func.count())
        .select_from(Subscription)
        .where(
            Subscription.packageId == package_id,
            Subscription.status == "ACTIVE"
        )
    )
    
    if active_subs > 0:
        raise HTTPException(
            status_code=400, 
            detail=f"Không thể xóa! Đang có {active_subs} chủ trọ sử dụng gói này."
        )

    try:
        session.delete(pkg_deleted)
        session.commit()
        return PackageResponse.model_validate(pkg_deleted)
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            status_code=400, 
            detail="Không thể xóa gói này do vướng dữ liệu liên quan trong hệ thống."
        )