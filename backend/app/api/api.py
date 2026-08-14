from fastapi import APIRouter
from app.api.endpoints import assessment, decision, ai, stress

api_router = APIRouter()
api_router.include_router(assessment.router, prefix="/assessment", tags=["assessment"])
api_router.include_router(decision.router, prefix="/decision", tags=["decision"])
api_router.include_router(ai.router, prefix="/decision", tags=["ai"])
api_router.include_router(stress.router, prefix="/stress", tags=["stress"])
