import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from src.config.database import SessionLocal
from src.services import Landlord_freeze_service

from src.router import Payment_account_router
from src.router import Room_router 
from src.router import Upload_router
from src.router import (
    auth_router,
    user_router,
    admin_router,
    landlord_router,
    user_manage_router,
    System_router,
    Notify_router,
    Package_router,
    Ticket_router,
    House_router,
    Contract_router,
    Invoice_router,
    Service_router,
    Subscription_router,
    Service_registration_router,
    Meter_reading_router,
    Landlord_setting_router,
    CashFlow_router,
    Review_router,
)


load_dotenv()

# 🔥 ĐỊNH NGHĨA LIFESPAN (Thay thế @app.on_event)
@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- CODE CHẠY KHI SERVER KHỞI ĐỘNG ---
    print("🚀 Đang khởi động Server...")
    try:
        # 1. Đảm bảo Enum có đủ giá trị
        Landlord_freeze_service.ensure_room_status_enum()
        Subscription_router.ensure_subscription_payment_proof_column()
        
        # 2. Chạy đồng bộ đóng băng phòng
        with SessionLocal() as session:
            summary = Landlord_freeze_service.sync_all_landlords(session)
            print(f"[freeze] startup sync: {summary}")
    except Exception as e:
        # Bọc try/except để nếu lỗi DB thì server vẫn bật lên được (chỉ in log)
        print(f"⚠️ Cảnh báo: Lỗi khi đồng bộ đóng băng lúc khởi động: {e}")

    yield # Lúc này server bắt đầu nhận request
    
    # --- CODE CHẠY KHI SERVER TẮT ---
    print("🛑 Server đang tắt...")


app = FastAPI(
    title="TroHub API",
    debug=os.getenv("DEBUG", "false").lower() == "true",
    lifespan=lifespan, # ⬅️ Gắn lifespan vào đây
)

# Cấu hình thư mục uploads
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Cấu hình CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router.router)
app.include_router(user_router.User_router)
app.include_router(admin_router.router)
app.include_router(landlord_router.router)
app.include_router(user_manage_router.router)
app.include_router(System_router.router)     
app.include_router(Payment_account_router.router)  
app.include_router(Notify_router.router) 
app.include_router(Room_router.router)  
app.include_router(Upload_router.router)
app.include_router(Package_router.router)  
app.include_router(Ticket_router.router)
app.include_router(House_router.router)
app.include_router(Contract_router.router)
app.include_router(Invoice_router.router)
app.include_router(Service_router.router)
app.include_router(Subscription_router.router)
app.include_router(Service_registration_router.router)
app.include_router(Meter_reading_router.router)
app.include_router(Landlord_setting_router.router)
app.include_router(CashFlow_router.router)
app.include_router(Review_router.router)


@app.get("/")
def root():
    return {"message": "TroHub API is running"}