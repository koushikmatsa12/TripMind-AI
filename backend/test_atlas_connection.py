import asyncio
import sys
from app.core.database import db_manager
from app.core.config import settings

async def main():
    print(f"Testing connection to: {settings.MONGODB_URI}")
    print(f"Database Name: {settings.MONGODB_DB_NAME}")
    await db_manager.connect()
    print(f"Connected: {db_manager.is_connected}, Is Mock: {db_manager.is_mock}")
    health = await db_manager.health_check()
    print(f"Health Check: {health}")
    
    # List collections in the tripmind_ai database
    if db_manager.db is not None:
        collections = await db_manager.db.list_collection_names()
        print(f"Existing collections in '{settings.MONGODB_DB_NAME}': {collections}")
    
    await db_manager.disconnect()
    print("Test completed successfully.")

if __name__ == "__main__":
    asyncio.run(main())

