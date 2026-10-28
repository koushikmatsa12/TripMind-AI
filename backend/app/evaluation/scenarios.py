"""Research Benchmark Scenarios (50 reproducible travel planning challenges)."""
from datetime import date, timedelta
from typing import List
from app.schemas.trip import AccommodationType, LocationRef, MustVisitConstraint, PaceLevel, TripCreate


def generate_benchmark_scenarios() -> List[TripCreate]:
    """Generate 50 diverse travel planning benchmark scenarios."""
    scenarios: List[TripCreate] = []

    destinations = [
        LocationRef(name="Paris", display_name="Paris, France", lat=48.8566, lng=2.3522, country="France"),
        LocationRef(name="London", display_name="London, UK", lat=51.5074, lng=-0.1278, country="United Kingdom"),
        LocationRef(name="Tokyo", display_name="Tokyo, Japan", lat=35.6762, lng=139.6503, country="Japan"),
        LocationRef(name="Rome", display_name="Rome, Italy", lat=41.9028, lng=12.4964, country="Italy"),
        LocationRef(name="New York", display_name="New York, USA", lat=40.7128, lng=-74.0060, country="United States"),
    ]

    base_date = date(2026, 6, 1)

    for i in range(50):
        dest = destinations[i % len(destinations)]
        origin = destinations[(i + 1) % len(destinations)]
        
        # Variations in duration: 2, 3, 5, 7, 10 days
        durations = [2, 3, 4, 5, 7, 10]
        duration_days = durations[i % len(durations)]
        start_d = base_date + timedelta(days=i * 2)
        end_d = start_d + timedelta(days=duration_days - 1)

        # Variations in travelers
        travelers_counts = [1, 2, 3, 4, 6]
        travelers = travelers_counts[i % len(travelers_counts)]

        # Variations in budget (some tight, some moderate, some luxury)
        budget_per_day = [45.0, 90.0, 150.0, 300.0, 600.0][i % 5]
        total_b = budget_per_day * duration_days * travelers

        # Injected challenging constraints
        must_visits = []
        if i % 2 == 0:
            if "Paris" in dest.name:
                must_visits.append(MustVisitConstraint(name="Louvre Museum", priority=5))
            elif "London" in dest.name:
                must_visits.append(MustVisitConstraint(name="British Museum", priority=5))
            elif "Tokyo" in dest.name:
                must_visits.append(MustVisitConstraint(name="Senso-ji Temple", priority=5))
            elif "Rome" in dest.name:
                must_visits.append(MustVisitConstraint(name="Colosseum", priority=5))

        paces = [PaceLevel.RELAXED, PaceLevel.MODERATE, PaceLevel.FAST]
        pace = paces[i % len(paces)]

        styles = [
            ["culture", "sightseeing"],
            ["food", "culinary"],
            ["nature", "relaxed"],
            ["history", "architecture"],
            ["budget", "walking"]
        ][i % 5]

        accomm_types = [
            AccommodationType.HOTEL,
            AccommodationType.HOSTEL,
            AccommodationType.APARTMENT,
            AccommodationType.BOUTIQUE
        ]
        accomm = accomm_types[i % len(accomm_types)]

        scenarios.append(TripCreate(
            title=f"Benchmark Scenario #{i + 1:02d} ({dest.name} - {duration_days}d - {travelers} pax)",
            description=f"Automated evaluation scenario with {budget_per_day}$/day budget constraint and {pace.value} pace.",
            origin=origin,
            destinations=[dest],
            start_date=start_d,
            end_date=end_d,
            travelers_count=travelers,
            adults_count=travelers,
            children_count=0,
            total_budget=total_b,
            currency="USD",
            accommodation_type=accomm,
            travel_style=styles,
            interests=["history", "culture", "sightseeing"],
            preferred_transport=["walking", "transit"],
            pace=pace,
            must_visit_places=must_visits,
            excluded_places=["Tourist Trap Souvenir Alley"] if i % 3 == 0 else []
        ))

    return scenarios

