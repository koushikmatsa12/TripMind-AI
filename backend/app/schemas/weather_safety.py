"""Weather and Environmental Safety Advisory Schemas."""
from datetime import datetime, timezone
from typing import List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema


class DaySafetyAdvisory(BaseSchema):
    day_number: int
    date: str
    heat_index_c: float
    uv_level: str = "Moderate"  # Low, Moderate, Very High, Extreme
    peak_uv_window: str = "11:30 - 15:30"
    recommended_outdoor_windows: List[str] = Field(default_factory=lambda: ["08:00 - 11:30", "16:00 - 18:30"])
    indoor_recommendation: Optional[str] = None
    precipitation_risk: str = "Low"
    hydration_liters: float = 2.5
    advisory_notes: List[str] = Field(default_factory=list)


class TripWeatherAdvisoryResponse(BaseSchema):
    trip_id: str
    destination: str
    season_summary: str
    comfort_score: int = Field(..., ge=1, le=100)  # 1-100 overall comfort
    days_advisories: List[DaySafetyAdvisory]
    general_recommendations: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

