import argparse

from sqlalchemy import select

from src.config.database import SessionLocal
from src.models.House import House
from src.models.Landlord_setting import LandlordSetting
from src.models.User import User

CURFEW_TIMES = ("22:00", "22:30", "23:00", "23:30")

RULES = (
    "Không nuôi thú cưng. Giữ yên tĩnh sau 22h. Đóng tiền trọ trước ngày 10 hàng tháng. Khách đến chơi phải báo trước cho chủ trọ.",
    "Giữ gìn vệ sinh chung, không xả rác ra hành lang. Không gây ồn sau 22h. Sử dụng điện nước tiết kiệm. Đóng tiền đúng hạn.",
    "Không tự ý sửa chữa, thay đổi kết cấu phòng. Không nuôi thú cưng. Giữ yên tĩnh sau 22h. Xuất trình giấy tờ khi đăng ký tạm trú.",
    "Tôn trọng không gian chung, giữ yên tĩnh sau 22h. Không hút thuốc trong phòng. Đóng tiền trọ trước ngày 10 hàng tháng.",
)

FALLBACK_ADDRESS = "Ninh Kiều, Cần Thơ"


def resolve_values(setting, user, house_address, index):
    setting = setting or LandlordSetting()
    return {
        "systemName": setting.systemName or f"{user.name} - Quản lý trọ",
        "hostName": setting.hostName or user.name,
        "hotline": setting.hotline or user.phone or "",
        "email": setting.email or user.email,
        "address": setting.address or house_address or FALLBACK_ADDRESS,
        "curfewTime": setting.curfewTime
        or CURFEW_TIMES[index % len(CURFEW_TIMES)],
        "rules": setting.rules or RULES[index % len(RULES)],
        "qrTransferPrefix": setting.qrTransferPrefix or "TIEN TRO",
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()

    session = SessionLocal()
    landlords = session.scalars(
        select(User).where(User.role == "LANDLORD").order_by(User.createdAt)
    ).all()

    created = 0
    updated = 0

    for index, user in enumerate(landlords):
        setting = session.scalar(
            select(LandlordSetting).where(LandlordSetting.landlordId == user.id)
        )
        house = session.scalar(
            select(House)
            .where(House.landlord_id == user.id)
            .order_by(House.createdAt)
        )
        values = resolve_values(setting, user, house.address if house else None, index)

        if setting is None:
            session.add(
                LandlordSetting(
                    landlordId=user.id,
                    electricityPrice=3500,
                    waterPrice=25000,
                    waterType="cubic",
                    cutoffDate=25,
                    dueDate=5,
                    lateFeeDaily=10000,
                    **values,
                )
            )
            created += 1
            print(f"[TẠO] {user.name}: {values['systemName']}")
            continue

        changed = False
        for field, value in values.items():
            if getattr(setting, field) != value:
                setattr(setting, field, value)
                changed = True
        if changed:
            updated += 1
            print(f"[CẬP NHẬT] {user.name}")

    print(f"\nTạo mới: {created} | Cập nhật: {updated} | Tổng landlord: {len(landlords)}")

    if args.apply:
        session.commit()
        print("Đã ghi vào DB.")
    else:
        session.rollback()
        print("Chưa ghi DB. Chạy lại với --apply để áp dụng.")

    session.close()


if __name__ == "__main__":
    main()
