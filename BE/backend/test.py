# test_connect.py
from src.config.database import engine
from sqlmodel import Session, text

with Session(engine) as session:
    result = session.exec(text('SELECT COUNT(*) FROM "User";')).first()
    print(f"✅ Kết nối OK. Có {result[0]} user trong DB")