"""Trip CRUD API Routes."""
import secrets
from datetime import datetime, timezone
from typing import List, Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, Query, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import check_trip_access, get_current_user, require_trip_editor, require_trip_owner
from app.core.database import get_database
from app.core.errors import EntityNotFoundException, ForbiddenException
from app.schemas.common import APIResponse
from app.schemas.group import TripRole
from app.schemas.trip import TripCreate, TripResponse, TripStatus, TripUpdate

router = APIRouter(prefix="/trips", tags=["Trips"])


def doc_to_trip_response(doc: dict, owner_name: Optional[str] = None) -> TripResponse:
    doc["id"] = str(doc["_id"])
    doc["owner_id"] = str(doc["owner_id"])
    if owner_name:
        doc["owner_name"] = owner_name
    return TripResponse(**doc)


@router.post("/", response_model=APIResponse[TripResponse], status_code=status.HTTP_201_CREATED)
async def create_trip(
    req: TripCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    now = datetime.now(timezone.utc)
    duration_days = (req.end_date - req.start_date).days + 1
    invitation_token = secrets.token_urlsafe(16)

    doc = req.model_dump(mode="json")
    doc["owner_id"] = current_user["_id"]
    doc["owner_name"] = current_user["full_name"]
    doc["status"] = TripStatus.DRAFT.value
    doc["duration_days"] = duration_days
    doc["invitation_token"] = invitation_token
    doc["current_itinerary_id"] = None
    doc["created_at"] = now
    doc["updated_at"] = now

    result = await db.trips.insert_one(doc)
    doc["_id"] = str(result.inserted_id)

    return APIResponse(
        data=doc_to_trip_response(doc, owner_name=current_user["full_name"]),
        message="Trip created successfully"
    )


@router.get("/", response_model=APIResponse[List[TripResponse]])
async def list_trips(
    current_user: dict = Depends(get_current_user),
    status_filter: Optional[TripStatus] = Query(None, alias="status"),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    user_id = current_user["_id"]

    # 1. Trips owned by user
    query = {"owner_id": user_id}
    if status_filter:
        query["status"] = status_filter.value
    cursor = db.trips.find(query).sort("created_at", -1)
    owned_trips = await cursor.to_list(length=100)

    # 2. Trips shared with user via group_members
    shared_memberships = await db.group_members.find({"user_id": user_id}).to_list(length=100)
    shared_trip_ids = [m["trip_id"] for m in shared_memberships]
    
    shared_trips = []
    if shared_trip_ids:
        obj_ids = []
        for sid in shared_trip_ids:
            try:
                obj_ids.append(ObjectId(sid))
            except Exception:
                pass
        s_query = {"_id": {"$in": obj_ids}}
        if status_filter:
            s_query["status"] = status_filter.value
        shared_trips = await db.trips.find(s_query).to_list(length=100)

    # Combine and deduplicate
    all_docs = owned_trips + shared_trips
    seen_ids = set()
    results = []
    for d in all_docs:
        sid = str(d["_id"])
        if sid not in seen_ids:
            seen_ids.add(sid)
            results.append(doc_to_trip_response(d))

    return APIResponse(data=results)


@router.get("/{trip_id}", response_model=APIResponse[TripResponse])
async def get_trip(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    return APIResponse(data=doc_to_trip_response(trip))


@router.patch("/{trip_id}", response_model=APIResponse[TripResponse])
async def update_trip(
    req: TripUpdate,
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    updates = req.model_dump(mode="json", exclude_unset=True)
    if "status" in updates and hasattr(updates["status"], "value"):
        updates["status"] = updates["status"].value
    if "accommodation_type" in updates and hasattr(updates["accommodation_type"], "value"):
        updates["accommodation_type"] = updates["accommodation_type"].value
    if "pace" in updates and hasattr(updates["pace"], "value"):
        updates["pace"] = updates["pace"].value

    updates["updated_at"] = datetime.now(timezone.utc)
    
    try:
        q = {"_id": ObjectId(trip["_id"])}
    except Exception:
        q = {"_id": trip["_id"]}

    await db.trips.update_one(q, {"$set": updates})
    updated = await db.trips.find_one(q)
    return APIResponse(data=doc_to_trip_response(updated), message="Trip updated successfully")


@router.delete("/{trip_id}", response_model=APIResponse[bool])
async def delete_trip(
    trip: dict = Depends(require_trip_owner),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip_id = trip["_id"]
    try:
        q = {"_id": ObjectId(trip_id)}
    except Exception:
        q = {"_id": trip_id}

    await db.trips.delete_one(q)
    # Clean up associated itineraries, runs, events, group members
    await db.itineraries.delete_many({"trip_id": str(trip_id)})
    await db.agent_runs.delete_many({"trip_id": str(trip_id)})
    await db.group_members.delete_many({"trip_id": str(trip_id)})
    await db.expenses.delete_many({"trip_id": str(trip_id)})
    
    return APIResponse(data=True, message="Trip deleted successfully")
