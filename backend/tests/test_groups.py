"""Tests for Group Collaboration, Invitations, Voting, and Comments."""
import pytest
from httpx import AsyncClient

from app.schemas.trip import TripCreate


@pytest.mark.asyncio
async def test_group_collaboration_workflow(
    async_client: AsyncClient,
    auth_headers: dict,
    sample_trip_create: TripCreate
):
    # 1. Create trip
    trip_payload = sample_trip_create.model_dump(mode="json")
    create_resp = await async_client.post("/api/v1/trips/", json=trip_payload, headers=auth_headers)
    trip_id = create_resp.json()["data"]["id"]

    # 2. Generate invitation
    inv_resp = await async_client.post(
        f"/api/v1/groups/{trip_id}/invite",
        json={"email": "friend@example.com", "role": "editor"},
        headers=auth_headers
    )
    assert inv_resp.status_code == 200
    token = inv_resp.json()["data"]["invitation_token"]

    # 3. Create second user and accept invitation
    user2_reg = await async_client.post("/api/v1/auth/register", json={
        "email": "friend@example.com",
        "username": "friendtraveler",
        "full_name": "Friend Traveler",
        "password": "PasswordFriend123!"
    })
    token2 = user2_reg.json()["data"]["access_token"]
    headers2 = {"Authorization": f"Bearer {token2}"}

    join_resp = await async_client.post(f"/api/v1/groups/join/{token}", headers=headers2)
    assert join_resp.status_code == 200
    assert join_resp.json()["data"]["trip_id"] == trip_id

    # 4. Check group members
    members_resp = await async_client.get(f"/api/v1/groups/{trip_id}/members", headers=auth_headers)
    assert members_resp.status_code == 200
    members = members_resp.json()["data"]
    assert len(members) == 2

    # 5. Add comment
    comment_resp = await async_client.post(
        f"/api/v1/groups/{trip_id}/comments",
        json={"content": "Can we visit Montmartre around sunset?"},
        headers=headers2
    )
    assert comment_resp.status_code == 201
    assert comment_resp.json()["data"]["content"] == "Can we visit Montmartre around sunset?"

    # 6. Vote on activity
    vote_resp = await async_client.post(
        f"/api/v1/groups/{trip_id}/vote",
        json={"activity_id": "act-louvre-1", "vote": 1},
        headers=headers2
    )
    assert vote_resp.status_code == 200

    votes_list = await async_client.get(f"/api/v1/groups/{trip_id}/votes", headers=headers2)
    assert votes_list.status_code == 200
    v_data = votes_list.json()["data"]
    assert len(v_data) >= 1
    assert v_data[0]["upvotes"] == 1

