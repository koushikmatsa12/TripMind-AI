"""Group collaboration schemas."""
from datetime import datetime, timezone
from enum import Enum
from typing import List, Optional
from pydantic import EmailStr, Field

from app.schemas.common import BaseSchema


class TripRole(str, Enum):
    OWNER = "owner"
    EDITOR = "editor"
    VIEWER = "viewer"


class GroupMemberResponse(BaseSchema):
    id: str
    trip_id: str
    user_id: str
    username: str
    email: str
    full_name: str
    role: TripRole
    individual_budget_limit: Optional[float] = None
    joined_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class InvitationCreate(BaseSchema):
    email: EmailStr
    role: TripRole = TripRole.EDITOR


class InvitationResponse(BaseSchema):
    trip_id: str
    invitation_token: str
    invitation_link: str
    role: TripRole
    expires_at: datetime


class ActivityVoteCreate(BaseSchema):
    activity_id: str
    vote: int = Field(..., ge=-1, le=1)  # +1 = upvote, -1 = downvote, 0 = neutral


class ActivityVoteSummary(BaseSchema):
    activity_id: str
    upvotes: int = 0
    downvotes: int = 0
    score: int = 0
    user_voted: Optional[int] = None


class TripCommentCreate(BaseSchema):
    content: str = Field(..., min_length=1, max_length=1000)
    day_number: Optional[int] = None
    activity_id: Optional[str] = None


class TripCommentResponse(BaseSchema):
    id: str
    trip_id: str
    user_id: str
    user_name: str
    content: str
    day_number: Optional[int] = None
    activity_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
