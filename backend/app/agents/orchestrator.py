"""Trip Orchestrator Agent."""
import asyncio
import logging
import time
from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.agents.accommodation_agent import AccommodationAgent
from app.agents.budget_agent import BudgetAgent
from app.agents.critic import CriticAgent
from app.agents.destination_research import DestinationResearchAgent
from app.agents.itinerary_planner import ItineraryPlannerAgent
from app.agents.preference import PreferenceAgent
from app.agents.replanning import ReplanningAgent
from app.agents.state import WorkflowState
from app.agents.transport_agent import TransportAgent
from app.agents.weather_agent import WeatherAgent
from app.core.config import settings
from app.schemas.agent import AgentEvent, AgentRunResponse, AgentStatus, AgentType
from app.schemas.itinerary import ItineraryResponse, ValidationSeverity
from app.schemas.trip import TripCreate
from app.services.cache import CacheService
from app.services.external.nominatim import NominatimClient
from app.services.external.open_meteo import OpenMeteoClient
from app.services.external.osrm import OSRMClient
from app.services.external.places_provider import PlacesProvider

logger = logging.getLogger("tripmind.orchestrator")


class TripOrchestrator:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.cache_service = CacheService(db)
        self.nominatim_client = NominatimClient(self.cache_service)
        self.osrm_client = OSRMClient(self.cache_service)
        self.weather_client = OpenMeteoClient(self.cache_service)
        self.places_provider = PlacesProvider(self.cache_service)

        # Initialize sub-agents
        self.dest_agent = DestinationResearchAgent(self.places_provider)
        self.pref_agent = PreferenceAgent()
        self.weather_agent = WeatherAgent(self.weather_client)
        self.accomm_agent = AccommodationAgent()
        self.transport_agent = TransportAgent()
        self.planner_agent = ItineraryPlannerAgent(self.osrm_client)
        self.budget_agent = BudgetAgent()
        self.critic_agent = CriticAgent()
        self.replanning_agent = ReplanningAgent()

    async def run(self, trip_id: str, trip_spec: TripCreate) -> WorkflowState:
        """Execute the end-to-end multi-agent travel planning graph."""
        run_id = str(uuid4())
        state = WorkflowState(
            run_id=run_id,
            trip_id=trip_id,
            trip=trip_spec,
            status=AgentStatus.RUNNING,
            current_stage="initialized"
        )

        # 0. Initial orchestrator event
        state.events.append(AgentEvent(
            id=str(uuid4()),
            run_id=run_id,
            agent_type=AgentType.ORCHESTRATOR,
            status=AgentStatus.RUNNING,
            message=f"Starting multi-agent trip planning for '{trip_spec.title}' ({trip_spec.origin.name} -> {trip_spec.destinations[0].name}).",
            data_sources=["User Trip Specification"]
        ))
        await self._persist_run_state(state)

        try:
            # 1. Destination Research
            state.current_stage = "destination_research"
            state = await self.dest_agent.execute(state)
            await self._persist_run_state(state)

            # 2. Preference Ranking
            state.current_stage = "preference_ranking"
            state = self.pref_agent.execute(state)
            await self._persist_run_state(state)

            # 3. Concurrent Research (Weather, Accommodation, Transport)
            state.current_stage = "context_research"
            # Run weather async while running synchronous benchmark agents
            state = await self.weather_agent.execute(state)
            state = self.accomm_agent.execute(state)
            state = self.transport_agent.execute(state)
            await self._persist_run_state(state)

            # 4. Itinerary Planning & Deterministic Stop Sequencing
            state.current_stage = "itinerary_planning"
            state = await self.planner_agent.execute(state)
            await self._persist_run_state(state)

            # 5. Budget Calculation
            state.current_stage = "budget_intelligence"
            state = self.budget_agent.execute(state)
            await self._persist_run_state(state)

            # 6. Critic & Verification
            state.current_stage = "critic_verification"
            state = self.critic_agent.execute(state)
            await self._persist_run_state(state)

            # 7. Bounded Replanning Loop
            while (
                not state.is_feasible
                and state.replan_count < state.max_replans
            ):
                state.current_stage = f"replanning_iteration_{state.replan_count + 1}"
                state = self.replanning_agent.execute(state)
                # Re-calculate budget and re-run critic
                state = self.budget_agent.execute(state)
                state = self.critic_agent.execute(state)
                await self._persist_run_state(state)

            # 8. Final assembly & status
            state.status = AgentStatus.COMPLETED if state.is_feasible else AgentStatus.PARTIALLY_COMPLETED
            state.current_stage = "completed"

            state.events.append(AgentEvent(
                id=str(uuid4()),
                run_id=run_id,
                agent_type=AgentType.ORCHESTRATOR,
                status=state.status,
                message=f"Multi-agent workflow concluded. Status: {state.status.value}. Feasibility: {state.is_feasible}. Replan passes: {state.replan_count}.",
                data_sources=["Multi-Agent Pipeline"]
            ))
            await self._persist_run_state(state)

        except Exception as exc:
            logger.exception("Fatal orchestrator failure: %s", exc)
            state.status = AgentStatus.FAILED
            state.current_stage = "failed"
            state.events.append(AgentEvent(
                id=str(uuid4()),
                run_id=run_id,
                agent_type=AgentType.ORCHESTRATOR,
                status=AgentStatus.FAILED,
                message=f"Orchestrator failed: {str(exc)}",
                data_sources=[]
            ))
            await self._persist_run_state(state)
            raise

        return state

    async def _persist_run_state(self, state: WorkflowState) -> None:
        """Persist agent run and new events to MongoDB."""
        try:
            run_doc = {
                "_id": state.run_id,
                "trip_id": state.trip_id,
                "workflow_stage": state.current_stage,
                "status": state.status.value,
                "is_feasible": state.is_feasible,
                "replan_count": state.replan_count,
                "events_count": len(state.events),
                "findings": [f.model_dump(mode="json") for f in state.validation_findings],
                "updated_at": datetime.now(timezone.utc)
            }
            await self.db.agent_runs.update_one(
                {"_id": state.run_id},
                {"$set": run_doc, "$setOnInsert": {"created_at": datetime.now(timezone.utc)}},
                upsert=True
            )

            # Persist latest events
            if state.events:
                event_docs = [e.model_dump(mode="json") for e in state.events]
                for doc in event_docs:
                    await self.db.agent_events.update_one(
                        {"id": doc["id"]},
                        {"$set": doc},
                        upsert=True
                    )
        except Exception as exc:
            logger.warning("Could not persist agent run state: %s", exc)
