"""Tests for Packing List and Cultural Heritage Guide Agents and API."""
import pytest
from app.agents.heritage_guide import HeritageGuideAgent
from app.agents.packing_agent import PackingAgent
from app.schemas.trip import TripCreate


def test_packing_agent_generation(sample_trip_create):
    agent = PackingAgent()
    resp = agent.generate(trip_id="test-trip-123", trip_spec=sample_trip_create)

    assert resp.trip_id == "test-trip-123"
    assert resp.total_items > 10
    assert "clothing" in resp.categories
    assert "weather_gear" in resp.categories
    assert "toiletries_health" in resp.categories
    assert "documents_tech" in resp.categories
    assert "specialty" in resp.categories

    # Check essential items
    all_names = [itm.name for items in resp.categories.values() for itm in items]
    assert any("Walking Shoes" in n or "Sneakers" in n for n in all_names)
    assert any("Sunscreen" in n for n in all_names)
    assert any("Power Bank" in n for n in all_names)


def test_heritage_guide_agent_jaipur(sample_trip_create):
    agent = HeritageGuideAgent()
    resp = agent.generate(trip_id="test-trip-123", trip_spec=sample_trip_create)

    assert resp.trip_id == "test-trip-123"
    assert len(resp.etiquette_rules) >= 1
    assert len(resp.culinary_highlights) >= 1
    assert len(resp.transit_guidance) >= 1
    assert len(resp.useful_phrases) >= 1
    assert "112" in resp.emergency_contacts.values()


@pytest.mark.asyncio
async def test_guides_api_endpoints(async_client, auth_headers, sample_trip_create):
    # 1. Create a trip first
    create_res = await async_client.post(
        "/api/v1/trips/",
        json=sample_trip_create.model_dump(mode="json"),
        headers=auth_headers
    )
    assert create_res.status_code == 201
    trip_id = create_res.json()["data"]["id"]

    # 2. Get packing list
    pack_res = await async_client.get(
        f"/api/v1/trips/{trip_id}/packing-list",
        headers=auth_headers
    )
    assert pack_res.status_code == 200
    pack_data = pack_res.json()["data"]
    assert pack_data["total_items"] > 0
    assert pack_data["packed_items"] == 0

    first_item = pack_data["categories"]["clothing"][0]
    item_id = first_item["id"]

    # 3. Toggle packing item
    toggle_res = await async_client.patch(
        f"/api/v1/trips/{trip_id}/packing-list/items/{item_id}",
        json={"is_packed": True},
        headers=auth_headers
    )
    assert toggle_res.status_code == 200
    updated_pack = toggle_res.json()["data"]
    assert updated_pack["packed_items"] == 1

    # 4. Get cultural heritage guide
    guide_res = await async_client.get(
        f"/api/v1/trips/{trip_id}/heritage-guide",
        headers=auth_headers
    )
    assert guide_res.status_code == 200
    guide_data = guide_res.json()["data"]
    assert len(guide_data["etiquette_rules"]) > 0
    assert len(guide_data["culinary_highlights"]) > 0
