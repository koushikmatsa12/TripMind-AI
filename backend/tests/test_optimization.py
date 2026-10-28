"""Tests for Deterministic Optimization Engine (Stop Sequencing)."""
from app.agents.optimization_engine import DeterministicOptimizationEngine
from app.schemas.common import GeoPoint, ProvenanceRecord
from app.schemas.itinerary import ActivityCategory, ItineraryActivity, PriceStatus


def test_optimization_engine_stop_sequencing():
    # 4 stops in Paris at distinct locations
    prov = ProvenanceRecord(source_provider="OSM", verification_status="verified")
    
    act_a = ItineraryActivity(
        id="act-1", title="Eiffel Tower", category=ActivityCategory.ATTRACTION,
        location=GeoPoint(lat=48.8584, lng=2.2945), start_time="09:00", end_time="10:30",
        duration_minutes=90, provenance=prov
    )
    act_b = ItineraryActivity(
        id="act-2", title="Musée d'Orsay", category=ActivityCategory.MUSEUM,
        location=GeoPoint(lat=48.8599, lng=2.3265), start_time="11:00", end_time="12:30",
        duration_minutes=90, provenance=prov
    )
    act_c = ItineraryActivity(
        id="act-3", title="Louvre Museum", category=ActivityCategory.MUSEUM,
        location=GeoPoint(lat=48.8606, lng=2.3376), start_time="13:30", end_time="15:30",
        duration_minutes=120, provenance=prov
    )
    act_d = ItineraryActivity(
        id="act-4", title="Sainte-Chapelle", category=ActivityCategory.ATTRACTION,
        location=GeoPoint(lat=48.8554, lng=2.3450), start_time="16:00", end_time="17:00",
        duration_minutes=60, provenance=prov
    )

    activities = [act_d, act_a, act_c, act_b]  # Scrambled input order
    depot = (48.8566, 2.3522)  # City center

    optimized = DeterministicOptimizationEngine.optimize_day_stops(activities, depot)
    assert len(optimized) == 4
    # All original activity IDs must be preserved
    assert {a.id for a in optimized} == {"act-1", "act-2", "act-3", "act-4"}

