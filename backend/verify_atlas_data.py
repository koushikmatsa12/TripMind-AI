import asyncio
import sys
from app.core.database import db_manager
from app.core.config import settings

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

async def inspect():
    await db_manager.connect()
    db = db_manager.db
    print(f"Connected to Atlas Database: '{settings.MONGODB_DB_NAME}'")
    collections = await db.list_collection_names()
    print("Collections in Atlas:")
    for col in sorted(collections):
        count = await db[col].count_documents({})
        print(f"  - {col}: {count} document(s)")
    
    # Sample a trip and user
    user = await db.users.find_one({}, {"password_hash": 0})
    if user:
        print(f"\nSample User in Atlas: id={user.get('id')}, email={user.get('email')}, name={user.get('full_name')}")
    
    trip = await db.trips.find_one({})
    if trip:
        print(f"Sample Trip in Atlas: id={trip.get('id')}, title='{trip.get('title')}', currency={trip.get('currency')}, budget={trip.get('total_budget')}")
    
    itin = await db.itineraries.find_one({})
    if itin:
        print(f"Sample Itinerary in Atlas: id={itin.get('id')}, trip_id={itin.get('trip_id')}, days={len(itin.get('days', []))}, accommodations={len(itin.get('accommodation_options', []))}, transit={len(itin.get('transport_options', []))}")

    await db_manager.disconnect()

if __name__ == "__main__":
    asyncio.run(inspect())

