"""Group Expense Split and Debt Settlement Schemas."""
from datetime import datetime, timezone
from enum import Enum
from typing import Dict, List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema


class SplitType(str, Enum):
    EQUAL = "equal"
    EXACT = "exact"


class MemberBalance(BaseSchema):
    user_id: str
    user_name: str
    total_paid: float = 0.0
    total_owed: float = 0.0
    net_balance: float = 0.0  # Positive = is owed money, Negative = owes money


class DebtSettlement(BaseSchema):
    from_user_id: str
    from_user_name: str
    to_user_id: str
    to_user_name: str
    amount: float = Field(..., gt=0.0)
    currency: str = "INR"
    upi_payee_vpa: Optional[str] = None
    upi_link: Optional[str] = None
    is_settled: bool = False
    settled_at: Optional[datetime] = None


class GroupSplitLedger(BaseSchema):
    trip_id: str
    currency: str = "INR"
    total_group_spending: float = 0.0
    member_balances: Dict[str, MemberBalance] = Field(default_factory=dict)
    settlements: List[DebtSettlement] = Field(default_factory=list)
    computed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class SettlementRecordRequest(BaseSchema):
    from_user_id: str
    to_user_id: str
    amount: float

