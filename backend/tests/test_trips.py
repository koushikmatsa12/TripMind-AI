"""Unit and integration tests for Trip CRUD operations."""
from datetime import date, timedelta
import pytest
from httpx import AsyncClient

from app.schemas.trip import TripCreate


@pytest.mark.asyncio
async def test_trip_crud_lifecycle(async_client: AsyncClient, auth_headers: dict, sample_trip_create: TripCreate):
    # 1. Create Trip
    payload = sample_trip_create.model_dump(mode="json")
    resp = await async_client.post("/api/v1/trips/", json=payload, headers=auth_headers)
    assert resp.status_code == 201
    created = resp.json()["data"]
    trip_id = created["id"]
    assert created["title"] == "Paris Cultural Getaway"
    assert created["duration_days"] == 3
    assert created["status"] == "draft"
    assert created["invitation_token"] is not None

    # 2. Get Trip
    get_resp = await async_client.get(f"/api/v1/trips/{trip_id}", headers=auth_headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["data"]["id"] == trip_id

    # 3. List Trips
    list_resp = await async_client.get("/api/v1/trips/", headers=auth_headers)
    assert list_resp.status_code == 200
    trips = list_resp.json()["data"]
    assert any(t["id"] == trip_id for t in trips)

    # 4. Update Trip
    patch_resp = await async_client.patch(
        f"/api/v1/trips/{trip_id}",
        json={"title": "Updated Paris Cultural Tour"},
        headers=auth_headers
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["data"]["title"] == "Updated Paris Cultural Tour"

    # 5. Delete Trip
    del_resp = await async_client.delete(f"/api/v1/trips/{trip_id}", headers=auth_headers)
    assert del_resp.status_code == 200

    # Verify 404 after deletion
    post_del_resp = await async_client.get(f"/api/v1/trips/{trip_id}", headers=auth_headers)
    assert post_del_resp.status_code == 404


@pytest.mark.asyncio
async def test_trip_invalid_dates_rejected(async_client: AsyncClient, auth_headers: dict, sample_trip_create: TripCreate):
    payload = sample_trip_create.model_dump(mode="json")
    # Set end date prior to start date
    payload["end_date"] = str(date.today() - timedelta(days=2))
    payload["start_date"] = str(date.today())
    
    resp = await async_client.post("/api/v1/trips/", json=payload, headers=auth_headers)
    assert resp.status_code == 422

