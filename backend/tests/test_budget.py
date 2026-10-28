"""Tests for Budget arithmetic calculations and logged expenses."""
from datetime import date
import pytest
from httpx import AsyncClient

from app.schemas.trip import TripCreate


@pytest.mark.asyncio
async def test_budget_and_expenses_lifecycle(
    async_client: AsyncClient,
    auth_headers: dict,
    sample_trip_create: TripCreate
):
    # 1. Create trip
    trip_payload = sample_trip_create.model_dump(mode="json")
    create_resp = await async_client.post("/api/v1/trips/", json=trip_payload, headers=auth_headers)
    trip_id = create_resp.json()["data"]["id"]

    # 2. Add an actual expense
    expense_payload = {
        "category": "food",
        "amount": 42.50,
        "currency": sample_trip_create.currency,
        "date": str(date.today()),
        "title": "Rajasthani Dinner at LMB",
        "notes": "Dinner with sweets"
    }
    exp_resp = await async_client.post(f"/api/v1/budget/{trip_id}/expenses", json=expense_payload, headers=auth_headers)
    assert exp_resp.status_code == 201
    exp_data = exp_resp.json()["data"]
    exp_id = exp_data["id"]
    assert exp_data["amount"] == 42.50

    # 3. List expenses
    list_exp = await async_client.get(f"/api/v1/budget/{trip_id}/expenses", headers=auth_headers)
    assert list_exp.status_code == 200
    assert len(list_exp.json()["data"]) == 1

    # 4. Check budget analysis includes live actual spending
    b_resp = await async_client.get(f"/api/v1/budget/{trip_id}", headers=auth_headers)
    assert b_resp.status_code == 200
    b_data = b_resp.json()["data"]
    assert b_data["actual_spending_total"] == 42.50
    assert b_data["actual_remaining_budget"] == round(sample_trip_create.total_budget - 42.50, 2)

    # 5. Delete expense
    del_resp = await async_client.delete(f"/api/v1/budget/{trip_id}/expenses/{exp_id}", headers=auth_headers)
    assert del_resp.status_code == 200

