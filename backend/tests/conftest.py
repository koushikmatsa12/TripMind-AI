"""Pytest configuration and shared fixtures."""
import asyncio
from datetime import date, timedelta
import pytest
import pytest_asyncio
import mongomock_motor
from httpx import ASGITransport, AsyncClient

from app.core.config import settings
from app.core.database import db_manager
from app.core.rate_limit import rate_limiter
from app.core.security import create_access_token, hash_password
from app.main import app
from app.schemas.trip import AccommodationType, LocationRef, MustVisitConstraint, PaceLevel, TripCreate


@pytest_asyncio.fixture(autouse=True)
async def setup_test_db():
    """Use an isolated mongomock_motor database for tests."""
    rate_limiter.clear()
    mock_client = mongomock_motor.AsyncMongoMockClient()
    db_manager.client = mock_client
    db_manager.db = mock_client["test_tripmind"]
    db_manager.is_mock = True
    db_manager.is_connected = True
    await db_manager.ensure_indexes()
    yield db_manager.db
    rate_limiter.clear()
    mock_client.close()


@pytest_asyncio.fixture
async def async_client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest_asyncio.fixture
async def test_user(setup_test_db):
    db = setup_test_db
    user_doc = {
        "email": "traveler@example.com",
        "username": "traveler1",
        "full_name": "Alex Traveler",
        "password_hash": hash_password("SecretPassword123!"),
        "is_active": True,
        "is_admin": False,
        "preferences": {
            "travel_style": ["culture", "sightseeing"],
            "pace": "moderate",
            "interests": ["history", "museums"]
        }
    }
    res = await db.users.insert_one(user_doc)
    user_doc["_id"] = str(res.inserted_id)
    return user_doc


@pytest.fixture
def auth_headers(test_user):
    token = create_access_token(subject=test_user["_id"])
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def sample_trip_create():
    start_d = date.today() + timedelta(days=5)
    end_d = start_d + timedelta(days=2)
    return TripCreate(
        title="Royal Jaipur Cultural Heritage Tour",
        description="A 3-day exploration of Pink City palaces, historic forts, and artisan bazaars",
        origin=LocationRef(name="New Delhi", lat=28.6139, lng=77.2090, country="India"),
        destinations=[
            LocationRef(name="Jaipur", lat=26.9124, lng=75.7873, country="India")
        ],
        start_date=start_d,
        end_date=end_d,
        travelers_count=2,
        adults_count=2,
        children_count=0,
        total_budget=35000.0,
        currency="INR",
        accommodation_type=AccommodationType.HOTEL,
        travel_style=["culture", "sightseeing"],
        interests=["history", "art", "monuments"],
        preferred_transport=["walking", "transit"],
        pace=PaceLevel.MODERATE,
        must_visit_places=[
            MustVisitConstraint(name="Amber Palace", priority=5)
        ],
        excluded_places=[]
    )
