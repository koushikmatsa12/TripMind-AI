"""Tests for External Services (OSRM, Open-Meteo, Nominatim, PlacesProvider)."""
from datetime import date, timedelta
import pytest

from app.services.external.nominatim import NominatimClient
from app.services.external.open_meteo import OpenMeteoClient
from app.services.external.osrm import OSRMClient, haversine_distance_meters
from app.services.external.places_provider import PlacesProvider


def test_haversine_distance():
    # Paris Eiffel Tower to Louvre Museum (~3.1 km)
    eiffel = (48.8584, 2.2945)
    louvre = (48.8606, 2.3376)
    dist = haversine_distance_meters(eiffel[0], eiffel[1], louvre[0], louvre[1])
    assert 2500 < dist < 3800  # Between 2.5km and 3.8km


@pytest.mark.asyncio
async def test_osrm_route_calculation():
    osrm = OSRMClient()
    eiffel = (48.8584, 2.2945)
    louvre = (48.8606, 2.3376)
    
    leg = await osrm.get_route(
        origin=eiffel,
        destination=louvre,
        mode="driving",
        origin_name="Eiffel Tower",
        dest_name="Louvre Museum"
    )
    assert leg.origin_name == "Eiffel Tower"
    assert leg.destination_name == "Louvre Museum"
    assert leg.distance_meters > 0
    assert leg.duration_seconds > 0
    assert leg.provenance is not None


@pytest.mark.asyncio
async def test_open_meteo_forecast_and_climate():
    meteo = OpenMeteoClient()
    today = date.today()
    future_dates = [today + timedelta(days=2), today + timedelta(days=4)]
    
    weather_map = await meteo.get_weather_for_dates(
        lat=48.8566,
        lng=2.3522,
        dates=future_dates
    )
    assert len(weather_map) == 2
    for d, info in weather_map.items():
        assert info.target_date == d
        assert info.temp_max_c is not None
        assert info.provenance.source_provider is not None


@pytest.mark.asyncio
async def test_nominatim_search_fallback():
    nom = NominatimClient()
    results = await nom.search("Paris")
    assert len(results) > 0
    assert any("paris" in r.name.lower() for r in results)


@pytest.mark.asyncio
async def test_places_provider_curated_and_provenance():
    prov = PlacesProvider()
    places = await prov.get_places_near(lat=48.8566, lng=2.3522, city_name="Paris", radius_meters=10000, limit=10)
    assert len(places) >= 5
    # Ensure Louvre and Eiffel Tower are discovered with valid coordinates
    names = [p.name.lower() for p in places]
    assert any("louvre" in n for n in names)
    for p in places:
        assert p.location.lat != 0.0
        assert p.provenance.verification_status in ("verified", "retrieved")

