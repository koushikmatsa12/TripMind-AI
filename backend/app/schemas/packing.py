"""Smart Packing List schemas."""
from datetime import datetime, timezone
from enum import Enum
from typing import List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema


class PackingCategory(str, Enum):
    CLOTHING = "clothing"
    WEATHER_GEAR = "weather_gear"
    TOILETRIES_HEALTH = "toiletries_health"
    DOCUMENTS_TECH = "documents_tech"
    SPECIALTY = "specialty"


class PackingItem(BaseSchema):
    id: str = Field(..., description="Unique item ID")
    name: str = Field(..., description="Item name")
    category: PackingCategory
    is_packed: bool = False
    is_essential: bool = True
    recommended_qty: int = 1
    notes: Optional[str] = None
    reason: Optional[str] = None


class PackingListResponse(BaseSchema):
    trip_id: str
    destination: str
    season_or_weather: str
    total_items: int
    packed_items: int
    categories: dict[str, List[PackingItem]]
    custom_tips: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PackingItemToggleRequest(BaseSchema):
    is_packed: bool
