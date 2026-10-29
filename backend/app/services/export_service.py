"""Export Service: Generates RFC 5545 iCalendar (.ics) files and mobile travel passes."""
from datetime import datetime, timezone
import re
from typing import Any, Dict, List, Optional


class ExportService:
    @staticmethod
    def generate_ics(trip: Dict[str, Any], itinerary: Dict[str, Any]) -> str:
        """Generate a valid RFC 5545 iCalendar string for the entire trip itinerary."""
        trip_title = trip.get("title", "Trip Itinerary")
        clean_title = re.sub(r"[^\w\s-]", "", trip_title)

        now_str = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")

        lines = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//TripMind AI//Travel Planner//EN",
            "CALSCALE:GREGORIAN",
            "METHOD:PUBLISH",
            f"X-WR-CALNAME:{clean_title} (TripMind AI)",
            f"X-WR-TIMEZONE:Asia/Kolkata",
        ]

        days = itinerary.get("days", [])
        for day in days:
            date_str = day.get("date")  # YYYY-MM-DD
            if not date_str:
                continue

            clean_date = date_str.replace("-", "")

            activities = day.get("activities", [])
            for act in activities:
                act_id = act.get("id", "act")
                title = act.get("title", "Activity")
                category = act.get("category", "sightseeing").upper()
                cost = act.get("cost_amount", 0.0)
                currency = act.get("cost_currency", trip.get("currency", "INR"))
                notes = act.get("notes", "") or ""
                address = act.get("address", "") or ""

                start_time = act.get("start_time", "09:00").replace(":", "") + "00"
                end_time = act.get("end_time", "11:00").replace(":", "") + "00"

                location = act.get("location") or {}
                lat = location.get("lat")
                lng = location.get("lng")

                desc = f"Category: {category} | Estimated Cost: {currency} {cost}"
                if notes:
                    desc += f"\\nNotes: {notes}"
                desc += "\\nVerified with TripMind AI Multi-Agent Engine."

                lines.extend([
                    "BEGIN:VEVENT",
                    f"UID:{act_id}@tripmind.ai",
                    f"DTSTAMP:{now_str}",
                    f"DTSTART:{clean_date}T{start_time}",
                    f"DTEND:{clean_date}T{end_time}",
                    f"SUMMARY:{title} ({category})",
                    f"DESCRIPTION:{desc}",
                ])

                if address:
                    lines.append(f"LOCATION:{address}")

                if lat is not None and lng is not None:
                    lines.append(f"GEO:{lat:.4f};{lng:.4f}")

                lines.append("END:VEVENT")

            lines.append("END:VCALENDAR")
        return "\r\n".join(lines)

    @staticmethod
    def generate_voucher_data(trip: Dict[str, Any], itinerary: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Compile a comprehensive Travel Voucher and offline travel booklet."""
        trip_id = str(trip.get("_id") or trip.get("id", "trip"))
        dest_names = [d.get("name", "India") for d in trip.get("destinations", [])]
        primary_dest = dest_names[0] if dest_names else "India"
        dest_code = re.sub(r"[^\w]", "", primary_dest.upper())[:6] or "IND"

        voucher_code = f"TM-IN-{dest_code}-{trip_id[-6:].upper()}"
        origin_name = trip.get("origin", {}).get("name", "Origin")

        # Statutory Indian Helplines
        helplines = [
            {
                "service": "National Emergency Response Support (NERS)",
                "number": "112",
                "coverage": "All-India • 24x7 • Toll-Free",
                "description": "Unified emergency response for Police, Fire, and Ambulance across all Indian States."
            },
            {
                "service": "Indian Railways (RailMadad)",
                "number": "139",
                "coverage": "All-India Railways • 24x7",
                "description": "Train arrival status, security grievances, medical emergency in-transit, passenger help."
            },
            {
                "service": "Incredible India Tourist Helpline",
                "number": "1363",
                "coverage": "Ministry of Tourism • 12 Languages",
                "description": "Official tourist guidance, traveler protection, language interpretation, and local travel advice."
            },
            {
                "service": "National Women Helpline",
                "number": "1091",
                "coverage": "All-India • 24x7",
                "description": "Immediate protection, assistance, and counseling for female travelers."
            },
            {
                "service": "Emergency Medical Services (Ambulance)",
                "number": "108",
                "coverage": "Pan-India • 24x7",
                "description": "Critical emergency care transport and ambulance dispatch."
            }
        ]

        # Extract stops and calculate planned cost
        stops: List[Dict[str, Any]] = []
        total_planned = 0.0

        if itinerary:
            days = itinerary.get("days", [])
            for day in days:
                d_num = day.get("day_number", 1)
                for act in day.get("activities", []):
                    c = float(act.get("cost_amount", 0.0))
                    total_planned += c
                    stops.append({
                        "day_number": d_num,
                        "start_time": act.get("start_time", "09:00"),
                        "end_time": act.get("end_time", "11:00"),
                        "title": act.get("title", "Stop"),
                        "category": act.get("category", "sightseeing"),
                        "cost_inr": c,
                        "location_name": act.get("address") or act.get("location_name") or primary_dest,
                        "notes": act.get("notes") or ""
                    })

        # Curated cultural etiquette highlights
        cultural_highlights = [
            "Remove footwear before stepping inside temple and sanctum thresholds.",
            "Dress modestly when visiting heritage monuments, dargahs, and places of worship.",
            "Use UPI (Google Pay, PhonePe, Paytm) for quick, zero-fee payments even at street tea stalls.",
            "Prefer bottled / RO-purified water and carry an insulated water bottle during hot daylight hours.",
            "Keep emergency contacts (112, 139, 1363) saved in your mobile phone offline."
        ]

        # WhatsApp-friendly offline formatted summary
        summary_lines = [
            "🇮🇳 *TRIPMIND AI — TRAVEL VOUCHER & PASS*",
            f"*Voucher Ref:* `{voucher_code}`",
            f"*Trip:* {trip.get('title', 'Indian Journey')}",
            f"*Route:* {origin_name} ➔ {', '.join(dest_names)}",
            f"*Dates:* {trip.get('start_date')} to {trip.get('end_date')} ({trip.get('duration_days', 3)} Days)",
            f"*Travelers:* {trip.get('travelers_count', 1)} Person(s)",
            f"*Budget Cap:* ₹{trip.get('total_budget', 0):,.0f} | *Planned Cost:* ₹{total_planned:,.0f}",
            "",
            "📋 *DAY-BY-DAY SCHEDULE:*"
        ]

        current_day = None
        for s in stops:
            if s["day_number"] != current_day:
                current_day = s["day_number"]
                summary_lines.append(f"\n*Day {current_day}:*")
            cost_str = f"₹{s['cost_inr']:,.0f}" if s["cost_inr"] > 0 else "Free"
            summary_lines.append(f"  • {s['start_time']}-{s['end_time']} | *{s['title']}* ({s['category'].title()}) [{cost_str}]")

        summary_lines.extend([
            "",
            "🚨 *EMERGENCY HELPLINES:*",
            "  • 112 : National Emergency (Police / Fire / Medical)",
            "  • 139 : Indian Railways RailMadad",
            "  • 1363 : Incredible India Tourist Helpline",
            "  • 1091 : Women Safety Helpline",
            "",
            "✨ *Verified by TripMind AI Multi-Agent Engine*"
        ])

        whatsapp_text = "\n".join(summary_lines)

        return {
            "voucher_code": voucher_code,
            "trip_id": trip_id,
            "title": trip.get("title", "Indian Journey"),
            "origin": origin_name,
            "destinations": dest_names,
            "start_date": str(trip.get("start_date", "")),
            "end_date": str(trip.get("end_date", "")),
            "duration_days": trip.get("duration_days", 1),
            "travelers_count": trip.get("travelers_count", 1),
            "total_budget_inr": float(trip.get("total_budget", 0.0)),
            "total_planned_cost_inr": total_planned,
            "stops": stops,
            "emergency_helplines": helplines,
            "heat_safety_advisory": f"Hydration target 2.5–3.0 L/day. Peak UV exposure window 11:30–15:30. Prefer indoor visits midday.",
            "cultural_etiquette_highlights": cultural_highlights,
            "plain_text_whatsapp_summary": whatsapp_text
        }
