"""Preference Agent for multi-criteria ranking and filtering."""
import logging
import time
from typing import List
from uuid import uuid4

from app.agents.state import ScoredPlace, WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType

logger = logging.getLogger("tripmind.agent.preference")


class PreferenceAgent:
    def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        interests = {i.lower() for i in state.trip.interests}
        travel_styles = {s.lower() for s in state.trip.travel_style}
        must_visits = {mv.name.lower(): mv.priority for mv in state.trip.must_visit_places}
        exclusions = {e.lower() for e in state.trip.excluded_places}

        scored_places: List[ScoredPlace] = []

        for p in state.discovered_places:
            norm_name = p.name.lower()
            
            # Check exclusions
            if any(exc in norm_name for exc in exclusions):
                continue  # Excluded

            score = 10.0  # Base score
            reasons = []
            is_mandatory = False

            # Check must-visit constraints
            for mv_name, priority in must_visits.items():
                if mv_name in norm_name or norm_name in mv_name:
                    is_mandatory = True
                    score += 100.0 * priority
                    reasons.append(f"User must-visit requirement (Priority {priority})")
                    break

            # Interest matching
            cat = p.category.lower()
            if cat == "museum" and ("history" in interests or "culture" in travel_styles or "art" in interests):
                score += 25.0
                reasons.append("Matches interest in culture and museums")
            elif cat == "park" and ("nature" in interests or "relaxed" in travel_styles or "walking" in interests):
                score += 20.0
                reasons.append("Matches interest in outdoor nature and parks")
            elif cat == "attraction" and ("sightseeing" in travel_styles or "history" in interests):
                score += 22.0
                reasons.append("Major sightseeing landmark")
            elif cat == "food_meal" and ("food" in interests or "culinary" in interests):
                score += 25.0
                reasons.append("Local culinary experience")

            # Accessibility needs
            if state.trip.accessibility_needs:
                tags = p.tags or {}
                if tags.get("wheelchair") in ("yes", "designated"):
                    score += 15.0
                    reasons.append("Verified wheelchair accessible")

            # Budget sensitivity: if user selected high budget or low budget
            if state.trip.total_budget / max(1, state.trip.duration_days) < 80:
                # Budget traveler prefers lower cost
                if p.estimated_cost == 0:
                    score += 12.0
                    reasons.append("Free admission aligns with budget goals")
                elif p.estimated_cost > 30:
                    score -= 10.0

            scored_places.append(ScoredPlace(
                place=p,
                score=round(score, 1),
                reasons=reasons,
                is_mandatory=is_mandatory
            ))

        # Sort places by score descending
        scored_places.sort(key=lambda x: x.score, reverse=True)
        state.ranked_places = scored_places

        duration_ms = (time.time() - t0) * 1000.0
        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.PREFERENCE,
            status=AgentStatus.COMPLETED,
            message=f"Ranked {len(scored_places)} places using transparent multi-criteria preference function.",
            data_sources=["User Preferences", "Attraction Metadata"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

