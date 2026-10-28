"""Typed Agent Workflow State."""
from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from app.schemas.agent import AgentEvent, AgentStatus
from app.schemas.budget import BudgetAnalysis
from app.schemas.itinerary import DayPlan, ItineraryActivity, RouteLeg, ValidationFinding
from app.schemas.place import PlaceCreate
from app.schemas.trip import TripCreate, TripResponse
from app.services.external.open_meteo import WeatherDayInfo


class ScoredPlace(BaseModel):
    place: PlaceCreate
    score: float = Field(..., ge=0.0)
    reasons: List[str] = Field(default_factory=list)
    is_mandatory: bool = False


class AccommodationOption(BaseModel):
    name: str
    category: str = "hotel"
    estimated_nightly_rate: float
    total_estimated_cost: float
    currency: str = "USD"
    address: str
    lat: float
    lng: float
    booking_search_url: str
    provenance_note: str


class TransportOption(BaseModel):
    mode: str
    estimated_daily_cost: float
    total_estimated_cost: float
    currency: str = "USD"
    summary: str
    booking_or_info_url: str


class WorkflowState(BaseModel):
    run_id: str
    trip_id: str
    trip: TripCreate
    status: AgentStatus = AgentStatus.RUNNING
    current_stage: str = "initialized"
    
    # Research & external data
    discovered_places: List[PlaceCreate] = Field(default_factory=list)
    ranked_places: List[ScoredPlace] = Field(default_factory=list)
    weather_info: Dict[str, Any] = Field(default_factory=dict)  # date_str -> weather dict
    accommodation_options: List[AccommodationOption] = Field(default_factory=list)
    transport_options: List[TransportOption] = Field(default_factory=list)
    
    # Generated plan
    days: List[DayPlan] = Field(default_factory=list)
    budget_analysis: Optional[BudgetAnalysis] = None
    validation_findings: List[ValidationFinding] = Field(default_factory=list)
    is_feasible: bool = True
    
    # Iteration & events
    replan_count: int = 0
    max_replans: int = 3
    events: List[AgentEvent] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

