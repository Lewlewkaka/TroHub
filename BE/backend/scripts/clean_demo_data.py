"""Dọn dẹp dữ liệu demo cho hợp lý hơn.

Các quy tắc:
1. Hợp đồng đã hết hạn (endDate trước tháng hiện tại) -> isActive = false.
2. Mỗi người thuê chỉ giữ 1 hợp đồng ACTIVE cho mỗi chủ trọ (hợp đồng mới nhất).
3. Tài khoản người thuê không còn ACTIVE (BANNED/SUSPENDED/PENDING)
   -> dừng toàn bộ hợp đồng.
4. Xoá hoá đơn "tương lai" (billingMonth > tháng hiện tại).
5. Xoá hoá đơn trước ngày bắt đầu hợp đồng / sau ngày kết thúc hợp đồng.
6. Với người thuê không còn ACTIVE: xoá hoá đơn từ tháng hiện tại trở đi.
7. Chuẩn hoá trạng thái phòng theo hợp đồng ACTIVE:
   có hợp đồng -> RENTED, không có -> EMPTY (không đụng MAINTENANCE).

Chạy thử: python scripts/clean_demo_data.py
Áp dụng: python scripts/clean_demo_data.py --apply
"""

import argparse
import json
import os
import tempfile
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from dotenv import load_dotenv
from sqlalchemy import delete, select, update

from src.config.database import SessionLocal
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.House import House
from src.models.Invoice import Invoice
from src.models.Room import Room
from src.models.User import User

MONTH = datetime.now().strftime("%Y-%m")
BACKUP_MODELS = (Contract, Invoice, Room)


def _jsonable(value):
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, (UUID, Decimal)):
        return str(value)
    return value


