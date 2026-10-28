"""Budget and Expense Tracking API Routes."""
from datetime import datetime, timezone
from typing import List
from bson import ObjectId
from fastapi import APIRouter, Depends, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import check_trip_access, get_current_user, require_trip_editor
from app.core.database import get_database
from app.core.errors import EntityNotFoundException
from app.schemas.budget import BudgetAnalysis, ExpenseCreate, ExpenseResponse
from app.schemas.common import APIResponse
from app.schemas.group import TripRole

router = APIRouter(prefix="/budget", tags=["Budget"])


def doc_to_expense(doc: dict) -> ExpenseResponse:
    doc["id"] = str(doc["_id"])
    doc["trip_id"] = str(doc["trip_id"])
    doc["user_id"] = str(doc["user_id"])
    return ExpenseResponse(**doc)


@router.get("/{trip_id}", response_model=APIResponse[BudgetAnalysis])
async def get_budget_analysis(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    # 1. Cost estimates
    doc = await db.cost_estimates.find_one({"trip_id": trip_id})
    
    # 2. Actual expenses
    expenses = await db.expenses.find({"trip_id": trip_id}).to_list(length=500)
    actual_total = sum(float(e.get("amount", 0.0)) for e in expenses)

    if not doc:
        # Construct baseline analysis if itinerary hasn't been generated yet
        days = trip.get("duration_days", 1)
        travelers = trip.get("travelers_count", 1)
        total_budget = trip.get("total_budget", 1000.0)

        analysis = BudgetAnalysis(
            trip_id=trip_id,
            total_budget=total_budget,
            total_estimated_cost=0.0,
            cost_per_person=0.0,
            cost_per_day=0.0,
            remaining_budget=total_budget,
            utilization_percentage=0.0,
            currency=trip.get("currency", "USD"),
            categories={},
            potential_savings=0.0,
            actual_spending_total=actual_total,
            actual_remaining_budget=round(total_budget - actual_total, 2),
            over_budget=False
        )
        return APIResponse(data=analysis)

    # Update with live actual spending
    doc["actual_spending_total"] = round(actual_total, 2)
    doc["actual_remaining_budget"] = round(doc["total_budget"] - actual_total, 2)
    return APIResponse(data=BudgetAnalysis(**doc))


@router.post("/{trip_id}/expenses", response_model=APIResponse[ExpenseResponse], status_code=status.HTTP_201_CREATED)
async def add_expense(
    req: ExpenseCreate,
    current_user: dict = Depends(get_current_user),
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip_id = str(trip["_id"])
    now = datetime.now(timezone.utc)
    
    expense_doc = req.model_dump(mode="json")
    expense_doc["trip_id"] = trip_id
    expense_doc["user_id"] = current_user["_id"]
    expense_doc["user_name"] = current_user.get("full_name") or current_user.get("username")
    expense_doc["created_at"] = now
    # Ensure category is stored as value
    if hasattr(expense_doc["category"], "value"):
        expense_doc["category"] = expense_doc["category"].value

    result = await db.expenses.insert_one(expense_doc)
    expense_doc["_id"] = str(result.inserted_id)

    return APIResponse(data=doc_to_expense(expense_doc), message="Expense recorded successfully")


@router.get("/{trip_id}/expenses", response_model=APIResponse[List[ExpenseResponse]])
async def list_expenses(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    trip, role = trip_and_role
    trip_id = str(trip["_id"])

    cursor = db.expenses.find({"trip_id": trip_id}).sort("date", -1)
    docs = await cursor.to_list(length=500)
    return APIResponse(data=[doc_to_expense(d) for d in docs])


@router.delete("/{trip_id}/expenses/{expense_id}", response_model=APIResponse[bool])
async def delete_expense(
    expense_id: str,
    trip: dict = Depends(require_trip_editor),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    try:
        q = {"_id": ObjectId(expense_id)}
    except Exception:
        q = {"_id": expense_id}

    res = await db.expenses.delete_one(q)
    if res.deleted_count == 0:
        raise EntityNotFoundException("Expense", expense_id)

    return APIResponse(data=True, message="Expense deleted successfully")
