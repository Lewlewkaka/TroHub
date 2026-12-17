from uuid import UUID
from sqlalchemy import select, insert, update
from sqlalchemy.orm import Session
from src.models.SystemConfig import SystemConfig
from src.models.PaymentAccount import PaymentAccount
from src.schema.payment_account import PaymentAccountCreate
from src.schema.system_config import SystemConfigCreate


# Endpoint: GET /admin/config/system — System_router.get_system_config
# Việc làm: Lấy cấu hình hệ thống (bản ghi SystemConfig đầu tiên).
def get_system_config(session: Session):
    stmt = select(SystemConfig).limit(1)
    return session.execute(stmt).scalar_one_or_none()


# Endpoint: PUT /admin/config/system — System_router.update_system_config
# Việc làm: Cập nhật cấu hình hệ thống (admin).
def update_system_config(session: Session, data: SystemConfigCreate):
    config = get_system_config(session)
    update_data = data.model_dump(exclude_unset=True)

    try:
        if not config:

            stmt = (
                insert(SystemConfig)
                .values(**update_data)
                .returning(SystemConfig)
            )
        else:

            stmt = (
                update(SystemConfig)
                .where(SystemConfig.id == config.id)
                .values(**update_data)
                .returning(SystemConfig)
            )

        result = session.execute(stmt).scalar_one()
        session.commit()
        return result
    except Exception as e:
        session.rollback()
        raise e


# Endpoint: GET /config/payment-account — Payment_account_router.get_payment_account
# Việc làm: Lấy tài khoản nhận tiền của user (ưu tiên bản ACTIVE mới nhất).
def get_payment_account(session: Session, user_id: UUID):
    # DB có thể chứa nhiều bản ghi trùng userId (dữ liệu cũ), ưu tiên bản đang
    # hoạt động và mới cập nhật nhất thay vì làm API trả 500.
    stmt = (
        select(PaymentAccount)
        .where(PaymentAccount.userId == user_id)
        .order_by(PaymentAccount.isActive.desc(), PaymentAccount.updatedAt.desc())
        .limit(1)
    )
    return session.execute(stmt).scalars().first()


# Endpoint: PUT /config/payment-account — Payment_account_router.update_payment_account
# Việc làm: Tạo/cập nhật tài khoản nhận tiền của user.
def upsert_payment_account(session: Session, user_id: UUID, data: PaymentAccountCreate):
    account = get_payment_account(session, user_id)
    update_data = data.model_dump(exclude_unset=True)

    try:
        if not account:

            stmt = (
                insert(PaymentAccount)
                .values(**update_data, userId=user_id)
                .returning(PaymentAccount)
            )
        else:

            stmt = (
                update(PaymentAccount)
                .where(PaymentAccount.id == account.id)
                .values(**update_data)
                .returning(PaymentAccount)
            )

        result = session.execute(stmt).scalar_one()
        session.commit()
        return result
    except Exception as e:
        session.rollback()
        raise e