def backup_tables(session) -> str:
    folder = os.path.join(
        tempfile.gettempdir(), "opencode", f"nienluan_backup_{datetime.now():%Y%m%d_%H%M%S}"
    )
    os.makedirs(folder, exist_ok=True)
    for model in BACKUP_MODELS:
        rows = session.scalars(select(model)).all()
        data = [
            {c.name: _jsonable(getattr(row, c.key)) for c in model.__table__.columns}
            for row in rows
        ]
        with open(os.path.join(folder, f"{model.__tablename__}.json"), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    return folder


def month_of(value) -> str | None:
    return value.strftime("%Y-%m") if value else None


def main(apply: bool) -> None:
    session = SessionLocal()
    try:
        folder = backup_tables(session)
        print(f"Backup: {folder}")

        contracts = {c.id: c for c in session.scalars(select(Contract)).all()}
        active = {cid: c for cid, c in contracts.items() if c.isActive}
        rooms = {r.id: r for r in session.scalars(select(Room)).all()}
        houses = {h.id: h for h in session.scalars(select(House)).all()}
        users = {u.id: u for u in session.scalars(select(User)).all()}
        links = session.execute(
            select(ContractTenant.contractId, ContractTenant.tenantId)
        ).all()

        tenants_of: dict = {}
        for contract_id, tenant_id in links:
            tenants_of.setdefault(contract_id, []).append(tenant_id)

        def landlord_of(contract_id):
            room = rooms[contracts[contract_id].roomId]
            return houses[room.houseId].landlord_id

        def statuses_of(contract_id):
            return [users[t].status for t in tenants_of.get(contract_id, [])]

        # --- 1. Hợp đồng hết hạn nhưng vẫn ACTIVE ---
        deactivate = {
            cid for cid, c in active.items()
            if c.endDate is not None and month_of(c.endDate) < MONTH
        }
        print(f"[1] Hợp đồng hết hạn nhưng còn ACTIVE: {len(deactivate)}")

        # --- 2. Mỗi người thuê ACTIVE giữ 1 hợp đồng / chủ trọ (mới nhất) ---
        best: dict = {}
        for cid, c in active.items():
            if cid in deactivate:
                continue
            for tenant_id in tenants_of.get(cid, []):
                tenant = users[tenant_id]
                if tenant.role != "TENANT" or tenant.status != "ACTIVE":
                    continue
                key = (tenant_id, landlord_of(cid))
                current = best.get(key)
                if current is None or (c.createdAt, str(c.id)) > (
                    contracts[current].createdAt,
                    str(current),
                ):
                    best[key] = cid
        keep = set(best.values())

        # Hợp đồng chỉ có người thuê không còn ACTIVE -> dừng
        all_inactive = {
            cid for cid in active
            if cid not in deactivate
            and tenants_of.get(cid)
            and all(s != "ACTIVE" for s in statuses_of(cid))
        }
        deactivate |= all_inactive
        print(f"[2] Hợp đồng trùng của người thuê ACTIVE (bỏ): {len(set(active) - keep - deactivate)}")
        print(f"[3] Hợp đồng của tài khoản bị khoá/chờ duyệt (bỏ): {len(all_inactive)}")

        deactivate |= set(active) - keep
        to_deactivate = sorted(deactivate)

        # --- 4/5/6. Hoá đơn cần xoá ---
        invoices = session.scalars(select(Invoice)).all()
        delete_ids = []
        reason = {"future": 0, "before_start": 0, "after_end": 0, "inactive_tenant": 0}
        for inv in invoices:
            contract = contracts[inv.contractId]
            if inv.billingMonth > MONTH:
                reason["future"] += 1
            elif month_of(contract.startDate) and inv.billingMonth < month_of(contract.startDate):
                reason["before_start"] += 1
            elif contract.endDate is not None and inv.billingMonth > month_of(contract.endDate):
                reason["after_end"] += 1
            elif all(s != "ACTIVE" for s in statuses_of(contract.id)) and inv.billingMonth >= MONTH:
                reason["inactive_tenant"] += 1
            else:
                continue
            delete_ids.append(inv.id)
        print(f"[4] Hoá đơn tương lai: {reason['future']}")
        print(f"[5] Hoá đơn trước khi hợp đồng bắt đầu: {reason['before_start']}")
        print(f"[5] Hoá đơn sau khi hợp đồng kết thúc: {reason['after_end']}")
        print(f"[6] Hoá đơn mới của tài khoản bị khoá: {reason['inactive_tenant']}")
        print(f"    => Tổng hoá đơn xoá: {len(delete_ids)} / {len(invoices)}")

        # --- 7. Trạng thái phòng ---
        active_room_ids = {contracts[cid].roomId for cid in (set(active) - deactivate)}
        rent_rooms, free_rooms = [], []
        for room in rooms.values():
            if room.status in ("EMPTY", "RENTED"):
                if room.id in active_room_ids and room.status == "EMPTY":
                    rent_rooms.append(room.id)
                elif room.id not in active_room_ids and room.status == "RENTED":
                    free_rooms.append(room.id)
        print(f"[7] Phòng EMPTY có hợp đồng -> RENTED: {len(rent_rooms)}")
        print(f"[7] Phòng RENTED không còn hợp đồng -> EMPTY: {len(free_rooms)}")

        # --- 8. Tài khoản ACTIVE nhưng mất hết hợp đồng: mở lại hợp đồng mới nhất ---
        active_tenant_ids = {
            uid for uid, u in users.items()
            if u.role == "TENANT" and u.status == "ACTIVE"
        }
        covered = {
            tid for cid in (set(active) - deactivate) for tid in tenants_of.get(cid, [])
        }
        reactivate = []
        busy_rooms = set(active_room_ids)
        for tenant_id in sorted(active_tenant_ids - covered, key=str):
            candidates = [
                c for c in contracts.values()
                if not c.isActive
                and tenant_id in tenants_of.get(c.id, [])
                and (c.endDate is None or month_of(c.endDate) >= MONTH)
                and c.roomId not in busy_rooms
            ]
            if not candidates:
                continue
            chosen = max(candidates, key=lambda c: (c.createdAt, str(c.id)))
            reactivate.append(chosen.id)
            busy_rooms.add(chosen.roomId)
            rent_rooms.append(chosen.roomId)
        print(f"[8] Mở lại hợp đồng cho tài khoản ACTIVE bị mất hợp đồng: {len(reactivate)}")

        if not apply:
            print("\nDRY RUN - chưa thay đổi gì. Thêm --apply để áp dụng.")
            session.rollback()
            return

        if to_deactivate:
            session.execute(
                update(Contract)
                .where(Contract.id.in_(to_deactivate))
                .values(isActive=False)
            )
        if reactivate:
            session.execute(
                update(Contract)
                .where(Contract.id.in_(reactivate))
                .values(isActive=True)
            )
        if delete_ids:
            session.execute(delete(Invoice).where(Invoice.id.in_(delete_ids)))
        if rent_rooms:
            session.execute(
                update(Room).where(Room.id.in_(rent_rooms)).values(status="RENTED")
            )
        if free_rooms:
            session.execute(
                update(Room).where(Room.id.in_(free_rooms)).values(status="EMPTY")
            )
        session.commit()
        print("\nĐã áp dụng và commit.")
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    load_dotenv()
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    main(parser.parse_args().apply)
