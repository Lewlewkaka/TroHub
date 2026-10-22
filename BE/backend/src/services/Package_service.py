from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.package import PackageCreate, PackageResponse
from src.models.Package import Package
from uuid import UUID

# Lấy thông tin 1 gói cước theo id
def get_package(session: Session, package_id: UUID) -> Optional[PackageResponse]:
    stmt = session.query(Package).where(Package.id == package_id)
    pkg = session.scalars(stmt).one_or_none()
    if pkg is None:
        return None
    return PackageResponse.model_validate(pkg)


# Lấy danh sách toàn bộ gói cước
def get_packages(session: Session) -> List[PackageResponse]:
    stmt = session.query(Package)
    packages = session.scalars(stmt).all()
    return [PackageResponse.model_validate(p) for p in packages]


# Thêm gói cước mới
def add_package(session: Session, package_create: PackageCreate) -> PackageResponse:
    pkg = Package(**package_create.model_dump())
    session.add(pkg)
    session.commit()
    session.refresh(pkg)
    return PackageResponse.model_validate(pkg)


# Xóa gói cước theo id
def delete_package(session: Session, package_id: UUID) -> Optional[PackageResponse]:
    stmt = session.query(Package).where(Package.id == package_id)
    pkg_deleted = session.scalars(stmt).one_or_none()
    if pkg_deleted is None:
        return None
    session.delete(pkg_deleted)
    session.commit()
    return PackageResponse.model_validate(pkg_deleted)


# Cập nhật thông tin gói cước theo id
def update_package(
    session: Session,
    package_id: UUID,
    new_package: PackageCreate,
) -> Optional[PackageResponse]:
    stmt = session.query(Package).where(Package.id == package_id)
    pkg_updated = session.scalars(stmt).one_or_none()
    if pkg_updated is None:
        return None
    for key, value in new_package.model_dump().items():
        setattr(pkg_updated, key, value)
    session.commit()
    session.refresh(pkg_updated)
    return PackageResponse.model_validate(pkg_updated)
