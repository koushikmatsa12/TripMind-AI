"""Destination Research Agent."""
import logging
import time
from typing import List
from uuid import uuid4

from app.agents.state import WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType
from app.schemas.place import PlaceCreate
from app.services.external.places_provider import PlacesProvider

logger = logging.getLogger("tripmind.agent.destination_research")


class DestinationResearchAgent:
    def __init__(self, places_provider: PlacesProvider):
        self.places_provider = places_provider

    async def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())
        
        all_places: List[PlaceCreate] = []
        sources = set()

        for dest in state.trip.destinations:
            places = await self.places_provider.get_places_near(
                lat=dest.lat,
                lng=dest.lng,
                city_name=dest.name,
                radius_meters=12000,
                limit=25
            )
            for p in places:
                all_places.append(p)
                if p.provenance:
                    sources.add(p.provenance.source_provider)

        # Deduplicate places by lowercased name
        unique_places: List[PlaceCreate] = []
        seen = set()
        for p in all_places:
            norm_name = p.name.strip().lower()
            if norm_name not in seen:
                seen.add(norm_name)
                unique_places.append(p)

        # Also inject user's must_visit_places if not already discovered
        for mv in state.trip.must_visit_places:
            norm_mv = mv.name.strip().lower()
            if norm_mv not in seen:
                # If coordinates missing, assign primary destination coordinates with slight offset
                mv_lat = mv.lat if mv.lat is not None else state.trip.destinations[0].lat
                mv_lng = mv.lng if mv.lng is not None else state.trip.destinations[0].lng
                unique_places.append(PlaceCreate(
                    name=mv.name,
                    display_name=f"{mv.name} (Must-visit user request)",
                    category="attraction",
                    location={"lat": mv_lat, "lng": mv_lng},
                    average_duration_minutes=90,
                    estimated_cost=15.0,
                    currency=state.trip.currency,
                    provenance={
                        "source_provider": "User Constraint",
                        "verification_status": "user_provided",
                        "confidence": 1.0
                    }
                ))
                seen.add(norm_mv)

        duration_ms = (time.time() - t0) * 1000.0
        state.discovered_places = unique_places
        
        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.DESTINATION_RESEARCH,
            status=AgentStatus.COMPLETED,
            message=f"Discovered and deduplicated {len(unique_places)} candidate places across {len(state.trip.destinations)} destinations.",
            data_sources=list(sources) if sources else ["OpenStreetMap/Overpass"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

