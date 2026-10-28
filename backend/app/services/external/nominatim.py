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
            "paris": LocationRef(name="Paris", display_name="Paris, Île-de-France, France", lat=48.8566, lng=2.3522, country="France"),
            "london": LocationRef(name="London", display_name="London, Greater London, England, United Kingdom", lat=51.5074, lng=-0.1278, country="United Kingdom"),
            "tokyo": LocationRef(name="Tokyo", display_name="Tokyo, Japan", lat=35.6762, lng=139.6503, country="Japan"),
            "new york": LocationRef(name="New York", display_name="New York, NY, United States", lat=40.7128, lng=-74.0060, country="United States"),
            "rome": LocationRef(name="Rome", display_name="Rome, Lazio, Italy", lat=41.9028, lng=12.4964, country="Italy"),
            "barcelona": LocationRef(name="Barcelona", display_name="Barcelona, Catalonia, Spain", lat=41.3851, lng=2.1734, country="Spain"),
            "san francisco": LocationRef(name="San Francisco", display_name="San Francisco, California, United States", lat=37.7749, lng=-122.4194, country="United States"),
            "kyoto": LocationRef(name="Kyoto", display_name="Kyoto, Japan", lat=35.0116, lng=135.7681, country="Japan"),
            "amsterdam": LocationRef(name="Amsterdam", display_name="Amsterdam, North Holland, Netherlands", lat=52.3676, lng=4.9041, country="Netherlands"),
            "sydney": LocationRef(name="Sydney", display_name="Sydney, New South Wales, Australia", lat=-33.8688, lng=151.2093, country="Australia")
        }
        for k, loc in hubs.items():
            if k in q:
                return [loc]
        return []

