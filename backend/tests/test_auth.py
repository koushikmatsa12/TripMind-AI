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

