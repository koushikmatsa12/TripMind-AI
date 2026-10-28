"""Budget schemas and expense tracking models."""
from datetime import date, datetime, timezone
from enum import Enum
from typing import Dict, List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema
from app.schemas.itinerary import PriceStatus


class BudgetCategory(str, Enum):
    INTERCITY_TRANSPORT = "intercity_transport"
    LOCAL_TRANSPORT = "local_transport"
    ACCOMMODATION = "accommodation"
    FOOD = "food"
    ACTIVITIES = "activities"
    SHOPPING = "shopping"
    MISCELLANEOUS = "miscellaneous"
    CONTINGENCY = "contingency"


class CategoryEstimate(BaseSchema):
    category: BudgetCategory
    amount: float = Field(default=0.0, ge=0.0)
    per_person: float = Field(default=0.0, ge=0.0)
    per_day: float = Field(default=0.0, ge=0.0)
    price_status: PriceStatus = PriceStatus.ESTIMATED
    is_fixed: bool = False
    description: Optional[str] = None


class BudgetAnalysis(BaseSchema):
    trip_id: str
    total_budget: float
    total_estimated_cost: float
    cost_per_person: float
    cost_per_day: float
    remaining_budget: float
    utilization_percentage: float
    currency: str = "USD"
    categories: Dict[str, CategoryEstimate]
    potential_savings: float = 0.0
    actual_spending_total: float = 0.0
    actual_remaining_budget: float = 0.0
    over_budget: bool = False


class ExpenseCreate(BaseSchema):
    category: BudgetCategory
    amount: float = Field(..., gt=0.0)
    currency: str = "USD"
    date: date
    title: str = Field(..., min_length=1, max_length=100)
    notes: Optional[str] = None


class ExpenseResponse(BaseSchema):
    id: str
    trip_id: str
    user_id: str
    user_name: Optional[str] = None
    category: BudgetCategory
    amount: float
    currency: str
    date: date
    title: str
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
