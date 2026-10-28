"""Weather Agent."""
import logging
import time
from datetime import timedelta
from uuid import uuid4

from app.agents.state import WorkflowState
from app.schemas.agent import AgentEvent, AgentStatus, AgentType
from app.services.external.open_meteo import OpenMeteoClient

logger = logging.getLogger("tripmind.agent.weather")


class WeatherAgent:
    def __init__(self, weather_client: OpenMeteoClient):
        self.weather_client = weather_client

    async def execute(self, state: WorkflowState) -> WorkflowState:
        t0 = time.time()
        event_id = str(uuid4())

        # Generate list of dates
        trip_dates = []
        curr = state.trip.start_date
        while curr <= state.trip.end_date:
            trip_dates.append(curr)
            curr += timedelta(days=1)

        primary_dest = state.trip.destinations[0]
        weather_map = await self.weather_client.get_weather_for_dates(
            lat=primary_dest.lat,
            lng=primary_dest.lng,
            dates=trip_dates
        )

        state.weather_info = {str(d): info.to_dict() for d, info in weather_map.items()}

        duration_ms = (time.time() - t0) * 1000.0
        forecast_count = sum(1 for v in weather_map.values() if v.is_forecast)
        climate_count = len(weather_map) - forecast_count

        msg = f"Retrieved weather for {len(trip_dates)} days ({forecast_count} live forecasts, {climate_count} historical climate averages)."
        event = AgentEvent(
            id=event_id,
            run_id=state.run_id,
            agent_type=AgentType.WEATHER,
            status=AgentStatus.COMPLETED,
            message=msg,
            data_sources=["Open-Meteo API", "Open-Meteo Climate Archive"],
            duration_ms=round(duration_ms, 1)
        )
        state.events.append(event)
        return state

