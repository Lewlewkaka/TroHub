from uuid import UUID
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.Landlord_setting import LandlordSetting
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


# Endpoint: GET /settings/me — Landlord_setting_router.get_my_setting
# Việc làm: Lấy cấu hình chủ trọ (giá điện/nước, hạn chốt, hạn trả, phí trễ...), trả default nếu chưa có.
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


# Endpoint: PUT /settings/me — Landlord_setting_router.update_my_setting
# Việc làm: Lưu/cập nhật cấu hình chủ trọ, validate số không âm.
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

    session.commit()
    session.refresh(setting)
    return _to_dict(setting)
