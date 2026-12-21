"""Authentication API Routes."""
from datetime import datetime, timezone
import re
import time
from uuid import uuid4
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, status
import httpx
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.database import get_database
from app.core.errors import TripMindException, UnauthorizedException
from app.core.rate_limit import get_client_ip, rate_limiter
from app.core.security import create_access_token, hash_password, verify_password
from app.schemas.auth import (
    GoogleAuthRequest,
    PasswordChangeRequest,
    TokenResponse,
    TravelPreferences,
    UserLogin,
    UserRegister,
    UserResponse,
    UserUpdate
)
from app.schemas.common import APIResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


async def _verify_google_id_token(id_token: str, expected_client_id: str) -> dict:
    """Verify a Google Identity Services ID token with Google's OpenID endpoint."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                "https://oauth2.googleapis.com/tokeninfo",
                params={"id_token": id_token},
            )
    except httpx.HTTPError as exc:
        raise TripMindException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to reach Google identity verification service right now.",
            code="GOOGLE_VERIFY_UNAVAILABLE",
        ) from exc

    if resp.status_code != 200:
        raise UnauthorizedException("Invalid or expired Google sign-in token")

    claims = resp.json()
    aud = claims.get("aud")
    iss = claims.get("iss")
    email = (claims.get("email") or "").strip().lower()
    email_verified = str(claims.get("email_verified", "")).lower() == "true"
    sub = claims.get("sub")
    try:
        exp_ts = int(claims.get("exp", 0))
    except (TypeError, ValueError):
        exp_ts = 0

    if (
        aud != expected_client_id
        or iss not in {"accounts.google.com", "https://accounts.google.com"}
        or not email
        or not email_verified
        or not sub
        or exp_ts <= int(time.time())
    ):
        raise UnauthorizedException("Google account verification failed")

    return claims


async def _generate_unique_username(db: AsyncIOMotorDatabase, email: str) -> str:
    """Create a unique URL-safe username derived from the verified Google email."""
    local_part = re.sub(r"[^a-zA-Z0-9_-]", "", email.split("@", 1)[0]).lower()
    base = local_part[:28] if len(local_part) >= 3 else f"traveler{local_part}"
    candidate = base
    for _ in range(5):
        if not await db.users.find_one({"username": candidate}):
            return candidate
        candidate = f"{base[:22]}_{uuid4().hex[:6]}"
    return f"traveler_{uuid4().hex[:8]}"


@router.get("/providers", response_model=APIResponse[dict])
async def get_auth_providers():
    """Return configured sign-in providers so the client enables Google OAuth cleanly."""
    client_id = (settings.GOOGLE_CLIENT_ID or "").strip() or None
    return APIResponse(
        data={
            "google": {
                "enabled": bool(client_id),
                "client_id": client_id,
            }
        }
    )


@router.post("/google", response_model=APIResponse[TokenResponse])
async def google_login(
    req: GoogleAuthRequest,
    request: Request,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Verify Google ID token and issue a TripMind session token."""
    client_id = (settings.GOOGLE_CLIENT_ID or "").strip()
    if not client_id:
        raise TripMindException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google Sign-In is not configured on this server. Set GOOGLE_CLIENT_ID in backend configuration.",
            code="GOOGLE_AUTH_UNCONFIGURED",
        )

    rate_limiter.check(f"google_login:{get_client_ip(request)}", max_requests=15, window_seconds=60)
    claims = await _verify_google_id_token(req.id_token, client_id)

    email = claims["email"].strip().lower()
    google_sub = claims["sub"]
    full_name = (claims.get("name") or email.split("@", 1)[0]).strip()[:100]

    user = await db.users.find_one({"$or": [{"google_sub": google_sub}, {"email": email}]})
    if user:
        if not user.get("is_active", True):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")
        updates = {}
        if not user.get("google_sub"):
            updates["google_sub"] = google_sub
        if not user.get("auth_provider"):
            updates["auth_provider"] = "password+google" if user.get("password_hash") else "google"
        if updates:
            await db.users.update_one({"_id": user["_id"]}, {"$set": updates})
        user_id = str(user["_id"])
        token_version = int(user.get("token_version", 0))
        username = user["username"]
        display_name = user.get("full_name") or full_name
    else:
        username = await _generate_unique_username(db, email)
        user_doc = {
            "email": email,
            "username": username,
            "full_name": full_name,
            "password_hash": "",
            "google_sub": google_sub,
            "auth_provider": "google",
            "is_active": True,
            "is_admin": False,
            "token_version": 0,
            "preferences": TravelPreferences().model_dump(),
            "created_at": datetime.now(timezone.utc),
        }
        result = await db.users.insert_one(user_doc)
        user_id = str(result.inserted_id)
        token_version = 0
        display_name = full_name

    token = create_access_token(subject=user_id, token_version=token_version)
    return APIResponse(
        data=TokenResponse(
            access_token=token,
            user_id=user_id,
            email=email,
            username=username,
            full_name=display_name,
        ),
        message="Signed in with Google",
    )


@router.post("/register", response_model=APIResponse[TokenResponse], status_code=status.HTTP_201_CREATED)
async def register(
    req: UserRegister,
    request: Request,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    rate_limiter.check(f"register:{get_client_ip(request)}", max_requests=8, window_seconds=60)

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
        "token_version": 0,
        "preferences": (req.preferences or TravelPreferences()).model_dump(),
        "created_at": datetime.now(timezone.utc)
    }
    
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    token = create_access_token(subject=user_id, token_version=0)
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
async def login(
    req: UserLogin,
    request: Request,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    client_ip = get_client_ip(request)
    rate_limiter.check(f"login:{client_ip}:{req.email.lower()}", max_requests=12, window_seconds=60)

    user = await db.users.find_one({"email": req.email.lower()})
    if not user or not verify_password(req.password, user.get("password_hash", "")):
        raise UnauthorizedException("Invalid email or password")

    if not user.get("is_active", True):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

    user_id = str(user["_id"])
    token_version = int(user.get("token_version", 0))
    token = create_access_token(subject=user_id, token_version=token_version)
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


@router.post("/change-password", response_model=APIResponse[TokenResponse])
async def change_password(
    req: PasswordChangeRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    if not verify_password(req.current_password, current_user.get("password_hash", "")):
        raise UnauthorizedException("Current password is incorrect")

    if req.current_password == req.new_password:
        raise TripMindException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from your current password",
            code="PASSWORD_UNCHANGED"
        )

    new_hash = hash_password(req.new_password)
    next_version = int(current_user.get("token_version", 0)) + 1

    try:
        q = {"_id": ObjectId(current_user["_id"])}
    except Exception:
        q = {"_id": current_user["_id"]}

    await db.users.update_one(
        q,
        {"$set": {"password_hash": new_hash, "token_version": next_version}}
    )

    fresh_token = create_access_token(subject=current_user["_id"], token_version=next_version)
    return APIResponse(
        data=TokenResponse(
            access_token=fresh_token,
            user_id=current_user["_id"],
            email=current_user["email"],
            username=current_user["username"],
            full_name=current_user["full_name"],
        ),
        message="Password updated and previous sessions revoked."
    )


@router.post("/logout-all", response_model=APIResponse[dict])
async def logout_all_sessions(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    next_version = int(current_user.get("token_version", 0)) + 1
    try:
        q = {"_id": ObjectId(current_user["_id"])}
    except Exception:
        q = {"_id": current_user["_id"]}

    await db.users.update_one(q, {"$set": {"token_version": next_version}})
    return APIResponse(
        data={"revoked": True},
        message="All active sessions have been signed out."
    )
