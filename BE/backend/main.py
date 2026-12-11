import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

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

app = FastAPI(
    title="TroHub API",
    debug=os.getenv("DEBUG", "false").lower() == "true",
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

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