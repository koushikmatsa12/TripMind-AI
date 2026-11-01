"""Itinerary data models, validation findings, and day schedules."""
from datetime import date, datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema, GeoPoint, ProvenanceRecord


class PriceStatus(str, Enum):
    VERIFIED = "verified"          # Live verified provider price
    RETRIEVED = "retrieved"        # Retrieved provider price needing reconfirmation
    ESTIMATED = "estimated"        # Sourced benchmark estimate
    USER_PROVIDED = "user_provided" # Explicitly supplied by user
    UNAVAILABLE = "unavailable"    # No reliable price data available


class ActivityCategory(str, Enum):
    ATTRACTION = "attraction"
    MUSEUM = "museum"
    PARK = "park"
    FOOD_MEAL = "food_meal"
    ENTERTAINMENT = "entertainment"
    SHOPPING = "shopping"
    TRANSIT = "transit"
    REST = "rest"
    LODGING = "lodging"
    OTHER = "other"


class ValidationSeverity(str, Enum):
    CRITICAL = "critical"  # Impossible schedule, overlap, or hard budget violation
    WARNING = "warning"    # Tight buffer, weather risk, or unverified hours
    INFO = "info"          # Optimization suggestion or helpful tip


class ValidationFinding(BaseSchema):
    severity: ValidationSeverity
    rule_code: str = Field(..., description="E.g., OVERLAP_DETECTED, TRAVEL_BUFFER_INSUFFICIENT, BUDGET_OVERRUN")
    message: str
    day_number: Optional[int] = None
    activity_id: Optional[str] = None
    details: Optional[Dict[str, Any]] = None


class RouteLeg(BaseSchema):
    origin_name: str
    destination_name: str
    mode: str = "driving"  # driving, walking, cycling, transit
    distance_meters: float = Field(default=0.0, ge=0.0)
    duration_seconds: float = Field(default=0.0, ge=0.0)
    geometry: Optional[str] = None  # GeoJSON or polyline string
    provenance: Optional[ProvenanceRecord] = None


class AccommodationOptionSchema(BaseSchema):
    name: str
    category: str = "hotel"
    estimated_nightly_rate: float
    total_estimated_cost: float
    currency: str = "INR"
    address: str
    lat: float
    lng: float
    booking_search_url: str
    provenance_note: str


class TransportOptionSchema(BaseSchema):
    mode: str
    estimated_daily_cost: float
    total_estimated_cost: float
    currency: str = "INR"
    summary: str
    booking_or_info_url: str


class ItineraryActivity(BaseSchema):
    id: str = Field(..., description="Unique activity UUID")
    place_id: Optional[str] = None
    title: str
    category: ActivityCategory = ActivityCategory.ATTRACTION
    location: GeoPoint
    address: Optional[str] = None
    start_time: str = Field(..., description="HH:MM format, e.g. '09:30'")
    end_time: str = Field(..., description="HH:MM format, e.g. '11:30'")
    duration_minutes: int = Field(..., ge=5)
    cost_amount: float = Field(default=0.0, ge=0.0)
    cost_currency: str = "INR"
    price_status: PriceStatus = PriceStatus.ESTIMATED
    is_mandatory: bool = False
    is_weather_sensitive: bool = False
    indoor_alternative_available: bool = False
    source_url: Optional[str] = None
    notes: Optional[str] = None
    provenance: Optional[ProvenanceRecord] = None


class DayPlan(BaseSchema):
    day_number: int = Field(..., ge=1)
    date: date
    theme: Optional[str] = None
    weather_summary: Optional[str] = None
    temperature_high_c: Optional[float] = None
    temperature_low_c: Optional[float] = None
    precipitation_chance_pct: Optional[int] = None
    activities: List[ItineraryActivity] = Field(default_factory=list)
    legs: List[RouteLeg] = Field(default_factory=list)
    estimated_day_cost: float = Field(default=0.0, ge=0.0)
    total_travel_time_seconds: float = Field(default=0.0, ge=0.0)
    total_travel_distance_meters: float = Field(default=0.0, ge=0.0)


class ItineraryResponse(BaseSchema):
    id: str
    trip_id: str
    version: int = 1
    title: str
    summary: str
    total_cost: float
    currency: str = "INR"
    days: List[DayPlan] = Field(default_factory=list)
    accommodation_options: List[AccommodationOptionSchema] = Field(default_factory=list)
    transport_options: List[TransportOptionSchema] = Field(default_factory=list)
    validation_findings: List[ValidationFinding] = Field(default_factory=list)
    is_feasible: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ItineraryReorderRequest(BaseSchema):
    day_number: int
    activity_ids: List[str] = Field(..., description="Reordered list of activity IDs for that day")


class ItineraryActivityUpdateRequest(BaseSchema):
    title: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    duration_minutes: Optional[int] = None
    cost_amount: Optional[float] = None
    notes: Optional[str] = None
