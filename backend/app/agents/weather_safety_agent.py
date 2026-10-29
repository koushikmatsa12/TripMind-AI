"""Weather Safety & Heat Advisory Agent."""
from datetime import timedelta
import logging
from typing import Dict, List

from app.schemas.trip import TripCreate
from app.schemas.weather_safety import DaySafetyAdvisory, TripWeatherAdvisoryResponse

logger = logging.getLogger("tripmind.agent.weather_safety")


class WeatherSafetyAgent:
    """Evaluates climatic conditions, UV index, and heat exposure to recommend optimal sightseeing hours."""

    def evaluate(self, trip_id: str, trip_spec: TripCreate, itinerary: dict = None) -> TripWeatherAdvisoryResponse:
        dest_name = trip_spec.destinations[0].name if trip_spec.destinations else "Destination"
        dest_lower = dest_name.lower()
        days_count = trip_spec.duration_days

        # Determine regional climatic baseline
        is_desert_or_plains = any(k in dest_lower for k in ["jaipur", "rajasthan", "delhi", "agra", "varanasi"])
        is_coastal = any(k in dest_lower for k in ["goa", "mumbai", "kochi", "kerala", "chennai"])
        is_mountain = any(k in dest_lower for k in ["manali", "munnar", "shimla", "ladakh"])

        if is_desert_or_plains:
            season_summary = "Warm & Arid Continental Climate • High Solar Radiation"
            baseline_heat_c = 32.5
            uv_level = "Very High"
            hydration = 3.0
            comfort = 78
        elif is_coastal:
            season_summary = "Tropical Maritime Climate • Humid Coastal Breeze"
            baseline_heat_c = 30.0
            uv_level = "High"
            hydration = 2.5
            comfort = 84
        elif is_mountain:
            season_summary = "Temperate Highland Alpine Climate • Cool Mountain Air"
            baseline_heat_c = 19.0
            uv_level = "Moderate"
            hydration = 2.0
            comfort = 92
        else:
            season_summary = "Subtropical Moderate Climate"
            baseline_heat_c = 26.0
            uv_level = "Moderate"
            hydration = 2.2
            comfort = 86

        day_advisories: List[DaySafetyAdvisory] = []
        for d in range(1, days_count + 1):
            curr_date = (trip_spec.start_date + timedelta(days=d - 1)).isoformat()
            
            notes = [
                "Schedule open-air monument visits (palace ramparts, forts, or ghats) before 11:30 AM or after 4:00 PM.",
                "Apply broad-spectrum SPF 50+ sunscreen and wear UV-absorbent eyewear."
            ]

            indoor_rec = None
            if is_desert_or_plains:
                indoor_rec = "Visit air-conditioned galleries (e.g., Albert Hall Museum or City Palace interiors) during 12:00-15:30 peak radiation."
                notes.append("Carry electrolyte replenishment packets (ORS) to offset thermal perspiration.")
            elif is_coastal:
                indoor_rec = "Enjoy shaded indoor Latin Quarter cafes or church interiors during humid midday."

            day_advisories.append(
                DaySafetyAdvisory(
                    day_number=d,
                    date=curr_date,
                    heat_index_c=round(baseline_heat_c + (d * 0.5 - 1.0), 1),
                    uv_level=uv_level,
                    peak_uv_window="11:45 - 15:30",
                    recommended_outdoor_windows=["08:00 - 11:30", "16:00 - 18:45"],
                    indoor_recommendation=indoor_rec,
                    precipitation_risk="15% (Low)" if not is_coastal else "25% (Low showers)",
                    hydration_liters=hydration,
                    advisory_notes=notes
                )
            )

        general_recs = [
            f"Optimized for {dest_name}: Stagger high-exertion pedestrian walking tours for cool morning windows.",
            "Always inspect temple marble courtyards for direct sun heat; thick cotton socks provide protective shielding.",
            "Stay adequately hydrated with sealed bottled water or verified RO filtered facilities."
        ]

        return TripWeatherAdvisoryResponse(
            trip_id=trip_id,
            destination=dest_name,
            season_summary=season_summary,
            comfort_score=comfort,
            days_advisories=day_advisories,
            general_recommendations=general_recs
        )

