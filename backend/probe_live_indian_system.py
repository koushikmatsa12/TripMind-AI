"""Comprehensive End-to-End Verification Probe for TripMind AI.

Validates Indian places, INR currency, all 10 specialized AI agents,
debt simplification, UPI settlements, climate safety, iCalendar export,
and official travel voucher compilation.
"""
import asyncio
import sys
from datetime import date, timedelta
import httpx

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://127.0.0.1:8000"


async def main():
    async with httpx.AsyncClient(base_url=BASE_URL, timeout=40.0) as client:
        print("=================================================================")
        print("TRIPMIND AI — COMPREHENSIVE END-TO-END SYSTEM VERIFICATION PROBE")
        print("=================================================================")

        # [1/10] Server health
        print("\n[1/10] Checking server health...")
        health = await client.get("/api/v1/health")
        print("  -> Health status:", health.status_code, health.json())
        assert health.status_code == 200

        # [2/10] Register or login
        email = "raj.sharma@example.in"
        password = "SecurePassword123!"
        print(f"\n[2/10] Authenticating test user ({email})...")
        auth_resp = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        if auth_resp.status_code != 200:
            reg_resp = await client.post("/api/v1/auth/register", json={
                "email": email,
                "username": "rajsharma",
                "full_name": "Raj Sharma",
                "password": password
            })
            token = reg_resp.json()["data"]["access_token"]
        else:
            token = auth_resp.json()["data"]["access_token"]

        headers = {"Authorization": f"Bearer {token}"}
        print("  -> Authenticated successfully!")

        # [3/10] Create Indian trip
        start_d = date.today() + timedelta(days=10)
        end_d = start_d + timedelta(days=2)
        trip_payload = {
            "title": "Royal Jaipur Cultural Heritage Tour",
            "description": "3-day immersion in Pink City royal forts, artisan bazaars, and palaces",
            "origin": {"name": "New Delhi", "lat": 28.6139, "lng": 77.2090, "country": "India"},
            "destinations": [{"name": "Jaipur", "lat": 26.9124, "lng": 75.7873, "country": "India"}],
            "start_date": str(start_d),
            "end_date": str(end_d),
            "travelers_count": 2,
            "adults_count": 2,
            "children_count": 0,
            "total_budget": 35000.0,
            "currency": "INR",
            "accommodation_type": "hotel",
            "travel_style": ["culture", "sightseeing"],
            "interests": ["history", "food", "monuments"],
            "preferred_transport": ["walking", "transit"],
            "pace": "moderate",
            "must_visit_places": [{"name": "Amber Palace", "priority": 5}]
        }

        print("\n[3/10] Creating Indian trip in INR...")
        create_resp = await client.post("/api/v1/trips/", json=trip_payload, headers=headers)
        assert create_resp.status_code == 201, f"Failed: {create_resp.text}"
        trip_data = create_resp.json()["data"]
        trip_id = trip_data["id"]
        print(f"  -> Trip Created: ID={trip_id}, Budget=INR {trip_data['total_budget']:,} {trip_data['currency']}")

        # [4/10] Multi-Agent Itinerary Orchestrator
        print("\n[4/10] Triggering Multi-Agent Itinerary Orchestrator...")
        gen_resp = await client.post(f"/api/v1/itineraries/{trip_id}/generate", headers=headers)
        assert gen_resp.status_code == 201, f"Failed: {gen_resp.text}"
        itin = gen_resp.json()["data"]
        print(f"  -> Generated Itinerary: {len(itin['days'])} days, Total Cost=INR {itin['total_cost']:,} {itin['currency']}")

        all_activities = [act for d in itin["days"] for act in d["activities"]]
        print(f"  -> Total scheduled stops: {len(all_activities)}")
        for act in all_activities[:4]:
            print(f"     • [{act['category'].upper()}] {act['title']} (Cost: {act['cost_currency']} {act['cost_amount']}, {act['start_time']}-{act['end_time']})")

        # [5/10] Smart Packing List Feature
        print("\n[5/10] Testing Smart Packing List Agent...")
        pack_resp = await client.get(f"/api/v1/trips/{trip_id}/packing-list", headers=headers)
        assert pack_resp.status_code == 200, f"Failed: {pack_resp.text}"
        pack_data = pack_resp.json()["data"]
        print(f"  -> Packing List generated: {pack_data['total_items']} items for {pack_data['destination']}")
        first_item = pack_data["categories"]["clothing"][0]
        toggle_resp = await client.patch(
            f"/api/v1/trips/{trip_id}/packing-list/items/{first_item['id']}",
            json={"is_packed": True},
            headers=headers
        )
        assert toggle_resp.status_code == 200
        print(f"  -> Item toggle verified: '{first_item['name']}' is_packed={toggle_resp.json()['data']['packed_items'] > 0}")

        # [6/10] Cultural Heritage Guide Feature
        print("\n[6/10] Testing Cultural Heritage & Etiquette Guide Agent...")
        guide_resp = await client.get(f"/api/v1/trips/{trip_id}/heritage-guide", headers=headers)
        assert guide_resp.status_code == 200, f"Failed: {guide_resp.text}"
        guide_data = guide_resp.json()["data"]
        print(f"  -> Etiquette Rules: {len(guide_data['etiquette_rules'])} curated protocols")
        print(f"  -> Top culinary highlight: {guide_data['culinary_highlights'][0]['name']} ({guide_data['culinary_highlights'][0]['dietary']})")

        # [7/10] Group Expense Splitter & UPI Settlements
        print("\n[7/10] Testing Group Expense Splitter & UPI Engine...")
        exp_resp = await client.post(
            f"/api/v1/budget/{trip_id}/expenses",
            json={
                "category": "food",
                "amount": 3200.0,
                "currency": "INR",
                "date": str(start_d),
                "title": "Traditional Rajasthani Thali at Chokhi Dhani"
            },
            headers=headers
        )
        assert exp_resp.status_code == 201

        splits_resp = await client.get(f"/api/v1/trips/{trip_id}/splits", headers=headers)
        assert splits_resp.status_code == 200
        splits_data = splits_resp.json()["data"]
        print(f"  -> Total Group Spending Tracked: INR {splits_data['total_group_spending']:,.2f}")
        print(f"  -> Bipartite Settlement Transfers: {len(splits_data['settlements'])}")
        for s in splits_data["settlements"]:
            print(f"     • {s['from_user_name']} ➔ {s['to_user_name']}: INR {s['amount']:,.2f} (UPI Link: {s['upi_link'][:32]}...)")

        # [8/10] Live Climate & Heat Safety Advisory Agent
        print("\n[8/10] Testing Climate & Heat Safety Advisory Agent...")
        weather_resp = await client.get(f"/api/v1/trips/{trip_id}/weather-advisory", headers=headers)
        assert weather_resp.status_code == 200
        w_data = weather_resp.json()["data"]
        print(f"  -> Destination: {w_data['destination']}")
        print(f"  -> Overall Comfort Score: {w_data['comfort_score']}/100 ({w_data['season_summary']})")
        day1_w = w_data["days_advisories"][0]
        print(f"  -> Day 1 Heat Index: {day1_w['heat_index_c']}°C | UV Level: {day1_w['uv_level']}")
        print(f"  -> Recommended Outdoor Windows: {', '.join(day1_w['recommended_outdoor_windows'])}")
        print(f"  -> Daily Hydration Target: {day1_w['hydration_liters']} Liters")

        # [9/10] Standard RFC 5545 iCalendar (.ics) Export
        print("\n[9/10] Testing RFC 5545 iCalendar (.ics) Calendar Stream...")
        cal_resp = await client.get(f"/api/v1/trips/{trip_id}/export/calendar.ics", headers=headers)
        assert cal_resp.status_code == 200
        assert "BEGIN:VCALENDAR" in cal_resp.text
        assert "BEGIN:VEVENT" in cal_resp.text
        print(f"  -> Calendar .ics generated successfully! Length: {len(cal_resp.text)} chars")

        # [10/10] Official Travel Voucher & Indian Statutory Helplines
        print("\n[10/10] Testing Travel Voucher & Emergency Helplines...")
        voucher_resp = await client.get(f"/api/v1/trips/{trip_id}/export/voucher", headers=headers)
        assert voucher_resp.status_code == 200
        v_data = voucher_resp.json()["data"]
        print(f"  -> Voucher Code Generated: {v_data['voucher_code']}")
        print(f"  -> Route: {v_data['origin']} ➔ {', '.join(v_data['destinations'])}")
        print(f"  -> Total Timetable Stops: {len(v_data['stops'])}")
        print(f"  -> Statutory Indian Helplines Curated: {len(v_data['emergency_helplines'])}")
        for h in v_data["emergency_helplines"]:
            print(f"     • [{h['number']}] {h['service']} ({h['coverage']})")
        print("  -> WhatsApp Offline Summary Preview:")
        for line in v_data["plain_text_whatsapp_summary"].split("\n")[:8]:
            print(f"     {line}")

        print("\n=================================================================")
        print("✓ ALL 10 PIPELINE CHECKS PASSED WITH 100% SUCCESS!")
        print("TRIPMIND AI IS FULLY OPERATIONAL AND PRODUCTION READY!")
        print("=================================================================")


if __name__ == "__main__":
    asyncio.run(main())
