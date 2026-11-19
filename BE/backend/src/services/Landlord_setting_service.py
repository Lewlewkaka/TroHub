from uuid import UUID
from decimal import Decimal

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from src.models.House import House
from src.models.Landlord_setting import LandlordSetting
from src.models.Service import Service
from src.models.User import User
from src.schema.landlord_setting import LandlordSettingUpdate

DEFAULT_SETTING = {
    "systemName": "",
    "hotline": "",
    "address": "",
    "curfewTime": "23:00",
    "rules": "",
    "electricityPrice": Decimal("3500"),
    "waterPrice": Decimal("25000"),
    "waterType": "cubic",
    "cutoffDate": 25,
    "dueDate": 5,
    "lateFeeDaily": Decimal("10000"),
    "qrTransferPrefix": "TIEN TRO",
}


def _to_dict(setting: LandlordSetting) -> dict:
    return {
        "landlordId": setting.landlordId,
        "systemName": setting.systemName,
        "hostName": setting.hostName,
        "hotline": setting.hotline,
        "email": setting.email,
        "address": setting.address,
        "curfewTime": setting.curfewTime,
        "rules": setting.rules,
        "electricityPrice": setting.electricityPrice,
        "waterPrice": setting.waterPrice,
        "waterType": setting.waterType,
        "cutoffDate": setting.cutoffDate,
        "dueDate": setting.dueDate,
        "lateFeeDaily": setting.lateFeeDaily,
        "qrTransferPrefix": setting.qrTransferPrefix,
        "updatedAt": setting.updatedAt,
    }


def get_setting(session: Session, landlord_id: UUID) -> dict:
    user = session.get(User, landlord_id)
    if user is None:
        raise ValueError("Không tìm thấy tài khoản chủ trọ")

    setting = session.scalar(
        select(LandlordSetting).where(LandlordSetting.landlordId == landlord_id)
    )
    if setting is None:
        return {
            **DEFAULT_SETTING,
            "landlordId": user.id,
            "hostName": user.name,
            "email": user.email,
            "hotline": user.phone or "",
            "updatedAt": None,
        }
    return _to_dict(setting)


def save_setting(
    session: Session, landlord_id: UUID, payload: LandlordSettingUpdate
) -> dict:
    data = payload.model_dump(exclude_unset=True)

    for field in ("electricityPrice", "waterPrice", "lateFeeDaily"):
        value = data.get(field)
        if value is not None and value < 0:
            raise ValueError("Đơn giá không được âm")

    setting = session.scalar(
        select(LandlordSetting).where(LandlordSetting.landlordId == landlord_id)
    )
    if setting is None:
        setting = LandlordSetting(landlordId=landlord_id, **data)
        session.add(setting)
    else:
        for field, value in data.items():
            setattr(setting, field, value)

    _update_service_prices(session, landlord_id, data)

    session.commit()
    session.refresh(setting)
    return _to_dict(setting)


def _update_service_prices(session: Session, landlord_id: UUID, data: dict):
    house_ids = session.scalars(
        select(House.id).where(House.landlord_id == landlord_id)
    ).all()
    if not house_ids:
        return

    electricity_price = data.get("electricityPrice")
    if electricity_price is not None:
        session.execute(
            update(Service)
            .where(Service.houseId.in_(house_ids), Service.name == "Điện")
            .values(price=electricity_price)
        )

    water_price = data.get("waterPrice")
    if water_price is not None:
        session.execute(
            update(Service)
            .where(Service.houseId.in_(house_ids), Service.name == "Nước")
            .values(price=water_price)
        )
