from datetime import datetime
from typing import List, Optional
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from src.schema.package import PackageCreate, PackageResponse, PackageUpdate
from src.models.Package import Package
from src.models.Subcription import Subscription
from src.models.User import User
from fastapi import HTTPException


def get_package(session: Session, package_id: UUID) -> Optional[PackageResponse]:
    pkg = session.get(Package, package_id)
    if not pkg:
        return None
    return PackageResponse.model_validate(pkg)


# Endpoint: GET /package/all — Package_router.get_all_package
# Việc làm: Danh sách gói dịch vụ, sắp theo giá tăng dần.
def get_packages(session: Session) -> List[PackageResponse]:
    stmt = select(Package).order_by(Package.price.asc())
    packages = session.scalars(stmt).all()
    return [PackageResponse.model_validate(p) for p in packages]


# Endpoint: GET /package/{package_id}/subscribers — Package_router.get_package_subscribers
# Việc làm: Chi tiết gói + danh sách chủ trọ đang dùng gói (subscription ACTIVE).
def get_package_subscribers(session: Session, package_id: UUID) -> Optional[dict]:
    pkg = session.get(Package, package_id)
    if not pkg:
        return None

    rows = session.execute(
        select(Subscription, User)
        .join(User, User.id == Subscription.landlordId)
        .where(
            Subscription.packageId == package_id,
            Subscription.status == "ACTIVE",
        )
        .order_by(Subscription.endDate.asc())
    ).all()

    subscribers = []
    for subscription, user in rows:
        end_date = subscription.endDate
        now = datetime.now(end_date.tzinfo) if end_date.tzinfo else datetime.now() # now cùng loại múi giờ với end_date (aware/naive) để phép trừ bên dưới hợp lệ
        subscribers.append(
            {
                "landlordId": user.id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "userStatus": user.status,
                "startDate": subscription.startDate,
                "endDate": end_date,
                "daysLeft": max((end_date - now).days, 0),
                "autoRenew": subscription.autoRenew,
            }
        )
    return {
        "package": {
            "id": pkg.id,
            "name": pkg.name,
            "price": pkg.price,
            "durationDays": pkg.durationDays,
            "maxHouses": pkg.maxHouses,
            "maxRooms": pkg.maxRooms,
            "description": pkg.description,
        },
        "total": len(subscribers),
        "subscribers": subscribers,
    }


# Endpoint: POST /package/add — Package_router.add_a_package
# Việc làm: Thêm gói dịch vụ mới (admin).
def add_package(session: Session, package_create: PackageCreate) -> PackageResponse:
    pkg = Package(**package_create.model_dump())
    session.add(pkg)
    session.commit()
    session.refresh(pkg)
    return PackageResponse.model_validate(pkg)


# Endpoint: PUT /package/{package_id} — Package_router.update_package
# Việc làm: Cập nhật gói dịch vụ.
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


# Endpoint: DELETE /package/{package_id} — Package_router.delete_package
# Việc làm: Xoá gói dịch vụ.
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