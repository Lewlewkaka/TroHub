"""Thêm chi phí vận hành (tiền ra) cho 2 tài khoản admin để cashflow nhìn thật.

Chỉ ghi DB, không sửa code ứng dụng.

    python -m scripts.seed_admin_expenses            # xem trước
    python -m scripts.seed_admin_expenses --apply    # ghi DB
    python -m scripts.seed_admin_expenses --apply --reset
"""

from __future__ import annotations

import argparse
import os
import random
import sys
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from dotenv import load_dotenv
from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from src.models.Expense import Expense
from src.models.House import House
from src.models.Room import Room
from src.models.User import User

VN_TZ = timezone(timedelta(hours=7))
NS = uuid.uuid5(uuid.NAMESPACE_URL, "trohub-admin-expenses-v1")
SEED_PREFIX = "admin-expense"
JOKE_EXPENSE_ID = uuid.UUID("f1d47cbf-e3aa-47c8-9125-a5721e3fcc6a")
MONTHS = [f"2026-{m:02d}" for m in range(1, 13)]
MONTH_NUM = {m: int(m[5:]) for m in MONTHS}


def money(value) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"))


def seed_id(email: str, month: str, slug: str) -> uuid.UUID:
    return uuid.uuid5(NS, f"{SEED_PREFIX}:{email}:{month}:{slug}")


def expense_date(month: str, day: int) -> datetime:
    return datetime(int(month[:4]), int(month[5:]), day, 10, 30, tzinfo=VN_TZ)


def build_rows() -> list[dict]:
    rnd = random.Random(20261210)
    rows: list[dict] = []

    def add(email: str, month: str, slug: str, title: str, amount, category: str, payee: str):
        day = rnd.randint(3, 28)
        if month == "2026-12":
            day = rnd.randint(1, 9)
        date = expense_date(month, day)
        rows.append({
            "id": seed_id(email, month, slug),
            "landlordId": email,  # thay bằng UUID thật khi insert
            "title": title,
            "amount": money(amount),
            "category": category,
            "expenseDate": date,
            "createdAt": date,
            "payeeName": payee,
            "roomId": None,
        })

    # admin@trohub.vn - chi phí mặt bằng, nhân sự, kế toán
    a1 = "admin@trohub.vn"
    for month in MONTHS:
        m = MONTH_NUM[month]
        add(a1, month, "office", f"Thuê văn phòng tháng {m}", 6_000_000, "OPERATION", "Công ty BĐS An Phú")
        add(a1, month, "cskh", f"Lương nhân viên CSKH tháng {m}", 4_000_000, "OPERATION", "Lê Thị Chăm")
        add(a1, month, "gateway", f"Phí cổng thanh toán tháng {m}", 400_000, "OPERATION", "VNPay")
        if m in (1, 4, 7, 10):
            add(a1, month, "accounting", f"Phí kế toán quý {m}", 2_000_000, "OPERATION", "Công ty Kế toán Tín Việt")
        if m in (1, 7):
            add(a1, month, "domain", "Gia hạn domain & SSL", 1_500_000, "UTILITY", "Namecheap")

    # admin2@trohub.vn - hạ tầng, marketing, dev
    a2 = "admin2@trohub.vn"
    for month in MONTHS:
        m = MONTH_NUM[month]
        add(a2, month, "server", f"Thuê server/VPS tháng {m}", 2_800_000, "UTILITY", "DigitalOcean")
        add(a2, month, "ads", f"Chạy quảng cáo tháng {m}", 2_500_000, "MARKETING", "Google Ads")
        add(a2, month, "office-utility", f"Điện nước văn phòng tháng {m}", 1_200_000, "UTILITY", "Điện lực Cần Thơ")
        add(a2, month, "dev", f"Lương dev part-time tháng {m}", 3_500_000, "OPERATION", "Nguyễn Văn Code")
        add(a2, month, "gateway", f"Phí cổng thanh toán tháng {m}", 400_000, "OPERATION", "VNPay")
    add(a2, "2026-03", "equipment", "Mua thiết bị văn phòng", 12_000_000, "OTHER", "Công ty Tin học Sao Mai")
    add(a2, "2026-08", "team-building", "Team building công ty", 8_000_000, "OTHER", "Nhà hàng Hương Sen")

    return rows


def reset_seeded(session: Session) -> None:
    ids = [row["id"] for row in build_rows()]
    session.execute(text('delete from "Expense" where id = any(:ids)'), {"ids": ids})
    session.commit()
    print(f"Đã xoá {len(ids)} chi phí admin đã seed trước đó.")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Ghi vào database")
    parser.add_argument("--reset", action="store_true", help="Xoá các chi phí admin đã seed rồi seed lại")
    parser.add_argument("--keep-joke", action="store_true", help="Giữ lại chi phí test 'Mua RTX 5090'")
    args = parser.parse_args()

    load_dotenv()
    engine = create_engine(os.getenv("DATABASE_URL").strip())
    session = Session(engine)
    try:
        users = {
            u.email: u.id
            for u in session.scalars(
                select(User).where(User.email.in_(["admin@trohub.vn", "admin2@trohub.vn"]))
            ).all()
        }
        missing = [e for e in ("admin@trohub.vn", "admin2@trohub.vn") if e not in users]
        if missing:
            raise SystemExit(f"Không tìm thấy admin: {missing}")

        rows = build_rows()
        existing_ids = set(
            session.scalars(
                select(Expense.id).where(Expense.id.in_([r["id"] for r in rows]))
            ).all()
        )
        if existing_ids:
            if not args.reset:
                print("Chi phí admin đã seed trước đó. Dùng --reset để xoá và seed lại.")
                sys.exit(0)
            reset_seeded(session)

        for row in rows:
            row["landlordId"] = users[row["landlordId"]]

        for email, uid in users.items():
            total = sum(r["amount"] for r in rows if r["landlordId"] == uid)
            count = sum(1 for r in rows if r["landlordId"] == uid)
            print(f"  {email}: {count} chi phí | tổng {total:,.0f} đ")

        if not args.apply:
            print(f"\nDRY RUN - {len(rows)} chi phí, chưa ghi gì. Thêm --apply để ghi DB.")
            return

        with session.begin_nested():
            session.bulk_insert_mappings(Expense, rows)

        removed_joke = False
        if not args.keep_joke:
            joke = session.get(Expense, JOKE_EXPENSE_ID)
            if joke is not None:
                session.delete(joke)
                removed_joke = True
        session.commit()

        print(f"\nĐã thêm {len(rows)} chi phí admin.")
        if removed_joke:
            print("Đã bỏ chi phí test 'Mua RTX 5090' 200.000.000 đ (nhìn không thật).")
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


if __name__ == "__main__":
    main()
