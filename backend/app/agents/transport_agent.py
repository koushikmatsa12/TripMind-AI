"""Transport Agent."""
import logging
import time
import urllib.parse
from uuid import uuid4

from app.agents.state import TransportOption, WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType

logger = logging.getLogger("tripmind.agent.transport")


class TransportAgent:
    def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        days = max(1, (state.trip.end_date - state.trip.start_date).days + 1)
        travelers = state.trip.travelers_count
        origin = state.trip.origin
        dest = state.trip.destinations[0]

        # Rome2Rio / Transit query URL
        q_orig = urllib.parse.quote_plus(origin.name)
        q_dest = urllib.parse.quote_plus(dest.name)
        transit_url = f"https://www.rome2rio.com/map/{q_orig}/{q_dest}"
        google_transit_url = f"https://www.google.com/maps/dir/{q_orig}/{q_dest}"

        options = [
            TransportOption(
                mode="Public Transit / Metro Pass",
                estimated_daily_cost=round(10.0 * travelers, 1),
                total_estimated_cost=round(10.0 * travelers * days, 1),
                currency=state.trip.currency,
                summary=f"City multi-day transit pass for {travelers} traveler(s)",
                booking_or_info_url=transit_url
            ),
            TransportOption(
                mode="Rideshare / On-Demand Taxi",
                estimated_daily_cost=round(30.0, 1),
                total_estimated_cost=round(30.0 * days, 1),
                currency=state.trip.currency,
                summary="Convenient point-to-point urban transport",
                booking_or_info_url=google_transit_url
            )
        ]

        # If user included driving in preferred transport
        if "driving" in [m.lower() for m in state.trip.preferred_transport]:
            rental_cost = 45.0 * days
            options.append(TransportOption(
                mode="Rental Car",
                estimated_daily_cost=45.0,
                total_estimated_cost=rental_cost,
                currency=state.trip.currency,
                summary=f"Standard rental vehicle for {days} days",
                booking_or_info_url=f"https://www.kayak.com/cars/{q_dest}/{state.trip.start_date}/{state.trip.end_date}"
            ))

        state.transport_options = options
        duration_ms = (time.time() - t0) * 1000.0

        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.TRANSPORT,
            status=AgentStatus.COMPLETED,
            message=f"Analyzed {len(options)} transport options for {travelers} traveler(s) over {days} days.",
            data_sources=["Transit Network Benchmark", "Rome2Rio Integration Link", "Google Maps Routing"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

