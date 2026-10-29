"""Unit and Integration Tests for Expense Splitter, UPI Settlement, iCalendar Export, Weather Advisory, and Travel Voucher."""
import pytest
from httpx import AsyncClient

from app.agents.expense_split_agent import ExpenseSplitAgent
from app.agents.weather_safety_agent import WeatherSafetyAgent
from app.schemas.trip import TripCreate
from app.services.export_service import ExportService


def test_expense_split_algorithm():
    agent = ExpenseSplitAgent()
    members = [
        {"user_id": "user-raj", "full_name": "Raj Sharma"},
        {"user_id": "user-priya", "full_name": "Priya Patel"},
        {"user_id": "user-amit", "full_name": "Amit Kumar"}
    ]
    # Raj paid ₹6,000 for dinner for everyone
    # Priya paid ₹1,500 for taxi for everyone
    expenses = [
        {"user_id": "user-raj", "user_name": "Raj Sharma", "amount": 6000.0},
        {"user_id": "user-priya", "user_name": "Priya Patel", "amount": 1500.0}
    ]
    # Total spent: 7500. Share per person: 2500
    # Raj: paid 6000, owed 2500 -> +3500
    # Priya: paid 1500, owed 2500 -> -1000
    # Amit: paid 0, owed 2500 -> -2500
    ledger = agent.compute_settlements(
        trip_id="trip-123",
        currency="INR",
        members=members,
        expenses=expenses
    )

    assert ledger.total_group_spending == 7500.0
    assert ledger.member_balances["user-raj"].net_balance == 3500.0
    assert ledger.member_balances["user-priya"].net_balance == -1000.0
    assert ledger.member_balances["user-amit"].net_balance == -2500.0

    assert len(ledger.settlements) >= 1
    # Check that Priya owes Raj ₹1000 and Amit owes Raj ₹2500
    settle_map = {(s.from_user_id, s.to_user_id): s.amount for s in ledger.settlements}
    assert settle_map.get(("user-priya", "user-raj")) == 1000.0
    assert settle_map.get(("user-amit", "user-raj")) == 2500.0

    # Verify UPI link generated for INR
    assert any("upi://pay?" in (s.upi_link or "") for s in ledger.settlements)


def test_weather_safety_agent(sample_trip_create: TripCreate):
    agent = WeatherSafetyAgent()
    resp = agent.evaluate(trip_id="trip-123", trip_spec=sample_trip_create)

    assert resp.trip_id == "trip-123"
    assert resp.comfort_score > 0
    assert len(resp.days_advisories) == 3
    day1 = resp.days_advisories[0]
    assert day1.heat_index_c > 20.0
    assert len(day1.recommended_outdoor_windows) >= 1
    assert len(day1.advisory_notes) >= 1


def test_calendar_ics_generation():
    trip = {"title": "Royal Jaipur Cultural Heritage Tour", "currency": "INR"}
    itinerary = {
        "days": [
            {
                "date": "2026-11-05",
                "activities": [
                    {
                        "id": "act-1",
                        "title": "Amber Palace",
                        "category": "attraction",
                        "cost_amount": 100.0,
                        "cost_currency": "INR",
                        "start_time": "09:30",
                        "end_time": "12:00",
                        "location": {"lat": 26.9855, "lng": 75.8513},
                        "address": "Amer, Jaipur, Rajasthan",
                        "notes": "Explore Sheesh Mahal"
                    }
                ]
            }
        ]
    }
    ics = ExportService.generate_ics(trip, itinerary)
    assert ics.startswith("BEGIN:VCALENDAR")
    assert "BEGIN:VEVENT" in ics
    assert "SUMMARY:Amber Palace (ATTRACTION)" in ics
    assert "GEO:26.9855;75.8513" in ics
    assert ics.endswith("END:VCALENDAR")


def test_travel_voucher_compilation():
    trip = {
        "_id": "672100000000000000000123",
        "title": "Royal Jaipur Cultural Heritage Tour",
        "origin": {"name": "New Delhi"},
        "destinations": [{"name": "Jaipur"}],
        "start_date": "2026-11-05",
        "end_date": "2026-11-08",
        "duration_days": 3,
        "travelers_count": 2,
        "total_budget": 35000.0,
        "currency": "INR"
    }
    itinerary = {
        "days": [
            {
                "day_number": 1,
                "activities": [
                    {
                        "start_time": "09:00",
                        "end_time": "12:00",
                        "title": "Amber Palace",
                        "category": "sightseeing",
                        "cost_amount": 500.0,
                        "address": "Amer Fort, Jaipur"
                    }
                ]
            }
        ]
    }
    v_data = ExportService.generate_voucher_data(trip, itinerary)
    assert "TM-IN-JAIPUR" in v_data["voucher_code"]
    assert v_data["travelers_count"] == 2
    assert v_data["total_planned_cost_inr"] == 500.0
    assert len(v_data["emergency_helplines"]) >= 4
    # Check Indian national emergency numbers exist
    numbers = [h["number"] for h in v_data["emergency_helplines"]]
    assert "112" in numbers
    assert "139" in numbers
    assert "1363" in numbers
    assert "*TRIPMIND AI — TRAVEL VOUCHER & PASS*" in v_data["plain_text_whatsapp_summary"]


@pytest.mark.asyncio
async def test_advanced_features_api(async_client: AsyncClient, auth_headers: dict, sample_trip_create: TripCreate):
    # 1. Create trip
    trip_payload = sample_trip_create.model_dump(mode="json")
    create_resp = await async_client.post("/api/v1/trips/", json=trip_payload, headers=auth_headers)
    assert create_resp.status_code == 201
    trip_id = create_resp.json()["data"]["id"]

    # 2. Add an expense
    expense_payload = {
        "category": "food",
        "amount": 2400.0,
        "currency": "INR",
        "date": "2026-11-06",
        "title": "Dal Baati Churma Dinner at LMB"
    }
    exp_resp = await async_client.post(f"/api/v1/budget/{trip_id}/expenses", json=expense_payload, headers=auth_headers)
    assert exp_resp.status_code == 201

    # 3. Check splits ledger
    split_resp = await async_client.get(f"/api/v1/trips/{trip_id}/splits", headers=auth_headers)
    assert split_resp.status_code == 200
    ledger_data = split_resp.json()["data"]
    assert ledger_data["total_group_spending"] == 2400.0

    # 4. Check weather safety advisory endpoint
    weather_resp = await async_client.get(f"/api/v1/trips/{trip_id}/weather-advisory", headers=auth_headers)
    assert weather_resp.status_code == 200
    w_data = weather_resp.json()["data"]
    assert w_data["comfort_score"] > 0
    assert len(w_data["days_advisories"]) == 3

    # 5. Generate itinerary and check calendar .ics export
    await async_client.post(f"/api/v1/itineraries/{trip_id}/generate", headers=auth_headers)
    cal_resp = await async_client.get(f"/api/v1/trips/{trip_id}/export/calendar.ics", headers=auth_headers)
    assert cal_resp.status_code == 200
    assert "BEGIN:VCALENDAR" in cal_resp.text
    assert "BEGIN:VEVENT" in cal_resp.text

    # 6. Check Travel Voucher endpoint
    voucher_resp = await async_client.get(f"/api/v1/trips/{trip_id}/export/voucher", headers=auth_headers)
    assert voucher_resp.status_code == 200
    v_body = voucher_resp.json()["data"]
    assert "voucher_code" in v_body
    assert len(v_body["emergency_helplines"]) >= 4
    assert len(v_body["stops"]) > 0
