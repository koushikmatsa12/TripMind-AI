"""Group Expense Split and Settlement API Routes."""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.agents.expense_split_agent import ExpenseSplitAgent
from app.api.deps import check_trip_access, require_trip_editor
from app.core.database import get_database
from app.schemas.common import APIResponse
from app.schemas.group import TripRole
from app.schemas.split import GroupSplitLedger, SettlementRecordRequest

router = APIRouter(prefix="/trips/{trip_id}/splits", tags=["Expense Splitting"])
split_agent = ExpenseSplitAgent()


@router.get("", response_model=APIResponse[GroupSplitLedger])
async def get_group_split_ledger(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Calculate the Splitwise-style group expense ledger and minimal settlement transfers."""
    trip, _ = trip_and_role
    trip_id = str(trip["_id"])
    currency = trip.get("currency", "INR")

    # Fetch all members of this trip
    members = await db.group_members.find({"trip_id": trip_id}).to_list(length=100)
    
    # Also include the trip owner if not explicitly in group_members
    owner_id = str(trip.get("owner_id"))
    owner_doc = await db.users.find_one({"_id": owner_id})
    if not any(m.get("user_id") == owner_id for m in members):
        members.append({
            "user_id": owner_id,
            "username": owner_doc.get("username", "Owner") if owner_doc else "Owner",
            "full_name": owner_doc.get("full_name") if owner_doc else "Trip Creator",
            "role": "owner"
        })

    # Fetch all logged expenses
    expenses = await db.expenses.find({"trip_id": trip_id}).to_list(length=500)

    # Compute ledger
    ledger = split_agent.compute_settlements(
        trip_id=trip_id,
        currency=currency,
        members=members,
        expenses=expenses
    )

    # Check for recorded settlements
    recorded_settlements = await db.recorded_settlements.find({"trip_id": trip_id}).to_list(length=100)
    settled_keys = {
        (s["from_user_id"], s["to_user_id"]) for s in recorded_settlements
    }

    for s in ledger.settlements:
        if (s.from_user_id, s.to_user_id) in settled_keys:
            s.is_settled = True

    return APIResponse(data=ledger)


@router.post("/record-settlement", response_model=APIResponse[bool])
async def record_settlement(
    payload: SettlementRecordRequest,
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Mark a mutual debt settlement transaction as completed/paid."""
    trip_id = str(trip["_id"])
    now = datetime.now(timezone.utc)

    record = {
        "trip_id": trip_id,
        "from_user_id": payload.from_user_id,
        "to_user_id": payload.to_user_id,
        "amount": payload.amount,
        "recorded_at": now
    }

    await db.recorded_settlements.insert_one(record)
    return APIResponse(data=True, message="Settlement recorded successfully")

