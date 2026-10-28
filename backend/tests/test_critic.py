"""Tests for Critic Agent and Validation Findings."""
from datetime import date
from app.agents.critic import CriticAgent
from app.agents.state import WorkflowState
from app.schemas.common import GeoPoint, ProvenanceRecord
from app.schemas.itinerary import ActivityCategory, DayPlan, ItineraryActivity, PriceStatus, ValidationSeverity
from app.schemas.trip import LocationRef, MustVisitConstraint, TripCreate


def test_critic_detects_activity_overlap():
    prov = ProvenanceRecord(source_provider="OSM", verification_status="verified")
    
    # Intentionally overlapping activities
    act1 = ItineraryActivity(
        id="act-1", title="Museum Tour", category=ActivityCategory.MUSEUM,
        location=GeoPoint(lat=48.86, lng=2.33), start_time="09:00", end_time="11:30",
        duration_minutes=150, provenance=prov
    )
    act2 = ItineraryActivity(
        id="act-2", title="River Cruise", category=ActivityCategory.ATTRACTION,
        location=GeoPoint(lat=48.85, lng=2.30), start_time="10:30", end_time="12:00",  # Overlaps with act1!
        duration_minutes=90, provenance=prov
    )

    day = DayPlan(
        day_number=1,
        date=date(2026, 6, 1),
        activities=[act1, act2],
        legs=[],
        estimated_day_cost=50.0
    )

    trip = TripCreate(
        title="Test Trip",
        origin=LocationRef(name="London", lat=51.5, lng=-0.1),
        destinations=[LocationRef(name="Paris", lat=48.85, lng=2.35)],
        start_date=date(2026, 6, 1),
        end_date=date(2026, 6, 1),
        total_budget=500.0,
        must_visit_places=[MustVisitConstraint(name="Eiffel Tower")]  # Missing!
    )

    state = WorkflowState(
        run_id="run-1",
        trip_id="trip-1",
        trip=trip,
        days=[day]
    )

    critic = CriticAgent()
    state = critic.execute(state)

    # Must detect OVERLAP_DETECTED
    overlap_findings = [f for f in state.validation_findings if f.rule_code == "OVERLAP_DETECTED"]
    assert len(overlap_findings) >= 1
    assert overlap_findings[0].severity == ValidationSeverity.CRITICAL

    # Must detect MANDATORY_STOP_MISSING
    mv_findings = [f for f in state.validation_findings if f.rule_code == "MANDATORY_STOP_MISSING"]
    assert len(mv_findings) >= 1
    assert mv_findings[0].severity == ValidationSeverity.CRITICAL

    assert state.is_feasible is False

