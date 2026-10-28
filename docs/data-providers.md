# TripMind AI — External Data Providers & Attribution

TripMind AI integrates authentic open-access and verified data sources. All external data is handled through dedicated adapter modules with caching and provenance tagging.

---

## 1. Provider Directory

### OpenStreetMap & Nominatim
- **Purpose**: Geocoding, reverse geocoding, and place search.
- **Endpoint**: `https://nominatim.openstreetmap.org`
- **Rate Limit & Policy**: Max 1 request/second, mandatory custom `User-Agent` header (`TripMindAI-TravelPlanner/1.0`).
- **Attribution**: "© OpenStreetMap contributors, licensed under the Open Database License (ODbL)."
- **Caching**: 7 days TTL in MongoDB `cache` collection.

### Open Source Routing Machine (OSRM)
- **Purpose**: Real road routing, driving, walking, and bicycle travel time calculation, and route geometry polylines.
- **Endpoint**: `https://router.project-osrm.org`
- **Fallback**: Haversine geodesic distance with urban road winding factor (1.3x for driving, 1.2x for walking) with explicit provenance notice (`verification_status: estimated`).
- **Caching**: 3 days TTL in MongoDB `cache` collection.

### Open-Meteo Weather API
- **Purpose**: Weather forecasts (0–16 days) and historical climate normals (>16 days).
- **Endpoints**:
  - Live Forecast: `https://api.open-meteo.com/v1/forecast`
  - Historical Climate: `https://archive-api.open-meteo.com/v1/archive`
- **Data Points**: Temperature 2m max/min (°C), precipitation probability max (%), weather description codes.
- **Policy**: Non-commercial open access with attribution.
- **Caching**: 3 hours TTL for forecasts, 30 days for historical climate normals.

### Booking & Hospitality Partner Search Links
- **Purpose**: Genuine deep search links for real hotel and lodging availability (Booking.com and Google Hotels).
- **Policy**: Generates query parameter search links without violating scraping terms or fabricating inventory.

---

## 2. Provenance Schema
Every place and route record includes a `provenance` metadata object:
```json
{
  "source_provider": "OpenStreetMap Overpass API",
  "source_url": "https://www.openstreetmap.org/node/12345678",
  "retrieval_timestamp": "2026-10-28T12:00:00Z",
  "verification_status": "verified",
  "confidence": 0.95,
  "known_limitations": null
}
```
Verification status values:
- `verified`: Verified live from external provider or confirmed by user.
- `retrieved`: Retrieved from provider requiring final user reconfirmation.
- `estimated`: Calculated using deterministic algorithmic models.
- `user_provided`: Explicitly supplied by the traveler.
- `unavailable`: Data currently unreachable.

