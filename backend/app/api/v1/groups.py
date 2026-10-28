"""Group Collaboration API Routes."""
import secrets
from datetime import datetime, timedelta, timezone
from typing import List
from bson import ObjectId
from fastapi import APIRouter, Depends, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import check_trip_access, get_current_user, require_trip_editor, require_trip_owner
from app.core.database import get_database
from app.core.errors import EntityNotFoundException, ForbiddenException, TripMindException
from app.schemas.common import APIResponse
from app.schemas.group import (
    ActivityVoteCreate,
    ActivityVoteSummary,
    GroupMemberResponse,
    InvitationCreate,
    InvitationResponse,
    TripCommentCreate,
    TripCommentResponse,
    TripRole
)

router = APIRouter(prefix="/groups", tags=["Group Collaboration"])


@router.post("/{trip_id}/invite", response_model=APIResponse[InvitationResponse])
async def create_invitation(
    req: InvitationCreate,
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip_id = str(trip["_id"])
    token = secrets.token_urlsafe(16)
    expires_at = datetime.now(timezone.utc) + timedelta(days=14)

    invitation_doc = {
        "trip_id": trip_id,
        "token": token,
        "invited_email": req.email.lower(),
        "role": req.role.value,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc)
    }
    await db.invitations.insert_one(invitation_doc)

    return APIResponse(
        data=InvitationResponse(
            trip_id=trip_id,
            invitation_token=token,
            invitation_link=f"/join/{token}",
            role=req.role,
            expires_at=expires_at
        ),
        message="Invitation link created successfully"
    )


