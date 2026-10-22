from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session
from src.models.SystemConfig import SystemConfig
from src.models.PaymentAccount import PaymentAccount
from src.schema.payment_account import PaymentAccountCreate
from src.schema.system_config import SystemConfigCreate


def get_system_config(session: Session):
    return session.scalars(select(SystemConfig).limit(1)).first()


def update_system_config(session: Session, data: SystemConfigCreate):
    config = session.scalars(select(SystemConfig).limit(1)).first()
    if not config:
        new_config = SystemConfig(**data.model_dump())
        session.add(new_config)
        session.commit()
        session.refresh(new_config)
        return new_config

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(config, key, value)
    session.commit()
    session.refresh(config)
    return config


def get_payment_account(session: Session, user_id: UUID):
    """Lấy STK của user hiện tại (admin hoặc landlord)"""
    return session.scalars(
        select(PaymentAccount).where(PaymentAccount.userId == user_id)
    ).first()


def upsert_payment_account(session: Session, user_id: UUID, data: PaymentAccountCreate):
    """Tạo mới nếu chưa có, update nếu đã có"""
    account = session.scalars(
        select(PaymentAccount).where(PaymentAccount.userId == user_id)
    ).first()

    if not account:
        account = PaymentAccount(**data.model_dump(), userId=user_id)
        session.add(account)
    else:
        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(account, key, value)

    session.commit()
    session.refresh(account)
    return account