"""Shared schema primitives and base models."""
from datetime import datetime, timezone
from typing import Any, Generic, List, Optional, TypeVar
from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class BaseSchema(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True,
        arbitrary_types_allowed=True
    )


class GeoPoint(BaseSchema):
    lat: float = Field(..., ge=-90.0, le=90.0, description="Latitude")
    lng: float = Field(..., ge=-180.0, le=180.0, description="Longitude")


class ProvenanceRecord(BaseSchema):
    source_provider: str = Field(..., description="External source provider (e.g. OpenStreetMap, OSRM, Open-Meteo)")
    source_url: Optional[str] = Field(None, description="Direct URL to source data")
    retrieval_timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    verification_status: str = Field(default="retrieved", description="verified | retrieved | estimated | user_provided | unavailable")
    confidence: float = Field(default=1.0, ge=0.0, le=1.0, description="Confidence score")
    known_limitations: Optional[str] = Field(None, description="Caveats or limitations")


class PaginatedResponse(BaseSchema, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int
    has_next: bool


class APIResponse(BaseSchema, Generic[T]):
    success: bool = True
    data: Optional[T] = None
    message: Optional[str] = None
    errors: Optional[List[Any]] = None

