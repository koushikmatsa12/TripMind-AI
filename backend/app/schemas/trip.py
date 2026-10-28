"""Trip schemas and models."""
from datetime import date, datetime, timezone
from enum import Enum
from typing import List, Optional
from pydantic import Field, model_validator

from app.schemas.common import BaseSchema, GeoPoint


class TripStatus(str, Enum):
    DRAFT = "draft"
    UPCOMING = "upcoming"
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class PaceLevel(str, Enum):
    RELAXED = "relaxed"      # 2-3 activities/day
    MODERATE = "moderate"    # 3-4 activities/day
    FAST = "fast"            # 5+ activities/day


class AccommodationType(str, Enum):
    HOTEL = "hotel"
    HOSTEL = "hostel"
    APARTMENT = "apartment"
    RESORT = "resort"
    BOUTIQUE = "boutique"
    ANY = "any"


class LocationRef(BaseSchema):
    name: str = Field(..., description="Place name or city")
    display_name: Optional[str] = None
    lat: float = Field(..., ge=-90.0, le=90.0)
    lng: float = Field(..., ge=-180.0, le=180.0)
    country: Optional[str] = None
    osm_id: Optional[str] = None


class MustVisitConstraint(BaseSchema):
    name: str
    lat: Optional[float] = None
    lng: Optional[float] = None
    priority: int = Field(default=1, ge=1, le=5)  # 5 is highest
    notes: Optional[str] = None


class TripCreate(BaseSchema):
    title: str = Field(..., min_length=2, max_length=120)
    description: Optional[str] = None
    origin: LocationRef
    destinations: List[LocationRef] = Field(..., min_length=1)
    start_date: date
    end_date: date
    travelers_count: int = Field(default=1, ge=1, le=50)
    adults_count: int = Field(default=1, ge=1, le=50)
    children_count: int = Field(default=0, ge=0, le=20)
    total_budget: float = Field(..., gt=0.0)
    currency: str = Field(default="USD")
    accommodation_type: AccommodationType = Field(default=AccommodationType.HOTEL)
    travel_style: List[str] = Field(default_factory=lambda: ["culture", "sightseeing"])
    interests: List[str] = Field(default_factory=lambda: ["history", "food", "nature"])
    preferred_transport: List[str] = Field(default_factory=lambda: ["walking", "transit", "driving"])
    pace: PaceLevel = Field(default=PaceLevel.MODERATE)
    dietary_requirements: List[str] = Field(default_factory=list)
    accessibility_needs: List[str] = Field(default_factory=list)
    must_visit_places: List[MustVisitConstraint] = Field(default_factory=list)
    excluded_places: List[str] = Field(default_factory=list)
    departure_time_window: Optional[str] = Field(default="09:00-11:00")
    additional_notes: Optional[str] = None

    @property
    def duration_days(self) -> int:
        return (self.end_date - self.start_date).days + 1

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date")
        days = (self.end_date - self.start_date).days + 1
        if days > 30:
            raise ValueError("Trips longer than 30 days are not supported in standard planning")
        if self.adults_count + self.children_count != self.travelers_count:
            self.travelers_count = self.adults_count + self.children_count
        return self


class TripUpdate(BaseSchema):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TripStatus] = None
    destinations: Optional[List[LocationRef]] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    total_budget: Optional[float] = None
    currency: Optional[str] = None
    accommodation_type: Optional[AccommodationType] = None
    travel_style: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    preferred_transport: Optional[List[str]] = None
    pace: Optional[PaceLevel] = None
    dietary_requirements: Optional[List[str]] = None
    accessibility_needs: Optional[List[str]] = None
    must_visit_places: Optional[List[MustVisitConstraint]] = None
    excluded_places: Optional[List[str]] = None
    additional_notes: Optional[str] = None


class TripResponse(BaseSchema):
    id: str
    owner_id: str
    owner_name: Optional[str] = None
    title: str
    description: Optional[str] = None
    status: TripStatus = TripStatus.DRAFT
    origin: LocationRef
    destinations: List[LocationRef]
    start_date: date
    end_date: date
    duration_days: int
    travelers_count: int
    adults_count: int
    children_count: int
    total_budget: float
    currency: str
    accommodation_type: AccommodationType
    travel_style: List[str]
    interests: List[str]
    preferred_transport: List[str]
    pace: PaceLevel
    dietary_requirements: List[str]
    accessibility_needs: List[str]
    must_visit_places: List[MustVisitConstraint]
    excluded_places: List[str]
    additional_notes: Optional[str] = None
    invitation_token: Optional[str] = None
    current_itinerary_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
