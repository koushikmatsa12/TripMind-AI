"""Export API Routes for Calendar (.ics) and Mobile Travel Vouchers."""
import re
from fastapi import APIRouter, Depends, Response, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.api.deps import check_trip_access
from app.core.database import get_database
from app.core.errors import EntityNotFoundException
from app.schemas.common import APIResponse
from app.schemas.group import TripRole
from app.schemas.voucher import TravelVoucherData
from app.services.export_service import ExportService

router = APIRouter(prefix="/trips/{trip_id}/export", tags=["Exports & Calendar"])


@router.get("/calendar.ics")
async def export_calendar_ics(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Generate and download a standard RFC 5545 iCalendar (.ics) file compatible with Google Calendar, Apple Calendar, and Outlook."""
    trip, _ = trip_and_role
    trip_id = str(trip["_id"])

    # Find active itinerary
    itinerary = None
    if trip.get("current_itinerary_id"):
        itinerary = await db.itineraries.find_one({"_id": trip["current_itinerary_id"]})
    if not itinerary:
        itinerary = await db.itineraries.find_one({"trip_id": trip_id}, sort=[("version", -1)])

    if not itinerary:
        raise EntityNotFoundException("Itinerary", f"for trip {trip_id}")

    ics_content = ExportService.generate_ics(trip, itinerary)

    safe_title = re.sub(r"[^\w\s-]", "", trip.get("title", "trip")).strip().replace(" ", "_").lower()
    filename = f"{safe_title}_itinerary.ics"

    return Response(
        content=ics_content,
        media_type="text/calendar",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-cache",
        }
    )


@router.get("/voucher", response_model=APIResponse[TravelVoucherData])
async def get_travel_voucher(
    trip_and_role: tuple[dict, TripRole] = Depends(check_trip_access),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Generate a printable travel voucher & offline travel pass with Indian statutory helplines and schedule."""
    trip, _ = trip_and_role
    trip_id = str(trip["_id"])

    itinerary = None
    if trip.get("current_itinerary_id"):
        itinerary = await db.itineraries.find_one({"_id": trip["current_itinerary_id"]})
    if not itinerary:
        itinerary = await db.itineraries.find_one({"trip_id": trip_id}, sort=[("version", -1)])

    voucher_data = ExportService.generate_voucher_data(trip, itinerary)

    return APIResponse[TravelVoucherData](
        success=True,
        data=TravelVoucherData(**voucher_data),
        message="Travel voucher and offline pass generated successfully."
    )
