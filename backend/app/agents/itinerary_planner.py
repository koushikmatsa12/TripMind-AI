"""Itinerary Planner Agent."""
import logging
import time
from datetime import date, timedelta
from typing import List, Tuple
from uuid import uuid4

from app.agents.optimization_engine import DeterministicOptimizationEngine
from app.agents.state import WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType
from app.schemas.common import GeoPoint, ProvenanceRecord
from app.schemas.itinerary import (
    ActivityCategory,
    DayPlan,
    ItineraryActivity,
    PriceStatus,
    RouteLeg
)
from app.services.external.osrm import OSRMClient

logger = logging.getLogger("tripmind.agent.itinerary_planner")


class ItineraryPlannerAgent:
    def __init__(self, osrm_client: OSRMClient):
        self.osrm_client = osrm_client

    async def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        days_count = max(1, (state.trip.end_date - state.trip.start_date).days + 1)
        
        # Determine daily target activities based on pace
        pace_map = {"relaxed": 2, "moderate": 3, "fast": 4}
        acts_per_day = pace_map.get(state.trip.pace.value.lower(), 3)
        total_acts_target = days_count * acts_per_day

        # Select candidate places: mandatory first, then highest scored
        mandatory = [sp for sp in state.ranked_places if sp.is_mandatory]
        optional = [sp for sp in state.ranked_places if not sp.is_mandatory]
        selected_places = mandatory + optional
        chosen = selected_places[:total_acts_target]

        # In case we don't have enough, cycle through available
        if not chosen and state.ranked_places:
            chosen = state.ranked_places

        # Distribute into days
        day_buckets: List[List[ItineraryActivity]] = [[] for _ in range(days_count)]
        for i, sp in enumerate(chosen):
            d_idx = i % days_count
            p = sp.place
            cat_str = p.category.lower()
            cat = ActivityCategory.ATTRACTION
            if "museum" in cat_str or "gallery" in cat_str:
                cat = ActivityCategory.MUSEUM
            elif "park" in cat_str or "garden" in cat_str:
                cat = ActivityCategory.PARK
            elif "food" in cat_str or "restaurant" in cat_str or "cafe" in cat_str:
                cat = ActivityCategory.FOOD_MEAL

            act = ItineraryActivity(
                id=str(uuid4()),
                place_id=p.osm_id or str(uuid4()),
                title=p.name,
                category=cat,
                location=p.location,
                address=p.display_name,
                start_time="09:30",  # Placeholder, set during schedule slot assignment
                end_time="11:00",
                duration_minutes=p.average_duration_minutes,
                cost_amount=p.estimated_cost,
                cost_currency=state.trip.currency,
                price_status=PriceStatus.ESTIMATED if p.estimated_cost > 0 else PriceStatus.VERIFIED,
                is_mandatory=sp.is_mandatory,
                is_weather_sensitive=not p.is_indoor,
                indoor_alternative_available=p.is_indoor,
                source_url=p.provenance.source_url if p.provenance else None,
                provenance=p.provenance
            )
            day_buckets[d_idx].append(act)

        # Process each day
        day_plans: List[DayPlan] = []
        primary_dest = state.trip.destinations[0]
        depot_coords = (primary_dest.lat, primary_dest.lng)

        for day_num in range(1, days_count + 1):
            curr_date = state.trip.start_date + timedelta(days=day_num - 1)
            raw_activities = day_buckets[day_num - 1]

            # 1. Optimize stop sequencing to minimize travel time
            ordered_activities = DeterministicOptimizationEngine.optimize_day_stops(
                raw_activities,
                depot_coords=depot_coords
            )

            # 2. Assign time slots with buffers and lunch break
            scheduled_activities = self._assign_time_slots(ordered_activities)

            # 3. Compute route legs between consecutive stops
            legs, total_sec, total_dist = await self._calculate_day_legs(scheduled_activities)

            # 4. Weather info for that day
            w_info = state.weather_info.get(str(curr_date), {})
            w_summary = w_info.get("summary", "Moderate seasonal climate")
            t_high = w_info.get("temp_max_c")
            t_low = w_info.get("temp_min_c")
            precip = w_info.get("precipitation_chance_pct")

            day_cost = sum(a.cost_amount for a in scheduled_activities)

            day_plans.append(DayPlan(
                day_number=day_num,
                date=curr_date,
                theme=f"Exploring {primary_dest.name} Highlights (Part {day_num})",
                weather_summary=w_summary,
                temperature_high_c=t_high,
                temperature_low_c=t_low,
                precipitation_chance_pct=precip,
                activities=scheduled_activities,
                legs=legs,
                estimated_day_cost=round(day_cost, 2),
                total_travel_time_seconds=round(total_sec, 1),
                total_travel_distance_meters=round(total_dist, 1)
            ))

        state.days = day_plans
        duration_ms = (time.time() - t0) * 1000.0

        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.ITINERARY_PLANNER,
            status=AgentStatus.COMPLETED,
            message=f"Generated structured itinerary with {days_count} days and {sum(len(d.activities) for d in day_plans)} scheduled stops.",
            data_sources=["Deterministic Optimizer", "OSRM Route Service", "Open-Meteo"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

    def _assign_time_slots(self, activities: List[ItineraryActivity]) -> List[ItineraryActivity]:
        """Assign sequential non-overlapping time slots with reasonable buffers and lunch."""
        if not activities:
            return []

        curr_hour = 9
        curr_min = 30
        scheduled = []

        for i, act in enumerate(activities):
            # If after 12:30 and no lunch yet, insert 45 min lunch window
            if curr_hour >= 12 and curr_min >= 30 and i > 0 and (curr_hour < 14):
                curr_hour = 13
                curr_min = 45

            start_str = f"{curr_hour:02d}:{curr_min:02d}"
            dur = act.duration_minutes
            
            end_minutes_total = (curr_hour * 60 + curr_min) + dur
            end_hour = end_minutes_total // 60
            end_min = end_minutes_total % 60
            end_str = f"{end_hour:02d}:{end_min:02d}"

            # Next activity start buffer: 25 minutes
            next_start_total = end_minutes_total + 25
            curr_hour = next_start_total // 60
            curr_min = next_start_total % 60

            # Clone and update times
            updated_act = act.model_copy(update={
                "start_time": start_str,
                "end_time": end_str
            })
            scheduled.append(updated_act)

        return scheduled

    async def _calculate_day_legs(
        self,
        activities: List[ItineraryActivity]
    ) -> Tuple[List[RouteLeg], float, float]:
        legs: List[RouteLeg] = []
        total_sec = 0.0
        total_dist = 0.0

        for i in range(len(activities) - 1):
            a1 = activities[i]
            a2 = activities[i + 1]
            leg = await self.osrm_client.get_route(
                origin=(a1.location.lat, a1.location.lng),
                destination=(a2.location.lat, a2.location.lng),
                mode="driving",
                origin_name=a1.title,
                dest_name=a2.title
            )
            legs.append(leg)
            total_sec += leg.duration_seconds
            total_dist += leg.distance_meters

        return legs, total_sec, total_dist

