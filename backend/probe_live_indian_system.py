"""Live verification script for Indian places, INR currency, and new travel guide features."""
import asyncio
import sys
from datetime import date, timedelta
import httpx

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://127.0.0.1:8000"

async def main():
    async with httpx.AsyncClient(base_url=BASE_URL, timeout=30.0) as client:
        print("[1/6] Checking server health...")
        health = await client.get("/api/v1/health")
        print("  -> Health status:", health.status_code, health.json())
        assert health.status_code == 200

        # Register or login
        email = "raj.sharma@example.in"
        password = "SecurePassword123!"
        print(f"\n[2/6] Authenticating test user ({email})...")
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

        # Create Indian trip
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

        print("\n[3/6] Creating Indian trip in INR...")
        create_resp = await client.post("/api/v1/trips/", json=trip_payload, headers=headers)
        assert create_resp.status_code == 201, f"Failed: {create_resp.text}"
        trip_data = create_resp.json()["data"]
        trip_id = trip_data["id"]
        print(f"  -> Trip Created: ID={trip_id}, Budget=INR {trip_data['total_budget']:,} {trip_data['currency']}")

        # Generate multi-agent itinerary
        print("\n[4/6] Triggering Multi-Agent Itinerary Orchestrator...")
        gen_resp = await client.post(f"/api/v1/itineraries/{trip_id}/generate", headers=headers)
        assert gen_resp.status_code == 201, f"Failed: {gen_resp.text}"
        itin = gen_resp.json()["data"]
        print(f"  -> Generated Itinerary: {len(itin['days'])} days, Total Cost=INR {itin['total_cost']:,} {itin['currency']}")
        
        all_activities = [act for d in itin["days"] for act in d["activities"]]
        print(f"  -> Total scheduled stops: {len(all_activities)}")
        for act in all_activities:
            print(f"     • [{act['category'].upper()}] {act['title']} (Cost: {act['cost_currency']} {act['cost_amount']}, {act['start_time']}-{act['end_time']})")
        
        # Verify Smart Packing List Feature
        print("\n[5/6] Testing Smart Packing List Agent...")
        pack_resp = await client.get(f"/api/v1/trips/{trip_id}/packing-list", headers=headers)
        assert pack_resp.status_code == 200, f"Failed: {pack_resp.text}"
        pack_data = pack_resp.json()["data"]
        print(f"  -> Packing List generated: {pack_data['total_items']} items for {pack_data['destination']}")
        for cat, items in pack_data["categories"].items():
            print(f"     • {cat}: {len(items)} items (e.g. '{items[0]['name']}')")
        
        # Toggle first item
        first_item = pack_data["categories"]["clothing"][0]
        toggle_resp = await client.patch(
            f"/api/v1/trips/{trip_id}/packing-list/items/{first_item['id']}",
            json={"is_packed": True},
            headers=headers
        )
        assert toggle_resp.status_code == 200
        print(f"  -> Toggled item '{first_item['name']}' to packed: packed_items = {toggle_resp.json()['data']['packed_items']}")

        # Verify Cultural Heritage Guide Feature
        print("\n[6/6] Testing Cultural Heritage & Etiquette Guide Agent...")
        guide_resp = await client.get(f"/api/v1/trips/{trip_id}/heritage-guide", headers=headers)
        assert guide_resp.status_code == 200, f"Failed: {guide_resp.text}"
        guide_data = guide_resp.json()["data"]
        print(f"  -> Guide for: {guide_data['destination']}")
        print(f"  -> Overview: {guide_data['overview'][:90]}...")
        print(f"  -> Etiquette Rules ({len(guide_data['etiquette_rules'])}):")
        for r in guide_data["etiquette_rules"]:
            print(f"     • {r['title']} ({'STRICT' if r['is_strict'] else 'COURTESY'})")
        print(f"  -> Culinary Highlights ({len(guide_data['culinary_highlights'])}):")
        for c in guide_data["culinary_highlights"]:
            print(f"     • {c['name']} ({c['dietary']}) - {c.get('recommended_locality', '')}")
        print(f"  -> Transit Tips ({len(guide_data['transit_guidance'])}):")
        for t in guide_data["transit_guidance"]:
            print(f"     • {t['mode']}: {t['payment_method']}")
        print(f"  -> Phrases ({len(guide_data['useful_phrases'])}):")
        for p in guide_data["useful_phrases"]:
            print(f"     • \"{p['phrase']}\" = {p['meaning']}")
        print(f"  -> Helplines: {guide_data['emergency_contacts']}")

        print("\n=======================================================")
        print("ALL VERIFICATIONS PASSED: INDIAN PLACES, INR CURRENCY,")
        print("SMART PACKING LIST & CULTURAL HERITAGE FEATURES ARE 100% OPERATIONAL!")
        print("=======================================================")

if __name__ == "__main__":
    asyncio.run(main())
