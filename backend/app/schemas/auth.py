"""Authentication and user schemas."""
from datetime import datetime, timezone
import re
from typing import List, Optional
from pydantic import EmailStr, Field, field_validator

from app.schemas.common import BaseSchema


def _validate_password_strength(value: str) -> str:
    if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
        raise ValueError("Password must contain at least one letter and one number.")
    return value


class TravelPreferences(BaseSchema):
    travel_style: List[str] = Field(default_factory=lambda: ["culture", "sightseeing"])
    pace: str = Field(default="moderate")  # relaxed | moderate | fast
    budget_tier: str = Field(default="moderate")  # budget | moderate | luxury
    interests: List[str] = Field(default_factory=lambda: ["history", "food", "architecture", "nature"])
    dietary_restrictions: List[str] = Field(default_factory=list)
    accessibility_needs: List[str] = Field(default_factory=list)
    preferred_transport: List[str] = Field(default_factory=lambda: ["walking", "transit", "driving"])
    currency: str = Field(default="USD")


class UserRegister(BaseSchema):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50, pattern=r"^[a-zA-Z0-9_-]+$")
    full_name: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=8, max_length=128)
    preferences: Optional[TravelPreferences] = None

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        return _validate_password_strength(v)


class UserLogin(BaseSchema):
    email: EmailStr
    password: str


class GoogleAuthRequest(BaseSchema):
    id_token: str = Field(..., min_length=20)


class PasswordChangeRequest(BaseSchema):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_new_password_strength(cls, v: str) -> str:
        return _validate_password_strength(v)


class TokenResponse(BaseSchema):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    username: str
    full_name: str


class UserResponse(BaseSchema):
    id: str
    email: str
    username: str
    full_name: str
    is_active: bool = True
    is_admin: bool = False
    preferences: TravelPreferences = Field(default_factory=TravelPreferences)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class UserUpdate(BaseSchema):
    full_name: Optional[str] = None
    preferences: Optional[TravelPreferences] = None
