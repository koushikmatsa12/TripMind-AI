"""End-to-end tests for Multi-Agent Orchestrator Pipeline."""
import pytest
from httpx import AsyncClient

from app.schemas.trip import TripCreate


@pytest.mark.asyncio
async def test_full_itinerary_generation_pipeline(
    async_client: AsyncClient,
    auth_headers: dict,
    sample_trip_create: TripCreate
):
    # 1. Create a trip
    trip_payload = sample_trip_create.model_dump(mode="json")
    create_resp = await async_client.post("/api/v1/trips/", json=trip_payload, headers=auth_headers)
    assert create_resp.status_code == 201
    trip_id = create_resp.json()["data"]["id"]

    # 2. Trigger multi-agent itinerary generation
    gen_resp = await async_client.post(f"/api/v1/itineraries/{trip_id}/generate", headers=auth_headers)
    assert gen_resp.status_code == 201
    itin_data = gen_resp.json()["data"]
    
    assert itin_data["trip_id"] == trip_id
    assert itin_data["version"] == 1
    assert len(itin_data["days"]) == 3
    assert itin_data["total_cost"] > 0

    # Ensure mandatory must-visit constraint is scheduled in activities
    must_visit_term = sample_trip_create.must_visit_places[0].name.lower().split()[0]
    all_activity_titles = [
        act["title"].lower()
        for d in itin_data["days"]
        for act in d["activities"]
    ]
    assert any(must_visit_term in t for t in all_activity_titles)

    # 3. Check agent run history & events
    run_resp = await async_client.get(f"/api/v1/agents/{trip_id}/latest-run", headers=auth_headers)
    assert run_resp.status_code == 200
    run_data = run_resp.json()["data"]
    assert run_data["trip_id"] == trip_id
    assert len(run_data["events"]) >= 5
    
    event_types = {e["agent_type"] for e in run_data["events"]}
    assert "orchestrator" in event_types
    assert "destination_research" in event_types
    assert "preference" in event_types
    assert "itinerary_planner" in event_types
    assert "budget" in event_types
    assert "critic" in event_types

    # 4. Check budget analysis
    budget_resp = await async_client.get(f"/api/v1/budget/{trip_id}", headers=auth_headers)
    assert budget_resp.status_code == 200
    b_data = budget_resp.json()["data"]
    assert b_data["total_budget"] == sample_trip_create.total_budget
    assert b_data["currency"] == sample_trip_create.currency
    assert b_data["total_estimated_cost"] > 0
    assert "accommodation" in b_data["categories"]
    assert "activities" in b_data["categories"]

