"""Travel Guides API: Smart Packing Lists, Cultural Heritage Guides, and Weather Safety Advisories."""
from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends, Path, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.agents.heritage_guide import HeritageGuideAgent
from app.agents.packing_agent import PackingAgent
from app.agents.weather_safety_agent import WeatherSafetyAgent
from app.api.deps import check_trip_access, require_trip_editor
from app.core.database import get_database
from app.core.errors import EntityNotFoundException
from app.schemas.common import APIResponse
from app.schemas.group import TripRole
from app.schemas.heritage import HeritageGuideResponse
from app.schemas.packing import (
    PackingItemToggleRequest,
    PackingListResponse
)
from app.schemas.trip import TripCreate
from app.schemas.weather_safety import TripWeatherAdvisoryResponse

router = APIRouter(prefix="/trips/{trip_id}", tags=["Travel Guides"])

packing_agent = PackingAgent()
heritage_agent = HeritageGuideAgent()
weather_safety_agent = WeatherSafetyAgent()


@router.get("/packing-list", response_model=APIResponse[PackingListResponse])
async def get_or_create_packing_list(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Retrieve or automatically generate the smart destination-aware packing checklist."""
    trip, _ = trip_and_role
    trip_id = str(trip["_id"])

    existing = await db.packing_lists.find_one({"trip_id": trip_id})
    if existing:
        existing.pop("_id", None)
        return APIResponse(data=PackingListResponse(**existing))

    # Generate new list via PackingAgent
    trip_spec = TripCreate(**trip)
    generated = packing_agent.generate(trip_id=trip_id, trip_spec=trip_spec)

    doc = generated.model_dump(mode="json")
    await db.packing_lists.insert_one(dict(doc))

    return APIResponse(data=generated)


@router.patch("/packing-list/items/{item_id}", response_model=APIResponse[PackingListResponse])
async def toggle_packing_item(
    payload: PackingItemToggleRequest,
    item_id: str = Path(..., description="Item ID to toggle"),
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Toggle the packed status of a specific item on the checklist."""
    trip_id = str(trip["_id"])
    doc = await db.packing_lists.find_one({"trip_id": trip_id})

    if not doc:
        # Generate first if not present
        trip_spec = TripCreate(**trip)
        generated = packing_agent.generate(trip_id=trip_id, trip_spec=trip_spec)
        doc = generated.model_dump(mode="json")
        await db.packing_lists.insert_one(dict(doc))

    doc.pop("_id", None)
    categories = doc.get("categories", {})
    item_found = False

    for cat_name, items in categories.items():
        for item in items:
            if item.get("id") == item_id:
                item["is_packed"] = payload.is_packed
                item_found = True
                break
        if item_found:
            break

    if not item_found:
        raise EntityNotFoundException("PackingItem", item_id)

    # Recalculate packed items count
    packed_count = sum(
        1 for cat_items in categories.values() for itm in cat_items if itm.get("is_packed")
    )
    doc["packed_items"] = packed_count
    doc["updated_at"] = datetime.now(timezone.utc).isoformat()

    await db.packing_lists.replace_one({"trip_id": trip_id}, doc, upsert=True)
    return APIResponse(data=PackingListResponse(**doc))


@router.get("/heritage-guide", response_model=APIResponse[HeritageGuideResponse])
async def get_heritage_and_local_guide(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get curated cultural etiquette rules, culinary highlights, transit wisdom, and useful local phrases."""
    trip, _ = trip_and_role
    trip_id = str(trip["_id"])

    trip_spec = TripCreate(**trip)
    guide = heritage_agent.generate(trip_id=trip_id, trip_spec=trip_spec)
    return APIResponse(data=guide)


@router.get("/weather-advisory", response_model=APIResponse[TripWeatherAdvisoryResponse])
async def get_weather_and_safety_advisory(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Evaluate heat index, UV exposure windows, hydration targets, and schedule optimization recommendations."""
    trip, _ = trip_and_role
    trip_id = str(trip["_id"])

    trip_spec = TripCreate(**trip)
    advisory = weather_safety_agent.evaluate(trip_id=trip_id, trip_spec=trip_spec)
    return APIResponse(data=advisory)
