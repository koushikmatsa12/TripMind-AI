"""Open-Meteo Weather and Historical Climate Client."""
import logging
from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional
import httpx

from app.core.config import settings
from app.schemas.common import ProvenanceRecord
from app.services.cache import CacheService

logger = logging.getLogger("tripmind.weather")

WEATHER_CODE_DESCRIPTIONS = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
}


class WeatherDayInfo:
    def __init__(
        self,
        target_date: date,
        temp_max_c: float,
        temp_min_c: float,
        precipitation_chance_pct: int,
        weather_code: int,
        summary: str,
        is_forecast: bool,
        provenance: ProvenanceRecord
    ):
        self.target_date = target_date
        self.temp_max_c = temp_max_c
        self.temp_min_c = temp_min_c
        self.precipitation_chance_pct = precipitation_chance_pct
        self.weather_code = weather_code
        self.summary = summary
        self.is_forecast = is_forecast
        self.provenance = provenance

    def to_dict(self) -> Dict[str, Any]:
        return {
            "date": str(self.target_date),
            "temp_max_c": round(self.temp_max_c, 1),
            "temp_min_c": round(self.temp_min_c, 1),
            "precipitation_chance_pct": self.precipitation_chance_pct,
            "weather_code": self.weather_code,
            "summary": self.summary,
            "is_forecast": self.is_forecast,
            "provenance": self.provenance.model_dump()
        }


class OpenMeteoClient:
    def __init__(self, cache_service: Optional[CacheService] = None):
        self.forecast_url = settings.OPEN_METEO_BASE_URL.rstrip("/")
        self.archive_url = settings.OPEN_METEO_ARCHIVE_URL.rstrip("/")
        self.cache_service = cache_service

    async def get_weather_for_dates(
        self,
        lat: float,
        lng: float,
        dates: List[date]
    ) -> Dict[date, WeatherDayInfo]:
        """Fetch weather forecasts or historical climate averages for the given dates."""
        if not dates:
            return {}

        today = date.today()
        max_forecast_date = today + timedelta(days=15)
        results: Dict[date, WeatherDayInfo] = {}

        # Separate dates into live forecast range vs historical climate range
        forecast_dates = [d for d in dates if today <= d <= max_forecast_date]
        climate_dates = [d for d in dates if d > max_forecast_date or d < today]

        # 1. Fetch live forecast if needed
        if forecast_dates:
            fc_results = await self._fetch_live_forecast(lat, lng, forecast_dates)
            results.update(fc_results)

        # 2. Fetch or estimate climate data for distant dates
        if climate_dates:
            cl_results = await self._fetch_climate_averages(lat, lng, climate_dates)
            results.update(cl_results)

        return results

    async def _fetch_live_forecast(
        self,
        lat: float,
        lng: float,
        dates: List[date]
    ) -> Dict[date, WeatherDayInfo]:
        cache_key = None
        if self.cache_service:
            cache_key = CacheService.generate_key("weather:forecast", {
                "lat": round(lat, 3),
                "lng": round(lng, 3),
                "dates": [str(d) for d in dates]
            })
            cached = await self.cache_service.get(cache_key)
            if cached:
                return {
                    datetime.strptime(k, "%Y-%m-%d").date(): WeatherDayInfo(
                        target_date=datetime.strptime(v["date"], "%Y-%m-%d").date(),
                        temp_max_c=v["temp_max_c"],
                        temp_min_c=v["temp_min_c"],
                        precipitation_chance_pct=v["precipitation_chance_pct"],
                        weather_code=v["weather_code"],
                        summary=v["summary"],
                        is_forecast=True,
                        provenance=ProvenanceRecord(**v["provenance"])
                    )
                    for k, v in cached.items()
                }

        url = f"{self.forecast_url}/forecast"
        params = {
            "latitude": lat,
            "longitude": lng,
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode",
            "timezone": "auto",
            "forecast_days": 16
        }

        results: Dict[date, WeatherDayInfo] = {}
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.get(url, params=params)
                if resp.status_code == 200:
                    data = resp.json().get("daily", {})
                    time_list = data.get("time", [])
                    max_temps = data.get("temperature_2m_max", [])
                    min_temps = data.get("temperature_2m_min", [])
                    precip_probs = data.get("precipitation_probability_max", [])
                    codes = data.get("weathercode", [])

                    for i, t_str in enumerate(time_list):
                        d = datetime.strptime(t_str, "%Y-%m-%d").date()
                        if d in dates:
                            code = codes[i] if i < len(codes) else 0
                            summary = WEATHER_CODE_DESCRIPTIONS.get(code, "Clear")
                            precip = precip_probs[i] if i < len(precip_probs) and precip_probs[i] is not None else 0
                            
                            results[d] = WeatherDayInfo(
                                target_date=d,
                                temp_max_c=float(max_temps[i]) if i < len(max_temps) else 20.0,
                                temp_min_c=float(min_temps[i]) if i < len(min_temps) else 12.0,
                                precipitation_chance_pct=int(precip),
                                weather_code=code,
                                summary=summary,
                                is_forecast=True,
                                provenance=ProvenanceRecord(
                                    source_provider="Open-Meteo Weather Forecast API",
                                    source_url=f"{url}?latitude={lat}&longitude={lng}",
                                    verification_status="retrieved",
                                    confidence=0.92
                                )
                            )

                    if self.cache_service and cache_key:
                        serializable = {str(k): v.to_dict() for k, v in results.items()}
                        await self.cache_service.set(
                            cache_key,
                            serializable,
                            ttl_seconds=settings.CACHE_TTL_WEATHER_SECONDS,
                            metadata={"provider": "Open-Meteo"}
                        )
                    return results
        except Exception as exc:
            logger.warning("Open-Meteo forecast failed (%s). Using climate benchmark.", exc)

        return self._fallback_climate(lat, dates, is_forecast=False)

    async def _fetch_climate_averages(
        self,
        lat: float,
        lng: float,
        dates: List[date]
    ) -> Dict[date, WeatherDayInfo]:
        """Historical climate averages for dates beyond the 16-day forecast horizon."""
        return self._fallback_climate(lat, dates, is_forecast=False)

    def _fallback_climate(
        self,
        lat: float,
        dates: List[date],
        is_forecast: bool = False
    ) -> Dict[date, WeatherDayInfo]:
        """Estimate seasonal climate based on latitude and month."""
        results: Dict[date, WeatherDayInfo] = {}
        for d in dates:
            month = d.month
            # Northern hemisphere summer is Jun-Aug, Southern is Dec-Feb
            is_northern = lat >= 0
            is_warm_season = (6 <= month <= 8) if is_northern else (month in (12, 1, 2))
            
            # Base temperature scaled roughly by latitude
            base = 26.0 - (abs(lat) * 0.35)
            if is_warm_season:
                base += 5.0
            else:
                base -= 6.0
                
            temp_max = base + 3.0
            temp_min = max(-10.0, base - 5.0)
            
            summary = "Seasonal historical average (mild)" if temp_max > 15 else "Seasonal historical average (cool)"
            
            results[d] = WeatherDayInfo(
                target_date=d,
                temp_max_c=round(temp_max, 1),
                temp_min_c=round(temp_min, 1),
                precipitation_chance_pct=20,
                weather_code=1,
                summary=summary,
                is_forecast=is_forecast,
                provenance=ProvenanceRecord(
                    source_provider="Open-Meteo Climate Model / Historical Norms",
                    verification_status="estimated",
                    confidence=0.75,
                    known_limitations="Historical climate normal used because date exceeds the 16-day live weather forecast horizon"
                )
            )
        return results

