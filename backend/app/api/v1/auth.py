"""Authentication API Routes."""
from datetime import datetime, timezone
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import get_current_user
from app.core.database import get_database
from app.core.errors import TripMindException, UnauthorizedException
from app.core.security import create_access_token, hash_password, verify_password
from app.schemas.auth import (
    TokenResponse,
    TravelPreferences,
    UserLogin,
    UserRegister,
    UserResponse,
    UserUpdate
)
from app.schemas.common import APIResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=APIResponse[TokenResponse], status_code=status.HTTP_201_CREATED)
async def register(req: UserRegister, db: AsyncIOMotorDatabase = Depends(get_database)):
    # Check if user already exists
    existing = await db.users.find_one({"$or": [{"email": req.email.lower()}, {"username": req.username.lower()}]})
    if existing:
        raise TripMindException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email or username already exists",
            code="USER_ALREADY_EXISTS"
        )

    # Hash password with Argon2id
    hashed = hash_password(req.password)
    user_doc = {
        "email": req.email.lower(),
        "username": req.username.lower(),
        "full_name": req.full_name,
        "password_hash": hashed,
        "is_active": True,
        "is_admin": False,
        "preferences": (req.preferences or TravelPreferences()).model_dump(),
        "created_at": datetime.now(timezone.utc)
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    token = create_access_token(subject=user_id)
    return APIResponse(
        data=TokenResponse(
            access_token=token,
            user_id=user_id,
            email=user_doc["email"],
            username=user_doc["username"],
            full_name=user_doc["full_name"]
        ),
        message="User registered successfully"
    )


@router.post("/login", response_model=APIResponse[TokenResponse])
async def login(req: UserLogin, db: AsyncIOMotorDatabase = Depends(get_database)):
    user = await db.users.find_one({"email": req.email.lower()})
    if not user or not verify_password(req.password, user.get("password_hash", "")):
        raise UnauthorizedException("Invalid email or password")

    if not user.get("is_active", True):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

    user_id = str(user["_id"])
    token = create_access_token(subject=user_id)
    return APIResponse(
        data=TokenResponse(
            access_token=token,
            user_id=user_id,
            email=user["email"],
            username=user["username"],
            full_name=user["full_name"]
        ),
        message="Login successful"
    )


@router.get("/me", response_model=APIResponse[UserResponse])
async def get_me(current_user: dict = Depends(get_current_user)):
    return APIResponse(
        data=UserResponse(
            id=current_user["_id"],
            email=current_user["email"],
            username=current_user["username"],
            full_name=current_user["full_name"],
            is_active=current_user.get("is_active", True),
            is_admin=current_user.get("is_admin", False),
            preferences=TravelPreferences(**current_user.get("preferences", {})),
            created_at=current_user.get("created_at", datetime.now(timezone.utc))
        )
    )


@router.patch("/me", response_model=APIResponse[UserResponse])
async def update_me(
    req: UserUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    updates = {}
    if req.full_name is not None:
        updates["full_name"] = req.full_name
    if req.preferences is not None:
        updates["preferences"] = req.preferences.model_dump()

    if updates:
        try:
            q = {"_id": ObjectId(current_user["_id"])}
        except Exception:
            q = {"_id": current_user["_id"]}
        await db.users.update_one(q, {"$set": updates})
        updated = await db.users.find_one(q)
    else:
        updated = current_user

    return APIResponse(
        data=UserResponse(
            id=str(updated["_id"]),
            email=updated["email"],
            username=updated["username"],
            full_name=updated["full_name"],
            is_active=updated.get("is_active", True),
            is_admin=updated.get("is_admin", False),
            preferences=TravelPreferences(**updated.get("preferences", {})),
            created_at=updated.get("created_at", datetime.now(timezone.utc))
        ),
        message="Profile updated successfully"
    )
