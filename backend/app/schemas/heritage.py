"""Cultural Heritage and Local Guide schemas."""
from datetime import datetime, timezone
from typing import List, Optional
from pydantic import Field

from app.schemas.common import BaseSchema


class CulturalEtiquetteRule(BaseSchema):
    category: str = Field(..., description="E.g. Temple Etiquette, Attire & Modesty, Photography, Social Greetings")
    title: str
    description: str
    is_strict: bool = True
    tip: Optional[str] = None


class CulinaryHighlight(BaseSchema):
    name: str
    type: str = Field(..., description="E.g. Street Food, Royal Cuisine, Dessert, Beverage")
    description: str
    recommended_locality: Optional[str] = None
    dietary: str = "Vegetarian / Non-Vegetarian"
    safety_tip: Optional[str] = None


class TransitGuidance(BaseSchema):
    mode: str
    tip: str
    payment_method: str = "UPI / Cash / Card"
    safety_note: Optional[str] = None


class UsefulPhrase(BaseSchema):
    phrase: str
    meaning: str
    pronunciation: Optional[str] = None
    usage: Optional[str] = None


class HeritageGuideResponse(BaseSchema):
    trip_id: str
    destination: str
    overview: str
    etiquette_rules: List[CulturalEtiquetteRule]
    culinary_highlights: List[CulinaryHighlight]
    transit_guidance: List[TransitGuidance]
    useful_phrases: List[UsefulPhrase]
    emergency_contacts: dict[str, str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
