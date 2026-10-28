"""Place schemas and geographic models."""
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema, GeoPoint, ProvenanceRecord


class PlaceCreate(BaseSchema):
    name: str = Field(..., min_length=1)
    display_name: Optional[str] = None
    category: str = Field(default="attraction")
    location: GeoPoint
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    osm_id: Optional[str] = None
    osm_type: Optional[str] = None
    tags: Dict[str, Any] = Field(default_factory=dict)
    opening_hours_raw: Optional[str] = None
    is_indoor: bool = False
    average_duration_minutes: int = 60
    estimated_cost: float = 0.0
    currency: str = "USD"
    provenance: ProvenanceRecord


class PlaceResponse(BaseSchema):
    id: str = Field(alias="_id")
    name: str
    display_name: Optional[str] = None
    category: str
    location: GeoPoint
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    osm_id: Optional[str] = None
    tags: Dict[str, Any] = Field(default_factory=dict)
    opening_hours_raw: Optional[str] = None
    is_indoor: bool = False
    average_duration_minutes: int = 60
    estimated_cost: float = 0.0
    currency: str = "USD"
    provenance: Optional[ProvenanceRecord] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

