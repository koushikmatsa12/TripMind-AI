"""OSRM (Open Source Routing Machine) Client and Route Matrix Service."""
import logging
import math
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
import httpx

from app.core.config import settings
from app.schemas.common import ProvenanceRecord
from app.schemas.itinerary import RouteLeg
from app.services.cache import CacheService

logger = logging.getLogger("tripmind.osrm")


def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great-circle distance between two points in meters."""
    R = 6371000.0  # Earth's radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c


class OSRMClient:
    def __init__(self, cache_service: Optional[CacheService] = None):
        self.base_url = settings.OSRM_BASE_URL.rstrip("/")
        self.cache_service = cache_service

    async def get_route(
        self,
        origin: Tuple[float, float],       # (lat, lng)
        destination: Tuple[float, float],  # (lat, lng)
        mode: str = "driving",             # driving | walking | bicycle
        origin_name: str = "Start",
        dest_name: str = "End"
    ) -> RouteLeg:
        """Calculate route between two geographic coordinates."""
        lat1, lon1 = origin
        lat2, lon2 = destination

        # Handle zero-distance edge case
        if abs(lat1 - lat2) < 0.0001 and abs(lon1 - lon2) < 0.0001:
            return RouteLeg(
                origin_name=origin_name,
                destination_name=dest_name,
                mode=mode,
                distance_meters=0.0,
                duration_seconds=0.0,
                provenance=ProvenanceRecord(
                    source_provider="Internal Deterministic",
                    verification_status="verified",
                    confidence=1.0
                )
            )

        cache_key = None
        if self.cache_service:
            cache_key = CacheService.generate_key("osrm:route", {
                "o": [round(lat1, 5), round(lon1, 5)],
                "d": [round(lat2, 5), round(lon2, 5)],
                "mode": mode
            })
            cached = await self.cache_service.get(cache_key)
            if cached:
                return RouteLeg(**cached)

        # OSRM expects {lng},{lat} in coordinates path
        coords = f"{lon1:.6f},{lat1:.6f};{lon2:.6f},{lat2:.6f}"
        osrm_profile = "car" if mode == "driving" else ("foot" if mode == "walking" else "bike")
        url = f"{self.base_url}/route/v1/{osrm_profile}/{coords}?overview=simplified&geometries=geojson"

        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.get(url)
                if resp.status_code == 200:
                    data = resp.json()
                    if data.get("code") == "Ok" and data.get("routes"):
                        best = data["routes"][0]
                        leg = RouteLeg(
                            origin_name=origin_name,
                            destination_name=dest_name,
                            mode=mode,
                            distance_meters=float(best["distance"]),
                            duration_seconds=float(best["duration"]),
                            geometry=str(best.get("geometry")),
                            provenance=ProvenanceRecord(
                                source_provider="OSRM Project",
                                source_url=url,
                                verification_status="verified",
                                confidence=0.95
                            )
                        )
                        if self.cache_service and cache_key:
                            await self.cache_service.set(
                                cache_key,
                                leg.model_dump(),
                                ttl_seconds=settings.CACHE_TTL_ROUTES_SECONDS,
                                metadata={"provider": "OSRM"}
                            )
                        return leg
        except Exception as exc:
            logger.warning("OSRM request failed (%s). Falling back to geometric road-network model.", exc)

        # Fallback road-network heuristic with clear non-fabricating provenance
        dist_m = haversine_distance_meters(lat1, lon1, lat2, lon2)
        # Apply urban detour factor (1.3x)
        road_distance = dist_m * 1.3
        
        # Approximate speed: driving = 35 km/h (9.7 m/s), walking = 4.5 km/h (1.25 m/s)
        speed_mps = 9.72 if mode == "driving" else (1.25 if mode == "walking" else 4.16)
        duration_s = road_distance / speed_mps

        return RouteLeg(
            origin_name=origin_name,
            destination_name=dest_name,
            mode=mode,
            distance_meters=round(road_distance, 1),
            duration_seconds=round(duration_s, 1),
            provenance=ProvenanceRecord(
                source_provider="Geometric Road-Network Estimator",
                verification_status="estimated",
                confidence=0.80,
                known_limitations="Calculated via haversine distance with 1.3x urban road winding factor due to OSRM unreachable"
            )
        )

    async def get_distance_matrix(
        self,
        coords: List[Tuple[float, float]],  # List of (lat, lng)
        mode: str = "driving"
    ) -> List[List[float]]:
        """Calculate NxN duration matrix in seconds."""
        n = len(coords)
        matrix = [[0.0] * n for _ in range(n)]
        
        if n <= 1:
            return matrix

        # For small to medium matrices, fetch pairwise or batch
        for i in range(n):
            for j in range(n):
                if i != j:
                    leg = await self.get_route(coords[i], coords[j], mode=mode)
                    matrix[i][j] = leg.duration_seconds
        return matrix

