"""Seed một số tài khoản khách thuê ở ghép (co-tenant) cho dữ liệu demo.

Mỗi tài khoản được thêm vào hợp đồng đang hiệu lực với vai trò người ở ghép
(isMainTenant = False), tôn trọng sức chứa của phòng và không đụng tới người
thuê chính. Mật khẩu đăng nhập demo của tất cả tài khoản là: 123456

    python -m scripts.seed_cotenants            # xem trước
    python -m scripts.seed_cotenants --apply    # ghi DB
"""

from __future__ import annotations

import argparse
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.auth.security import hash_password
from src.config.database import SessionLocal
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.House import House
from src.models.Room import Room
from src.models.User import User

DEMO_PASSWORD = "123456"
SEED_NS = uuid.UUID("f3c6a5d2-6b1e-4c1a-9a7f-0d2e5b8c4a11")

CO_TENANTS = [
    {
        "email": "thu.cotenant@gmail.com",
        "name": "Lê Minh Thư",
        "phone": "0902222101",
        "house": "Nhà trọ Garden View",
        "room": "TG-07",
    },
    {
        "email": "bao.cotenant@gmail.com",
        "name": "Trần Quốc Bảo",
        "phone": "0902222102",
        "house": "Nhà trọ Garden View",
        "room": "TG-01",
    },
    {
        "email": "han.cotenant@gmail.com",
        "name": "Phạm Ngọc Hân",
        "phone": "0902222103",
        "house": "Nhà trọ Garden View",
        "room": "TG-02",
    },
    {
        "email": "nam.cotenant@gmail.com",
        "name": "Võ Hoàng Nam",
        "phone": "0902222104",
        "house": "Nhà trọ An Khánh Riverside",
        "room": "AK-101",
    },
    {
        "email": "ha.cotenant@gmail.com",
        "name": "Đặng Thu Hà",
        "phone": "0902222105",
        "house": "Nhà trọ An Khánh Riverside",
        "room": "AK-101",
    },
    {
        "email": "khoa.cotenant@gmail.com",
        "name": "Bùi Anh Khoa",
        "phone": "0902222106",
        "house": "Nhà trọ An Khánh Riverside",
        "room": "AK-201",
    },
]


def seed_user_id(email: str) -> uuid.UUID:
    return uuid.uuid5(SEED_NS, f"cotenant-user:{email}")


def find_active_contract(
    session: Session, house_name: str, room_name: str
) -> Optional[tuple[Contract, Room, House]]:
    row = session.execute(
        select(Contract, Room, House)
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            Contract.isActive.is_(True),
            House.name == house_name,
            Room.name == room_name,
        )
        .order_by(Contract.createdAt.desc())
    ).first()
    return (row[0], row[1], row[2]) if row else None


def has_other_active_contract(
    session: Session, tenant_id: uuid.UUID, except_contract_id: uuid.UUID
) -> bool:
    return (
        session.scalar(
            select(ContractTenant.contractId)
            .join(Contract, Contract.id == ContractTenant.contractId)
            .where(
                ContractTenant.tenantId == tenant_id,
                ContractTenant.contractId != except_contract_id,
                Contract.isActive.is_(True),
            )
            .limit(1)
        )
        is not None
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Ghi vào database")
    args = parser.parse_args()

    session = SessionLocal()
    now = datetime.now()
    try:
        created_users = 0
        created_links = 0
        skipped = 0

        for item in CO_TENANTS:
            found = find_active_contract(session, item["house"], item["room"])
            if found is None:
                print(
                    f"[SKIP] {item['email']} -> không tìm thấy hợp đồng hiệu lực "
                    f"phòng {item['room']} ({item['house']})"
                )
                skipped += 1
                continue

            contract, room, house = found
            user = session.scalar(select(User).where(User.email == item["email"]))
            if user is not None and user.id != seed_user_id(item["email"]):
                print(
                    f"[SKIP] {item['email']} đã tồn tại nhưng không phải user seed"
                )
                skipped += 1
                continue

            members = session.scalars(
                select(ContractTenant).where(
                    ContractTenant.contractId == contract.id
                )
            ).all()
            capacity = int(room.capacity or 0)
            already_member = user is not None and any(
                member.tenantId == user.id for member in members
            )

            if not already_member:
                if capacity > 0 and len(members) >= capacity:
                    print(
                        f"[SKIP] {item['email']} -> phòng {room.name} đã đủ "
                        f"sức chứa ({len(members)}/{capacity})"
                    )
                    skipped += 1
                    continue

                tenant_id = user.id if user is not None else seed_user_id(item["email"])
                if has_other_active_contract(session, tenant_id, contract.id):
                    print(
                        f"[SKIP] {item['email']} đang thuê phòng khác"
                    )
                    skipped += 1
                    continue

                if user is None:
                    user = User(
                        id=tenant_id,
                        email=item["email"],
                        password=hash_password(DEMO_PASSWORD),
                        name=item["name"],
                        role="TENANT",
                        status="ACTIVE",
                        phone=item["phone"],
                        createdAt=now,
                        updatedAt=now,
                    )
                    session.add(user)
                    session.flush()
                    created_users += 1

                session.add(
                    ContractTenant(
                        contractId=contract.id,
                        tenantId=user.id,
                        isMainTenant=False,
                    )
                )
                created_links += 1
                members.append(
                    ContractTenant(
                        contractId=contract.id,
                        tenantId=user.id,
                        isMainTenant=False,
                    )
                )

            action = "ĐÃ THÊM" if args.apply else "SẼ THÊM"
            if already_member:
                action = "ĐÃ CÓ"
            print(
                f"[{action}] {user.name if user else item['name']} "
                f"({item['email']} / {item['phone']}) -> {room.name} "
                f"- {house.name} ({len(members)}/{capacity or '∞'} người)"
            )

        if args.apply:
            session.commit()
            print(
                f"\nXong: tạo {created_users} tài khoản, thêm {created_links} "
                f"người ở ghép, bỏ qua {skipped}. Mật khẩu đăng nhập: {DEMO_PASSWORD}"
            )
        else:
            session.rollback()
            print("\nChạy lại với --apply để ghi vào database.")
    finally:
        session.close()


if __name__ == "__main__":
    main()
