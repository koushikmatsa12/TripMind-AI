"""Agent monitoring and execution schemas."""
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema
from app.schemas.itinerary import ValidationFinding


class AgentStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    PARTIALLY_COMPLETED = "partially_completed"
    FAILED = "failed"
    SKIPPED = "skipped"


class AgentType(str, Enum):
    ORCHESTRATOR = "orchestrator"
    DESTINATION_RESEARCH = "destination_research"
    PREFERENCE = "preference"
    ROUTE = "route"
    BUDGET = "budget"
    ACCOMMODATION = "accommodation"
    TRANSPORT = "transport"
    WEATHER = "weather"
    ITINERARY_PLANNER = "itinerary_planner"
    CRITIC = "critic"
    REPLANNING = "replanning"
    OPTIMIZATION_ENGINE = "optimization_engine"


class AgentEvent(BaseSchema):
    id: str = Field(..., description="Event UUID")
    run_id: str
    agent_type: AgentType
    status: AgentStatus
    message: str
    data_sources: List[str] = Field(default_factory=list)
    duration_ms: float = 0.0
    payload: Optional[Dict[str, Any]] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AgentRunResponse(BaseSchema):
    id: str
    trip_id: str
    workflow_stage: str = "initialized"
    status: AgentStatus = AgentStatus.PENDING
    started_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None
    events: List[AgentEvent] = Field(default_factory=list)
    findings: List[ValidationFinding] = Field(default_factory=list)
    retry_count: int = 0
    inference_provider: str = "ollama"
    is_feasible: bool = True
