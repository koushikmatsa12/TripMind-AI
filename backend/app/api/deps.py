"""FastAPI Dependencies for Authentication, Database, and RBAC."""
from typing import Annotated, Optional
from bson import ObjectId
from fastapi import Depends, Header, Path
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_database
from app.core.errors import EntityNotFoundException, ForbiddenException, UnauthorizedException
from app.core.security import decode_token
from app.schemas.auth import UserResponse
from app.schemas.group import TripRole


async def get_current_user(
    authorization: Annotated[Optional[str], Header()] = None,
    db: AsyncIOMotorDatabase = Depends(get_database)
) -> dict:
    """Validate Bearer token and return active user document."""
    if not authorization or not authorization.startswith("Bearer "):
        raise UnauthorizedException("Missing or malformed Authorization header")
    
    token = authorization.split(" ")[1]
    payload = decode_token(token)
    if not payload or "sub" not in payload:
        raise UnauthorizedException("Invalid or expired token")
    
    user_id = payload["sub"]
    try:
        query = {"_id": ObjectId(user_id)}
    except Exception:
        query = {"_id": user_id}
        
    user = await db.users.find_one(query)
    if not user:
        raise UnauthorizedException("User no longer exists")
    
    if not user.get("is_active", True):
        raise ForbiddenException("User account is inactive")

    if int(payload.get("tv", 0)) != int(user.get("token_version", 0)):
        raise UnauthorizedException("Session expired or revoked. Please sign in again.")
        
    user["_id"] = str(user["_id"])
    return user


async def check_trip_access(
    trip_id: Annotated[str, Path(description="Trip ID")],
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
) -> tuple[dict, TripRole]:
    """Verify that current user has access to the trip and return (trip_doc, user_role)."""
    try:
        t_query = {"_id": ObjectId(trip_id)}
    except Exception:
        t_query = {"_id": trip_id}
        
    trip = await db.trips.find_one(t_query)
    if not trip:
        raise EntityNotFoundException("Trip", trip_id)
        
    trip["_id"] = str(trip["_id"])
    user_id = current_user["_id"]
    
    # Check if owner
    if str(trip.get("owner_id")) == user_id:
        return trip, TripRole.OWNER
        
    # Check group_members collection
    member = await db.group_members.find_one({"trip_id": str(trip["_id"]), "user_id": user_id})
    if member:
        role = TripRole(member.get("role", "viewer"))
        return trip, role
        
    raise ForbiddenException("You do not have access to this trip")


def require_trip_editor(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access)
) -> dict:
    """Require at least EDITOR role (owner or editor)."""
    trip, role = trip_and_role
    if role not in (TripRole.OWNER, TripRole.EDITOR):
        raise ForbiddenException("Editor permissions required for this action")
    return trip


def require_trip_owner(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access)
) -> dict:
    """Require OWNER role."""
    trip, role = trip_and_role
    if role != TripRole.OWNER:
        raise ForbiddenException("Owner permissions required for this action")
    return trip

