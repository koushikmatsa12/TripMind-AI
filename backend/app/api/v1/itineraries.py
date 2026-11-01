"""Itinerary Management and Multi-Agent Generation API Routes."""
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, Query, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.agents.critic import CriticAgent
from app.agents.orchestrator import TripOrchestrator
from app.api.deps import check_trip_access, get_current_user, require_trip_editor
from app.core.database import get_database
from app.core.errors import EntityNotFoundException, TripMindException
from app.schemas.common import APIResponse
from app.schemas.group import TripRole
from app.schemas.itinerary import (
    DayPlan,
    ItineraryActivity,
    ItineraryActivityUpdateRequest,
    ItineraryReorderRequest,
    ItineraryResponse,
    ValidationFinding
)
from app.schemas.trip import TripCreate, TripStatus
from app.services.external.osrm import OSRMClient

router = APIRouter(prefix="/itineraries", tags=["Itineraries"])


def doc_to_itinerary_response(doc: dict) -> ItineraryResponse:
    doc["id"] = str(doc["_id"])
    return ItineraryResponse(**doc)


@router.post("/{trip_id}/generate", response_model=APIResponse[ItineraryResponse], status_code=status.HTTP_201_CREATED)
async def generate_itinerary(
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Trigger the multi-agent orchestrator to plan, optimize, and verify a complete trip itinerary."""
    trip_id = str(trip["_id"])
    
    # Reconstruct TripCreate model from stored document
    trip_spec = TripCreate(**trip)

    orchestrator = TripOrchestrator(db)
    state = await orchestrator.run(trip_id=trip_id, trip_spec=trip_spec)

    # Determine version number
    last_itinerary = await db.itineraries.find_one({"trip_id": trip_id}, sort=[("version", -1)])
    next_version = (last_itinerary.get("version", 0) + 1) if last_itinerary else 1

    total_cost = 0.0
    if state.budget_analysis:
        total_cost = state.budget_analysis.total_estimated_cost
    else:
        total_cost = sum(d.estimated_day_cost for d in state.days)

    now = datetime.now(timezone.utc)
    itinerary_doc = {
        "trip_id": trip_id,
        "version": next_version,
        "title": f"Itinerary v{next_version} for {trip['title']}",
        "summary": f"{len(state.days)}-day customized trip covering {len(trip_spec.destinations)} destination(s) with {sum(len(d.activities) for d in state.days)} stops.",
        "total_cost": round(total_cost, 2),
        "currency": trip_spec.currency,
        "days": [d.model_dump(mode="json") for d in state.days],
        "accommodation_options": [a.model_dump(mode="json") for a in state.accommodation_options],
        "transport_options": [t.model_dump(mode="json") for t in state.transport_options],
        "validation_findings": [f.model_dump(mode="json") for f in state.validation_findings],
        "is_feasible": state.is_feasible,
        "created_at": now,
        "updated_at": now
    }

    result = await db.itineraries.insert_one(itinerary_doc)
    itinerary_id = str(result.inserted_id)
    itinerary_doc["_id"] = itinerary_id

    # Update trip status to ACTIVE or UPCOMING and set current_itinerary_id
    try:
        t_q = {"_id": ObjectId(trip_id)}
    except Exception:
        t_q = {"_id": trip_id}

    await db.trips.update_one(
        t_q,
        {"$set": {
            "current_itinerary_id": itinerary_id,
            "status": TripStatus.UPCOMING.value,
            "updated_at": now
        }}
    )

    # Store cost estimates
    if state.budget_analysis:
        await db.cost_estimates.update_one(
            {"trip_id": trip_id},
            {"$set": state.budget_analysis.model_dump(mode="json"), "$setOnInsert": {"created_at": now}},
            upsert=True
        )

    return APIResponse(
        data=doc_to_itinerary_response(itinerary_doc),
        message=f"Itinerary generated successfully (Version {next_version})"
    )


@router.get("/{trip_id}", response_model=APIResponse[ItineraryResponse])
async def get_current_itinerary(
    version: Optional[int] = Query(None, description="Optional specific version"),
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    query = {"trip_id": trip_id}
    if version:
        query["version"] = version
        doc = await db.itineraries.find_one(query)
    else:
        # Latest version
        doc = await db.itineraries.find_one(query, sort=[("version", -1)])

    if not doc:
        raise EntityNotFoundException("Itinerary for trip", trip_id)

    return APIResponse(data=doc_to_itinerary_response(doc))


@router.patch("/{trip_id}/reorder", response_model=APIResponse[ItineraryResponse])
async def reorder_activities(
    req: ItineraryReorderRequest,
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Reorder stops for a specific day and recalculate transit routes."""
    trip_id = str(trip["_id"])
    doc = await db.itineraries.find_one({"trip_id": trip_id}, sort=[("version", -1)])
    if not doc:
        raise EntityNotFoundException("Itinerary", trip_id)

    day_idx = req.day_number - 1
    days = doc.get("days", [])
    if not (0 <= day_idx < len(days)):
        raise TripMindException(detail="Invalid day number", code="INVALID_DAY")

    day_dict = days[day_idx]
    activity_map = {a["id"]: a for a in day_dict.get("activities", [])}

    # Re-sequence according to request
    reordered_acts = []
    for aid in req.activity_ids:
        if aid in activity_map:
            reordered_acts.append(activity_map[aid])

    # Re-assign times sequentially
    curr_hour = 9
    curr_min = 30
    for act in reordered_acts:
        act["start_time"] = f"{curr_hour:02d}:{curr_min:02d}"
        dur = act.get("duration_minutes", 60)
        end_mins = curr_hour * 60 + curr_min + dur
        act["end_time"] = f"{end_mins // 60:02d}:{end_mins % 60:02d}"
        next_start = end_mins + 25
        curr_hour = next_start // 60
        curr_min = next_start % 60

    day_dict["activities"] = reordered_acts

    # Recompute route legs between consecutive stops
    osrm = OSRMClient()
    new_legs = []
    total_sec = 0.0
    total_dist = 0.0
    for i in range(len(reordered_acts) - 1):
        a1 = reordered_acts[i]
        a2 = reordered_acts[i + 1]
        leg = await osrm.get_route(
            origin=(a1["location"]["lat"], a1["location"]["lng"]),
            destination=(a2["location"]["lat"], a2["location"]["lng"]),
            mode="driving",
            origin_name=a1["title"],
            dest_name=a2["title"]
        )
        new_legs.append(leg.model_dump())
        total_sec += leg.duration_seconds
        total_dist += leg.distance_meters

    day_dict["legs"] = new_legs
    day_dict["total_travel_time_seconds"] = round(total_sec, 1)
    day_dict["total_travel_distance_meters"] = round(total_dist, 1)
    days[day_idx] = day_dict

    now = datetime.now(timezone.utc)
    await db.itineraries.update_one(
        {"_id": doc["_id"]},
        {"$set": {"days": days, "updated_at": now}}
    )
    updated = await db.itineraries.find_one({"_id": doc["_id"]})
    return APIResponse(data=doc_to_itinerary_response(updated), message="Activities reordered successfully")


@router.patch("/{trip_id}/activities/{activity_id}", response_model=APIResponse[ItineraryResponse])
async def update_activity(
    activity_id: str,
    req: ItineraryActivityUpdateRequest,
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Edit individual activity details (duration, times, cost, notes)."""
    trip_id = str(trip["_id"])
    doc = await db.itineraries.find_one({"trip_id": trip_id}, sort=[("version", -1)])
    if not doc:
        raise EntityNotFoundException("Itinerary", trip_id)

    found = False
    days = doc.get("days", [])
    for day in days:
        for act in day.get("activities", []):
            if act["id"] == activity_id:
                if req.title is not None:
                    act["title"] = req.title
                if req.start_time is not None:
                    act["start_time"] = req.start_time
                if req.end_time is not None:
                    act["end_time"] = req.end_time
                if req.duration_minutes is not None:
                    act["duration_minutes"] = req.duration_minutes
                if req.cost_amount is not None:
                    act["cost_amount"] = req.cost_amount
                if req.notes is not None:
                    act["notes"] = req.notes
                found = True
                break
        if found:
            day["estimated_day_cost"] = sum(a.get("cost_amount", 0.0) for a in day.get("activities", []))
            break

    if not found:
        raise EntityNotFoundException("Activity", activity_id)

    now = datetime.now(timezone.utc)
    await db.itineraries.update_one(
        {"_id": doc["_id"]},
        {"$set": {"days": days, "updated_at": now}}
    )
    updated = await db.itineraries.find_one({"_id": doc["_id"]})
    return APIResponse(data=doc_to_itinerary_response(updated), message="Activity updated")


@router.get("/{trip_id}/export")
async def export_itinerary(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Generate printable structured export data for PDF rendering."""
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    itinerary = await db.itineraries.find_one({"trip_id": trip_id}, sort=[("version", -1)])
    if not itinerary:
        raise EntityNotFoundException("Itinerary", trip_id)

    cost_est = await db.cost_estimates.find_one({"trip_id": trip_id})

    export_data = {
        "title": trip.get("title"),
        "origin": trip.get("origin", {}).get("name"),
        "destinations": [d.get("name") for d in trip.get("destinations", [])],
        "dates": f"{trip.get('start_date')} to {trip.get('end_date')} ({trip.get('duration_days')} days)",
        "travelers_count": trip.get("travelers_count"),
        "total_budget": trip.get("total_budget"),
        "currency": trip.get("currency", "USD"),
        "itinerary_summary": itinerary.get("summary"),
        "total_cost": itinerary.get("total_cost"),
        "days": itinerary.get("days", []),
        "budget_breakdown": cost_est.get("categories", {}) if cost_est else {},
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "export_disclaimer": "Generated by TripMind AI. Prices and weather forecasts are indicative estimates based on real geographic and climate records."
    }
    return APIResponse(data=export_data)
