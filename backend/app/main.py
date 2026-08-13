from fastapi import FastAPI
import os
from fastapi.middleware.cors import CORSMiddleware
from app.api.api import api_router
from app.core.database import engine, Base

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FinSight API",
    description="Backend API for the FinSight financial decision support platform",
    version="1.0.0"
)

# Configure CORS
cors_origins_str = os.getenv("BACKEND_CORS_ORIGINS", "http://localhost:3000")
origins = [origin.strip() for origin in cors_origins_str.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "FinSight API is running"}
