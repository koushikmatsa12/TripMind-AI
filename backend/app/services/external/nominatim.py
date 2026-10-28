"""Nominatim OpenStreetMap Geocoding Adapter."""
import logging
from typing import Any, Dict, List, Optional
import httpx

from app.core.config import settings
from app.schemas.common import ProvenanceRecord
from app.schemas.trip import LocationRef
from app.services.cache import CacheService

logger = logging.getLogger("tripmind.nominatim")


class NominatimClient:
    def __init__(self, cache_service: Optional[CacheService] = None):
        self.base_url = settings.NOMINATIM_BASE_URL.rstrip("/")
        self.headers = {"User-Agent": settings.USER_AGENT}
        self.cache_service = cache_service

    async def search(self, query: str, limit: int = 5) -> List[LocationRef]:
        """Search for geographic places by free-form name or address."""
        if not query or len(query.strip()) < 2:
            return []

        cache_key = None
        if self.cache_service:
            cache_key = CacheService.generate_key("nominatim:search", {"q": query.strip().lower(), "limit": limit})
            cached = await self.cache_service.get(cache_key)
            if cached:
                return [LocationRef(**item) for item in cached]

        params = {
            "q": query.strip(),
            "format": "jsonv2",
            "addressdetails": 1,
            "limit": limit
        }

        try:
            async with httpx.AsyncClient(timeout=8.0, headers=self.headers) as client:
                resp = await client.get(f"{self.base_url}/search", params=params)
                if resp.status_code == 200:
                    data = resp.json()
                    results: List[LocationRef] = []
                    for item in data:
                        addr = item.get("address", {})
                        country = addr.get("country")
                        results.append(LocationRef(
                            name=item.get("name") or query.title(),
                            display_name=item.get("display_name"),
                            lat=float(item["lat"]),
                            lng=float(item["lon"]),
                            country=country,
                            osm_id=str(item.get("osm_id", ""))
                        ))
                    
                    if self.cache_service and cache_key:
                        await self.cache_service.set(
                            cache_key,
                            [r.model_dump() for r in results],
                            ttl_seconds=settings.CACHE_TTL_PLACES_SECONDS,
                            metadata={"provider": "Nominatim"}
                        )
                    return results
                else:
                    logger.warning("Nominatim API returned HTTP %s for query '%s'", resp.status_code, query)
        except Exception as exc:
            logger.warning("Nominatim request failed (%s). Checking offline fallback.", exc)

        # Fallback for common famous cities to maintain resilience if public demo server is down
        fallback = self._get_fallback_geocoding(query)
        return fallback

    def _get_fallback_geocoding(self, query: str) -> List[LocationRef]:
        """Deterministic fallback dictionary for popular destinations."""
        q = query.lower().strip()
        hubs = {
            # Indian Destinations
            "jaipur": LocationRef(name="Jaipur", display_name="Jaipur, Rajasthan, India", lat=26.9124, lng=75.7873, country="India"),
            "delhi": LocationRef(name="Delhi", display_name="New Delhi, Delhi, India", lat=28.6139, lng=77.2090, country="India"),
            "new delhi": LocationRef(name="New Delhi", display_name="New Delhi, Delhi, India", lat=28.6139, lng=77.2090, country="India"),
            "varanasi": LocationRef(name="Varanasi", display_name="Varanasi, Uttar Pradesh, India", lat=25.3176, lng=82.9739, country="India"),
            "goa": LocationRef(name="Goa", display_name="Panaji, Goa, India", lat=15.4909, lng=73.8278, country="India"),
            "mumbai": LocationRef(name="Mumbai", display_name="Mumbai, Maharashtra, India", lat=19.0760, lng=72.8777, country="India"),
            "bengaluru": LocationRef(name="Bengaluru", display_name="Bengaluru, Karnataka, India", lat=12.9716, lng=77.5946, country="India"),
            "bangalore": LocationRef(name="Bengaluru", display_name="Bengaluru, Karnataka, India", lat=12.9716, lng=77.5946, country="India"),
            "agra": LocationRef(name="Agra", display_name="Agra, Uttar Pradesh, India", lat=27.1767, lng=78.0081, country="India"),
            "kerala": LocationRef(name="Kerala", display_name="Kochi, Kerala, India", lat=9.9312, lng=76.2673, country="India"),
            "kochi": LocationRef(name="Kochi", display_name="Kochi, Kerala, India", lat=9.9312, lng=76.2673, country="India"),
            "munnar": LocationRef(name="Munnar", display_name="Munnar, Idukki, Kerala, India", lat=10.0889, lng=77.0595, country="India"),
            "manali": LocationRef(name="Manali", display_name="Manali, Himachal Pradesh, India", lat=32.2432, lng=77.1892, country="India"),
            "udaipur": LocationRef(name="Udaipur", display_name="Udaipur, Rajasthan, India", lat=24.5854, lng=73.7125, country="India"),
            "amritsar": LocationRef(name="Amritsar", display_name="Amritsar, Punjab, India", lat=31.6340, lng=74.8723, country="India"),
            "hyderabad": LocationRef(name="Hyderabad", display_name="Hyderabad, Telangana, India", lat=17.3850, lng=78.4867, country="India"),
            "chennai": LocationRef(name="Chennai", display_name="Chennai, Tamil Nadu, India", lat=13.0827, lng=80.2707, country="India"),
            "kolkata": LocationRef(name="Kolkata", display_name="Kolkata, West Bengal, India", lat=22.5726, lng=88.3639, country="India"),
            # International Hubs
            "paris": LocationRef(name="Paris", display_name="Paris, Île-de-France, France", lat=48.8566, lng=2.3522, country="France"),
            "london": LocationRef(name="London", display_name="London, Greater London, England, United Kingdom", lat=51.5074, lng=-0.1278, country="United Kingdom"),
            "tokyo": LocationRef(name="Tokyo", display_name="Tokyo, Japan", lat=35.6762, lng=139.6503, country="Japan"),
            "new york": LocationRef(name="New York", display_name="New York, NY, United States", lat=40.7128, lng=-74.0060, country="United States"),
            "rome": LocationRef(name="Rome", display_name="Rome, Lazio, Italy", lat=41.9028, lng=12.4964, country="Italy"),
            "kyoto": LocationRef(name="Kyoto", display_name="Kyoto, Japan", lat=35.0116, lng=135.7681, country="Japan")
        }
        for k, loc in hubs.items():
            if k in q:
                return [loc]
        return []

