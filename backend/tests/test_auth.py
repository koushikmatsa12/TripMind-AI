"""Unit tests for Authentication and User management."""
import pytest
from httpx import AsyncClient

from app.core.security import hash_password, verify_password


def test_password_hashing():
    pw = "SuperSecurePass123!"
    hashed = hash_password(pw)
    assert hashed.startswith("$argon2id$")
    assert verify_password(pw, hashed) is True
    assert verify_password("WrongPassword!", hashed) is False


@pytest.mark.asyncio
async def test_register_and_login_flow(async_client: AsyncClient):
    # Register new user
    reg_payload = {
        "email": "jane.doe@example.com",
        "username": "janedoe",
        "full_name": "Jane Doe",
        "password": "PasswordStrong999!",
        "preferences": {
            "travel_style": ["food", "culture"],
            "pace": "relaxed",
            "interests": ["culinary", "parks"]
        }
    }
    resp = await async_client.post("/api/v1/auth/register", json=reg_payload)
    assert resp.status_code == 201
    data = resp.json()
    assert data["success"] is True
    assert "access_token" in data["data"]
    assert data["data"]["email"] == "jane.doe@example.com"

    # Duplicate registration should return 409
    dup_resp = await async_client.post("/api/v1/auth/register", json=reg_payload)
    assert dup_resp.status_code == 409

    # Login
    login_resp = await async_client.post("/api/v1/auth/login", json={
        "email": "jane.doe@example.com",
        "password": "PasswordStrong999!"
    })
    assert login_resp.status_code == 200
    token = login_resp.json()["data"]["access_token"]

    # Access /me
    me_resp = await async_client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["data"]["username"] == "janedoe"
    assert me_resp.headers.get("cache-control") == "no-store"

    # Change password revokes previous token and returns fresh valid token
    cp_resp = await async_client.post(
        "/api/v1/auth/change-password",
        json={"current_password": "PasswordStrong999!", "new_password": "UpdatedPass2026!"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert cp_resp.status_code == 200
    new_token = cp_resp.json()["data"]["access_token"]
    assert new_token != token

    # Old token is now revoked (401)
    revoked_resp = await async_client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert revoked_resp.status_code == 401

    # Fresh token works cleanly
    fresh_me = await async_client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {new_token}"})
    assert fresh_me.status_code == 200

    # Logout-all revokes even the fresh token
    lo_resp = await async_client.post("/api/v1/auth/logout-all", headers={"Authorization": f"Bearer {new_token}"})
    assert lo_resp.status_code == 200
    after_lo = await async_client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {new_token}"})
    assert after_lo.status_code == 401


@pytest.mark.asyncio
async def test_weak_password_and_rate_limit(async_client: AsyncClient):
    weak_resp = await async_client.post("/api/v1/auth/register", json={
        "email": "weak@example.com",
        "username": "weakuser",
        "full_name": "Weak Pass",
        "password": "onlyletters"
    })
    assert weak_resp.status_code == 422

    # Trigger login brute-force limiter after 12 failed attempts
    for _ in range(12):
        r = await async_client.post("/api/v1/auth/login", json={
            "email": "brute@example.com",
            "password": "WrongPassword1!"
        })
        assert r.status_code == 401

    blocked = await async_client.post("/api/v1/auth/login", json={
        "email": "brute@example.com",
        "password": "WrongPassword1!"
    })
    assert blocked.status_code == 429


@pytest.mark.asyncio
async def test_google_oauth_unconfigured_and_login_flow(async_client: AsyncClient, monkeypatch):
    from app.core.config import settings
    from app.api.v1 import auth as auth_module

    # Without GOOGLE_CLIENT_ID configured
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", None)
    prov_off = await async_client.get("/api/v1/auth/providers")
    assert prov_off.status_code == 200
    assert prov_off.json()["data"]["google"]["enabled"] is False

    unconf = await async_client.post("/api/v1/auth/google", json={"id_token": "x" * 32})
    assert unconf.status_code == 503

    # Configure Google Client ID and verify verified sign-in creates & signs in user
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "test-google-client-id.apps.googleusercontent.com")
    prov_on = await async_client.get("/api/v1/auth/providers")
    assert prov_on.status_code == 200
    assert prov_on.json()["data"]["google"]["enabled"] is True

    async def fake_verify(id_token: str, expected_client_id: str) -> dict:
        if id_token == "bad-token-12345678901234567890":
            raise auth_module.UnauthorizedException("Invalid or expired Google sign-in token")
        return {
            "sub": "google-sub-999111",
            "email": "ananya.rao@gmail.com",
            "email_verified": "true",
            "name": "Ananya Rao",
        }

    monkeypatch.setattr(auth_module, "_verify_google_id_token", fake_verify)

    bad_resp = await async_client.post("/api/v1/auth/google", json={"id_token": "bad-token-12345678901234567890"})
    assert bad_resp.status_code == 401

    ok_resp = await async_client.post("/api/v1/auth/google", json={"id_token": "valid-google-id-token-0123456789"})
    assert ok_resp.status_code == 200
    token_data = ok_resp.json()["data"]
    assert token_data["email"] == "ananya.rao@gmail.com"
    assert token_data["full_name"] == "Ananya Rao"

    me_resp = await async_client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token_data['access_token']}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["data"]["email"] == "ananya.rao@gmail.com"

    # Signing in again reuses same account seamlessly
    repeat_resp = await async_client.post("/api/v1/auth/google", json={"id_token": "valid-google-id-token-0123456789"})
    assert repeat_resp.status_code == 200
    assert repeat_resp.json()["data"]["user_id"] == token_data["user_id"]

