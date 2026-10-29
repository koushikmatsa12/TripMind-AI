"""Travel Voucher and Offline Booklet Schemas."""
from typing import List, Optional
from pydantic import Field
from app.schemas.common import BaseSchema


class EmergencyHelpline(BaseSchema):
    service: str = Field(..., description="Name of statutory service")
    number: str = Field(..., description="Dialable telephone number")
    coverage: str = Field(..., description="Geographical / operational availability, e.g. All-India, 24x7")
    description: str = Field(..., description="Actionable purpose of helpline")


class VoucherStop(BaseSchema):
    day_number: int
    start_time: str
    end_time: str
    title: str
    category: str
    cost_inr: float
    location_name: str
    notes: Optional[str] = None


class TravelVoucherData(BaseSchema):
    voucher_code: str = Field(..., description="Unique booking / travel voucher code, e.g. TM-IN-JAIPUR-8421")
    trip_id: str
    title: str
    origin: str
    destinations: List[str]
    start_date: str
    end_date: str
    duration_days: int
    travelers_count: int
    total_budget_inr: float
    total_planned_cost_inr: float
    stops: List[VoucherStop]
    emergency_helplines: List[EmergencyHelpline]
    heat_safety_advisory: Optional[str] = None
    cultural_etiquette_highlights: List[str] = Field(default_factory=list)
    plain_text_whatsapp_summary: str