@router.post("/join/{token}", response_model=APIResponse[GroupMemberResponse])
async def join_trip(
    token: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    # Check invitation token in invitations or trip doc
    inv = await db.invitations.find_one({"token": token})
    trip_id = None
    role = TripRole.EDITOR

    if inv:
        if inv.get("expires_at") and inv["expires_at"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
            raise TripMindException(detail="Invitation has expired", code="INVITATION_EXPIRED")
        trip_id = inv["trip_id"]
        role = TripRole(inv.get("role", "editor"))
    else:
        # Check if matches trip's primary invitation_token
        trip = await db.trips.find_one({"invitation_token": token})
        if not trip:
            raise EntityNotFoundException("Invitation", token)
        trip_id = str(trip["_id"])

    user_id = current_user["_id"]

    # Check if already a member or owner
    existing = await db.group_members.find_one({"trip_id": trip_id, "user_id": user_id})
    now = datetime.now(timezone.utc)
    if existing:
        return APIResponse(
            data=GroupMemberResponse(
                id=str(existing["_id"]),
                trip_id=trip_id,
                user_id=user_id,
                username=current_user["username"],
                email=current_user["email"],
                full_name=current_user["full_name"],
                role=TripRole(existing.get("role", "editor")),
                joined_at=existing.get("joined_at", now)
            ),
            message="Already a collaborator on this trip"
        )

    member_doc = {
        "trip_id": trip_id,
        "user_id": user_id,
        "username": current_user["username"],
        "email": current_user["email"],
        "full_name": current_user["full_name"],
        "role": role.value,
        "joined_at": now
    }
    result = await db.group_members.insert_one(member_doc)
    member_doc["id"] = str(result.inserted_id)

    return APIResponse(
        data=GroupMemberResponse(
            id=member_doc["id"],
            trip_id=trip_id,
            user_id=user_id,
            username=current_user["username"],
            email=current_user["email"],
            full_name=current_user["full_name"],
            role=role,
            joined_at=now
        ),
        message="Successfully joined trip"
    )


@router.get("/{trip_id}/members", response_model=APIResponse[List[GroupMemberResponse]])
async def list_group_members(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    # 1. Trip owner
    members: List[GroupMemberResponse] = []
    owner_user = await db.users.find_one({"_id": ObjectId(trip["owner_id"])}) if ObjectId.is_valid(trip["owner_id"]) else await db.users.find_one({"_id": trip["owner_id"]})
    if owner_user:
        members.append(GroupMemberResponse(
            id=str(trip["_id"]) + "-owner",
            trip_id=trip_id,
            user_id=str(owner_user["_id"]),
            username=owner_user["username"],
            email=owner_user["email"],
            full_name=owner_user["full_name"],
            role=TripRole.OWNER,
            joined_at=trip.get("created_at", datetime.now(timezone.utc))
        ))

    # 2. Additional group members
    cursor = db.group_members.find({"trip_id": trip_id})
    raw_members = await cursor.to_list(length=100)
    for m in raw_members:
        members.append(GroupMemberResponse(
            id=str(m["_id"]),
            trip_id=trip_id,
            user_id=str(m["user_id"]),
            username=m.get("username", "Traveler"),
            email=m.get("email", ""),
            full_name=m.get("full_name", "Traveler"),
            role=TripRole(m.get("role", "editor")),
            joined_at=m.get("joined_at", datetime.now(timezone.utc))
        ))

    return APIResponse(data=members)


@router.post("/{trip_id}/vote", response_model=APIResponse[bool])
async def vote_activity(
    req: ActivityVoteCreate,
    current_user: dict = Depends(get_current_user),
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])
    user_id = current_user["_id"]

    query = {"trip_id": trip_id, "activity_id": req.activity_id, "user_id": user_id}
    if req.vote == 0:
        await db.activity_votes.delete_one(query)
    else:
        now = datetime.now(timezone.utc)
        await db.activity_votes.update_one(
            query,
            {"$set": {"vote": req.vote, "updated_at": now}, "$setOnInsert": {"created_at": now}},
            upsert=True
        )

    return APIResponse(data=True, message="Vote recorded")


@router.get("/{trip_id}/votes", response_model=APIResponse[List[ActivityVoteSummary]])
async def list_votes(
    current_user: dict = Depends(get_current_user),
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])
    user_id = current_user["_id"]

    votes = await db.activity_votes.find({"trip_id": trip_id}).to_list(length=1000)
    
    # Aggregate by activity_id
    summary_map = {}
    for v in votes:
        aid = v["activity_id"]
        if aid not in summary_map:
            summary_map[aid] = {"upvotes": 0, "downvotes": 0, "score": 0, "user_voted": None}
        val = v.get("vote", 0)
        if val > 0:
            summary_map[aid]["upvotes"] += 1
            summary_map[aid]["score"] += 1
        elif val < 0:
            summary_map[aid]["downvotes"] += 1
            summary_map[aid]["score"] -= 1

        if v.get("user_id") == user_id:
            summary_map[aid]["user_voted"] = val

    results = [
        ActivityVoteSummary(
            activity_id=aid,
            upvotes=data["upvotes"],
            downvotes=data["downvotes"],
            score=data["score"],
            user_voted=data["user_voted"]
        )
        for aid, data in summary_map.items()
    ]
    return APIResponse(data=results)


@router.post("/{trip_id}/comments", response_model=APIResponse[TripCommentResponse], status_code=status.HTTP_201_CREATED)
async def add_comment(
    req: TripCommentCreate,
    current_user: dict = Depends(get_current_user),
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])
    now = datetime.now(timezone.utc)

    doc = {
        "trip_id": trip_id,
        "user_id": current_user["_id"],
        "user_name": current_user.get("full_name") or current_user.get("username"),
        "content": req.content,
        "day_number": req.day_number,
        "activity_id": req.activity_id,
        "created_at": now
    }
    res = await db.trip_comments.insert_one(doc)
    doc["id"] = str(res.inserted_id)

    return APIResponse(
        data=TripCommentResponse(**doc),
        message="Comment added successfully"
    )


@router.get("/{trip_id}/comments", response_model=APIResponse[List[TripCommentResponse]])
async def list_comments(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    cursor = db.trip_comments.find({"trip_id": trip_id}).sort("created_at", 1)
    docs = await cursor.to_list(length=500)
    
    results = []
    for d in docs:
        d["id"] = str(d["_id"])
        results.append(TripCommentResponse(**d))
        
    return APIResponse(data=results)
