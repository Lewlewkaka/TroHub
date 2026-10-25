from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.schema.package import PackageCreate, PackageResponse
from src.models.Package import Package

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


def update_package(
    session: Session, 
    package_id: UUID, 
    new_package: PackageCreate
) -> Optional[PackageResponse]:
    """Cập nhật thông tin gói cước (Yêu cầu truyền đủ các trường)"""
    pkg_updated = session.get(Package, package_id)
    if not pkg_updated:
        return None
        
    for key, value in new_package.model_dump().items():
        setattr(pkg_updated, key, value)
        
    session.commit()
    session.refresh(pkg_updated)
    return PackageResponse.model_validate(pkg_updated)


def delete_package(session: Session, package_id: UUID) -> Optional[PackageResponse]:
    """Xóa gói cước theo ID"""
    pkg_deleted = session.get(Package, package_id)
    if not pkg_deleted:
        return None
        
    session.delete(pkg_deleted)
    session.commit()
    
    # Trả về data của gói vừa bị xóa để FE hiển thị thông báo
    return PackageResponse.model_validate(pkg_deleted)