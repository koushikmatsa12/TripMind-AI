"""System Health Check Endpoint."""
from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.config import settings
from app.core.database import db_manager, get_database
from app.schemas.common import APIResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=APIResponse[dict])
async def health_check():
    db_status = await db_manager.health_check()
    overall_status = "healthy" if db_status.get("connected") else "unhealthy"

    return APIResponse(
        data={
            "status": overall_status,
            "version": settings.VERSION,
            "environment": settings.ENVIRONMENT,
            "database": db_status
        },
        message="System health check"
    )

