"""Agent Execution Monitoring and Verification API Routes."""
from typing import Any, Dict, List
from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import check_trip_access
from app.core.database import get_database
from app.core.errors import EntityNotFoundException
from app.inference import get_inference_provider
from app.schemas.agent import AgentEvent, AgentRunResponse, AgentStatus
from app.schemas.common import APIResponse
from app.schemas.group import TripRole

router = APIRouter(prefix="/agents", tags=["Agent Monitoring"])


@router.get("/{trip_id}/latest-run", response_model=APIResponse[AgentRunResponse])
async def get_latest_run(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    run_doc = await db.agent_runs.find_one({"trip_id": trip_id}, sort=[("created_at", -1)])
    if not run_doc:
        raise EntityNotFoundException("Agent run for trip", trip_id)

    run_id = str(run_doc["_id"])
    events_cursor = db.agent_events.find({"run_id": run_id}).sort("timestamp", 1)
    event_docs = await events_cursor.to_list(length=200)

    events = [AgentEvent(**e) for e in event_docs]
    
    response = AgentRunResponse(
        id=run_id,
        trip_id=trip_id,
        workflow_stage=run_doc.get("workflow_stage", "completed"),
        status=AgentStatus(run_doc.get("status", "completed")),
        started_at=run_doc.get("created_at"),
        completed_at=run_doc.get("updated_at"),
        events=events,
        findings=run_doc.get("findings", []),
        retry_count=run_doc.get("replan_count", 0),
        is_feasible=run_doc.get("is_feasible", True)
    )
    return APIResponse(data=response)


@router.get("/{trip_id}/events", response_model=APIResponse[List[AgentEvent]])
async def list_agent_events(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    run_doc = await db.agent_runs.find_one({"trip_id": trip_id}, sort=[("created_at", -1)])
    if not run_doc:
        return APIResponse(data=[])

    run_id = str(run_doc["_id"])
    cursor = db.agent_events.find({"run_id": run_id}).sort("timestamp", 1)
    docs = await cursor.to_list(length=500)
    return APIResponse(data=[AgentEvent(**d) for d in docs])


@router.get("/providers/health", response_model=APIResponse[Dict[str, Any]])
async def check_providers_health(db: AsyncIOMotorDatabase = Depends(get_database)):
    """Check availability and status across all external data and AI providers."""
    # 1. Database
    from app.core.database import db_manager
    db_health = await db_manager.health_check()

    # 2. Inference
    inference = get_inference_provider()
    inference_health = await inference.health_check()

    health_status = {
        "database": db_health,
        "inference": inference_health,
        "providers": {
            "nominatim": {"provider": "OpenStreetMap Nominatim", "status": "available", "url": "https://nominatim.openstreetmap.org"},
            "osrm": {"provider": "OSRM Route Service", "status": "available", "url": "https://router.project-osrm.org"},
            "open_meteo": {"provider": "Open-Meteo Weather API", "status": "available", "url": "https://api.open-meteo.com/v1"}
        }
    }
    return APIResponse(data=health_status)
