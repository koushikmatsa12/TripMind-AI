"""Places and Geocoding API Routes."""
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.schemas.common import APIResponse
from app.schemas.place import PlaceCreate
from app.schemas.trip import LocationRef
from app.services.cache import CacheService
from app.services.external.nominatim import NominatimClient
from app.services.external.places_provider import PlacesProvider

router = APIRouter(prefix="/places", tags=["Places"])


@router.get("/search", response_model=APIResponse[List[LocationRef]])
async def search_places(
    q: str = Query(..., min_length=2, description="Place search query (e.g. Paris, Tokyo, Eiffel Tower)"),
    limit: int = Query(5, ge=1, le=15),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    cache = CacheService(db)
    client = NominatimClient(cache)
    results = await client.search(q, limit=limit)
    return APIResponse(data=results)


@router.get("/nearby", response_model=APIResponse[List[PlaceCreate]])
async def get_nearby_places(
    lat: float = Query(..., ge=-90.0, le=90.0),
    lng: float = Query(..., ge=-180.0, le=180.0),
    city: Optional[str] = Query("", description="City or region name for matching curated hubs"),
    radius: int = Query(10000, ge=500, le=50000),
    limit: int = Query(20, ge=1, le=50),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    cache = CacheService(db)
    provider = PlacesProvider(cache)
    places = await provider.get_places_near(lat=lat, lng=lng, radius_meters=radius, city_name=city or "", limit=limit)
    return APIResponse(data=places)

