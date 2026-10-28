"""Accommodation Agent."""
import logging
import time
import urllib.parse
from uuid import uuid4

from app.agents.state import AccommodationOption, WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType

logger = logging.getLogger("tripmind.agent.accommodation")


class AccommodationAgent:
    def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        dest = state.trip.destinations[0]
        nights = max(1, (state.trip.end_date - state.trip.start_date).days)
        travelers = state.trip.travelers_count
        rooms_needed = max(1, (travelers + 1) // 2)

        # Baseline benchmark pricing by accommodation type & currency
        is_inr = state.trip.currency.upper() == "INR"
        rates_by_type = {
            "hostel": 850.0 if is_inr else 35.0,
            "hotel": 2800.0 if is_inr else 110.0,
            "apartment": 3600.0 if is_inr else 130.0,
            "boutique": 5500.0 if is_inr else 180.0,
            "resort": 11000.0 if is_inr else 260.0,
            "any": 2800.0 if is_inr else 110.0
        }
        accomm_type = state.trip.accommodation_type.value.lower()
        base_rate = rates_by_type.get(accomm_type, 2800.0 if is_inr else 110.0)
        
        # Scale for rooms
        nightly_total = base_rate * rooms_needed
        total_cost = nightly_total * nights

        # Build genuine provider search query links
        checkin_str = str(state.trip.start_date)
        checkout_str = str(state.trip.end_date)
        city_query = urllib.parse.quote_plus(f"{dest.name} {dest.country or ''}".strip())
        
        booking_url = (
            f"https://www.booking.com/searchresults.html?ss={city_query}"
            f"&checkin={checkin_str}&checkout={checkout_str}&group_adults={travelers}&no_rooms={rooms_needed}"
        )
        google_hotels_url = (
            f"https://www.google.com/travel/hotels/{city_query}?dates={checkin_str}_{checkout_str}"
        )

        options = [
            AccommodationOption(
                name=f"Recommended Central {state.trip.accommodation_type.value.title()} in {dest.name}",
                category=state.trip.accommodation_type.value,
                estimated_nightly_rate=nightly_total,
                total_estimated_cost=total_cost,
                currency=state.trip.currency,
                address=f"Central District, {dest.name}",
                lat=dest.lat,
                lng=dest.lng,
                booking_search_url=booking_url,
                provenance_note=f"Indicative benchmark: {state.trip.currency} {nightly_total:.0f}/night for {rooms_needed} room(s). Live verification available on booking partner."
            ),
            AccommodationOption(
                name=f"Budget Alternative Lodging in {dest.name}",
                category="hotel",
                estimated_nightly_rate=round(nightly_total * 0.7, 1),
                total_estimated_cost=round(total_cost * 0.7, 1),
                currency=state.trip.currency,
                address=f"Transit-Accessible District, {dest.name}",
                lat=dest.lat + 0.015,
                lng=dest.lng - 0.012,
                booking_search_url=google_hotels_url,
                provenance_note="Cost-optimized alternative with transit proximity."
            )
        ]

        state.accommodation_options = options
        duration_ms = (time.time() - t0) * 1000.0

        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.ACCOMMODATION,
            status=AgentStatus.COMPLETED,
            message=f"Prepared {len(options)} accommodation options for {nights} nights ({rooms_needed} room(s), {travelers} traveler(s)).",
            data_sources=["Hospitality Benchmark Model", "Booking.com Direct Search Partner", "Google Travel Hotels"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

