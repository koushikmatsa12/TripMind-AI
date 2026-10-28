"""Smart Packing List Generator Agent."""
import logging
from uuid import uuid4
from typing import Dict, List

from app.schemas.packing import (
    PackingCategory,
    PackingItem,
    PackingListResponse
)
from app.schemas.trip import TripCreate

logger = logging.getLogger("tripmind.agent.packing")


class PackingAgent:
    """Generates intelligent, destination-aware and climate-calibrated packing checklists."""

    def generate(self, trip_id: str, trip_spec: TripCreate, weather_summary: str = "Mild / Sunny") -> PackingListResponse:
        dest_name = trip_spec.destinations[0].name if trip_spec.destinations else "Destination"
        dest_lower = dest_name.lower()
        days = trip_spec.duration_days
        interests = [i.lower() for i in trip_spec.interests]

        is_indian_dest = any(
            k in dest_lower for k in [
                "jaipur", "delhi", "varanasi", "goa", "mumbai", "agra", "kerala",
                "rajasthan", "munnar", "manali", "udaipur", "amritsar", "bengaluru", "chennai"
            ]
        ) or trip_spec.currency.upper() == "INR"

        is_beach = "beach" in interests or "goa" in dest_lower or "kerala" in dest_lower
        is_mountain = any(k in dest_lower for k in ["manali", "shimla", "ladakh", "munnar", "ooty", "darjeeling"])
        is_heritage = any(k in interests for k in ["history", "culture", "monuments"]) or is_indian_dest

        categories: Dict[str, List[PackingItem]] = {
            PackingCategory.CLOTHING.value: [],
            PackingCategory.WEATHER_GEAR.value: [],
            PackingCategory.TOILETRIES_HEALTH.value: [],
            PackingCategory.DOCUMENTS_TECH.value: [],
            PackingCategory.SPECIALTY.value: []
        }

        # 1. Clothing
        shirt_qty = min(days + 1, 6)
        categories[PackingCategory.CLOTHING.value].extend([
            PackingItem(
                id=str(uuid4()),
                name="Breathable Cotton / Linen Tops",
                category=PackingCategory.CLOTHING,
                is_essential=True,
                recommended_qty=shirt_qty,
                notes="Light colors deflect sunlight and breathe well in tropical climates.",
                reason="Daily travel wear"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Modest Full-Length Trousers / Chinos",
                category=PackingCategory.CLOTHING,
                is_essential=True,
                recommended_qty=min(max(2, days // 2), 4),
                notes="Essential for entering religious monuments, temples, and heritage sites with dress codes.",
                reason="Monument & temple decorum"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Cushioned Walking Shoes / Sneakers",
                category=PackingCategory.CLOTHING,
                is_essential=True,
                recommended_qty=1,
                notes="Sturdy shoes for navigating historical cobbled streets, forts, and bazaars.",
                reason="Pedestrian exploration"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Slip-on Sandals / Loafers",
                category=PackingCategory.CLOTHING,
                is_essential=True,
                recommended_qty=1,
                notes="Footwear must be taken off at temple gates. Slip-on shoes save considerable time.",
                reason="Frequent shoe removal at sanctuaries"
            )
        ])

        if is_mountain:
            categories[PackingCategory.CLOTHING.value].extend([
                PackingItem(
                    id=str(uuid4()),
                    name="Thermal Base Layer & Fleece Jacket",
                    category=PackingCategory.CLOTHING,
                    is_essential=True,
                    recommended_qty=2,
                    notes="High-altitude evenings can drop sharply in temperature.",
                    reason="Mountain climate"
                )
            ])
        else:
            categories[PackingCategory.CLOTHING.value].append(
                PackingItem(
                    id=str(uuid4()),
                    name="Light Cardigan / Windcheater",
                    category=PackingCategory.CLOTHING,
                    is_essential=False,
                    recommended_qty=1,
                    notes="Useful in heavily air-conditioned transit, Vande Bharat trains, and flights.",
                    reason="Transit AC comfort"
                )
            )

        if is_beach:
            categories[PackingCategory.CLOTHING.value].append(
                PackingItem(
                    id=str(uuid4()),
                    name="Quick-Dry Swimwear & Beach Cover-Up",
                    category=PackingCategory.CLOTHING,
                    is_essential=True,
                    recommended_qty=2,
                    notes="Quick-drying synthetic or linen for coastal visits.",
                    reason="Coastal & water activities"
                )
            )

        # 2. Weather Gear
        categories[PackingCategory.WEATHER_GEAR.value].extend([
            PackingItem(
                id=str(uuid4()),
                name="UV400 Polarized Sunglasses",
                category=PackingCategory.WEATHER_GEAR,
                is_essential=True,
                recommended_qty=1,
                notes="Cuts glare from white marble monuments and open courtyards.",
                reason="Eye protection from glare"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Sun Hat / Cotton Cap",
                category=PackingCategory.WEATHER_GEAR,
                is_essential=True,
                recommended_qty=1,
                notes="Protects against midday heat during expansive open fort/monument walks.",
                reason="Heat and sun protection"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Insulated Stainless Steel Water Flask",
                category=PackingCategory.WEATHER_GEAR,
                is_essential=True,
                recommended_qty=1,
                notes="Keeps drinking water cold throughout long sightseeing days.",
                reason="Hydration sustainability"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Compact Travel Umbrella / Rain Poncho",
                category=PackingCategory.WEATHER_GEAR,
                is_essential=False,
                recommended_qty=1,
                notes="Dual-purpose: sun shade or sudden shower protection.",
                reason="Weather contingency"
            )
        ])

        # 3. Toiletries & Health
        categories[PackingCategory.TOILETRIES_HEALTH.value].extend([
            PackingItem(
                id=str(uuid4()),
                name="Broad-Spectrum Sunscreen (SPF 50+ PA+++)",
                category=PackingCategory.TOILETRIES_HEALTH,
                is_essential=True,
                recommended_qty=1,
                notes="Reapply every 2-3 hours during outdoor explorations.",
                reason="Skin protection"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Mosquito / Insect Repellent (DEET / Odomos)",
                category=PackingCategory.TOILETRIES_HEALTH,
                is_essential=True,
                recommended_qty=1,
                notes="Critical for evening temple walks, river ghats, and coastal dinners.",
                reason="Vector-borne disease prevention"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Oral Rehydration Salts (ORS) / Electrolyte Sachets",
                category=PackingCategory.TOILETRIES_HEALTH,
                is_essential=True,
                recommended_qty=days * 2,
                notes="Prevents dehydration and heat exhaustion in warm conditions.",
                reason="Electrolyte replenishment"
            ),
            PackingItem(
                id=str(uuid4()),
                name="First Aid & Digestive Wellness Kit",
                category=PackingCategory.TOILETRIES_HEALTH,
                is_essential=True,
                recommended_qty=1,
                notes="Includes antacids, motion sickness pills, band-aids, and antiseptics.",
                reason="Travel health resilience"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Pocket Alcohol Hand Sanitizer & Disinfectant Wipes",
                category=PackingCategory.TOILETRIES_HEALTH,
                is_essential=True,
                recommended_qty=2,
                notes="Handy before sampling local delicacies or after public transport.",
                reason="Hygiene on the go"
            )
        ])

        # 4. Documents & Tech
        categories[PackingCategory.DOCUMENTS_TECH.value].extend([
            PackingItem(
                id=str(uuid4()),
                name="Government Photo ID (Aadhaar / Passport / DL)",
                category=PackingCategory.DOCUMENTS_TECH,
                is_essential=True,
                recommended_qty=1,
                notes="Carrying physical original ID is mandatory for ASI monument entry tickets and hotel check-in.",
                reason="Identity verification"
            ),
            PackingItem(
                id=str(uuid4()),
                name="High-Capacity Power Bank (10,000 - 20,000 mAh)",
                category=PackingCategory.DOCUMENTS_TECH,
                is_essential=True,
                recommended_qty=1,
                notes="Heavy GPS navigation, camera usage, and digital tickets drain phone battery quickly.",
                reason="Uninterrupted connectivity"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Universal Power Adapter & Charging Cables",
                category=PackingCategory.DOCUMENTS_TECH,
                is_essential=True,
                recommended_qty=1,
                notes="Type C / D / M pin standard compatible.",
                reason="Device charging"
            ),
            PackingItem(
                id=str(uuid4()),
                name="Offline Digital Copies & Confirmed Tickets",
                category=PackingCategory.DOCUMENTS_TECH,
                is_essential=True,
                recommended_qty=1,
                notes="Save tickets to Apple Wallet / Google Drive offline; monument network coverage can be patchy.",
                reason="Offline access in low-signal zones"
            )
        ])

        # 5. Specialty & Cultural Gear
        if is_heritage:
            categories[PackingCategory.SPECIALTY.value].extend([
                PackingItem(
                    id=str(uuid4()),
                    name="Cotton Scarf / Dupatta / Stole",
                    category=PackingCategory.SPECIALTY,
                    is_essential=True,
                    recommended_qty=1,
                    notes="Required for covering head at Sikh Gurudwaras, certain temple inner sanctums, and mosques.",
                    reason="Cultural respect"
                ),
                PackingItem(
                    id=str(uuid4()),
                    name="Spare Pair of Thick Cotton Socks",
                    category=PackingCategory.SPECIALTY,
                    is_essential=True,
                    recommended_qty=2,
                    notes="Marble courtyard stones can become burning hot by 11 AM; socks protect feet while bare-foot.",
                    reason="Hot temple floor protection"
                ),
                PackingItem(
                    id=str(uuid4()),
                    name="Small Anti-Theft Day Crossbody Sling Bag",
                    category=PackingCategory.SPECIALTY,
                    is_essential=True,
                    recommended_qty=1,
                    notes="Keeps mobile, wallet, and keys safe in crowded heritage markets.",
                    reason="Urban bazaar security"
                )
            ])

        if is_indian_dest:
            categories[PackingCategory.SPECIALTY.value].append(
                PackingItem(
                    id=str(uuid4()),
                    name="Pre-Configured UPI App & Small Cash Reserve (₹1,000 in ₹100/₹50 notes)",
                    category=PackingCategory.SPECIALTY,
                    is_essential=True,
                    recommended_qty=1,
                    notes="UPI is accepted nearly everywhere in India, but small cash helps for shoe attendants and auto tips.",
                    reason="Seamless local payments"
                )
            )

        total_count = sum(len(items) for items in categories.values())

        tips = [
            f"Planning for {dest_name}: Light natural fabrics (cotton, linen) are recommended for daytime comfort.",
            "Always keep your digital ASI monument QR codes accessible in offline phone storage.",
            "Stay hydrated: Drink bottled, sealed water or RO-purified station water."
        ]

        return PackingListResponse(
            trip_id=trip_id,
            destination=dest_name,
            season_or_weather=weather_summary,
            total_items=total_count,
            packed_items=0,
            categories=categories,
            custom_tips=tips
        )
