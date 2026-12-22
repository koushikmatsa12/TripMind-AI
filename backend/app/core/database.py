"""Database connection manager supporting Motor AsyncIOMotorClient and mongomock_motor."""
import logging
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

from app.core.config import settings

logger = logging.getLogger("tripmind.database")


class DatabaseManager:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None
    is_mock: bool = False
    is_connected: bool = False

    async def connect(self) -> None:
        """Initialize database connection, check availability and set up indexes."""
        if settings.MONGODB_FORCE_MOCK:
            logger.info("MONGODB_FORCE_MOCK is set. Using mongomock_motor.")
            self._init_mock()
            await self.ensure_indexes()
            return

        try:
            logger.info("Connecting to MongoDB at %s ...", settings.MONGODB_URI)
            import certifi
            self.client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=5000,
                tlsCAFile=certifi.where(),
                uuidRepresentation="standard"
            )
            # Verify connectivity via ping
            await self.client.admin.command("ping")
            self.db = self.client[settings.MONGODB_DB_NAME]
            self.is_connected = True
            self.is_mock = False
            logger.info("Successfully connected to live MongoDB database: %s", settings.MONGODB_DB_NAME)
            await self.ensure_indexes()
        except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as exc:
            if settings.ENVIRONMENT == "production":
                self.is_connected = False
                logger.error("CRITICAL: Failed to connect to production MongoDB: %s", exc)
                raise ConnectionError(f"Cannot connect to production MongoDB: {exc}")
            
            logger.warning("Live MongoDB not reachable (%s). Falling back to mongomock-motor for local development/testing.", exc)
            self._init_mock()
            await self.ensure_indexes()

    def _init_mock(self) -> None:
        """Initialize in-process async mock database for resilient testing and local development."""
        import mongomock_motor
        self.client = mongomock_motor.AsyncMongoMockClient()
        self.db = self.client[settings.MONGODB_DB_NAME]
        self.is_connected = True
        self.is_mock = True

    async def disconnect(self) -> None:
        """Close client connection."""
        if self.client:
            self.client.close()
            self.is_connected = False
            logger.info("MongoDB connection closed.")

    async def health_check(self) -> dict:
        """Check live database health."""
        if not self.is_connected or self.client is None or self.db is None:
            try:
                await self.connect()
            except Exception as exc:
                return {"status": "unhealthy", "connected": False, "is_mock": False, "error": str(exc)}
        
        if self.is_mock:
            return {"status": "healthy_mock", "connected": True, "is_mock": True, "message": "In-memory test database"}
        
        try:
            res = await self.client.admin.command("ping")
            return {"status": "healthy", "connected": True, "is_mock": False, "ping": res.get("ok", 1.0)}
        except Exception as exc:
            return {"status": "unhealthy", "connected": False, "is_mock": False, "error": str(exc)}

    async def ensure_indexes(self) -> None:
        """Create required indexes across collections."""
        if self.db is None:
            return
        try:
            # Users collection
            await self.db.users.create_index("email", unique=True)
            await self.db.users.create_index("username", unique=True)
            
            # Trips collection
            await self.db.trips.create_index([("owner_id", 1), ("created_at", -1)])
            await self.db.trips.create_index("invitation_token", unique=True, sparse=True)
            
            # Itineraries collection
            await self.db.itineraries.create_index([("trip_id", 1), ("version", -1)])
            
            # Places collection (geospatial index)
            await self.db.places.create_index([("location", "2dsphere")])
            await self.db.places.create_index("osm_id", sparse=True)
            
            # Agent runs & events
            await self.db.agent_runs.create_index([("trip_id", 1), ("created_at", -1)])
            await self.db.agent_events.create_index([("run_id", 1), ("timestamp", 1)])
            
            # Cost estimates & expenses
            await self.db.cost_estimates.create_index("trip_id")
            await self.db.expenses.create_index([("trip_id", 1), ("date", 1)])
            
            # Group members & votes
            await self.db.group_members.create_index([("trip_id", 1), ("user_id", 1)], unique=True)
            await self.db.activity_votes.create_index([("trip_id", 1), ("activity_id", 1)])
            await self.db.trip_comments.create_index([("trip_id", 1), ("created_at", 1)])
            
            # Cache collection with TTL
            await self.db.cache.create_index("key", unique=True)
            await self.db.cache.create_index("expires_at", expireAfterSeconds=0)
            
            logger.info("Database indexes ensured successfully.")
        except Exception as exc:
            logger.warning("Notice on index creation: %s", exc)


db_manager = DatabaseManager()


async def get_database() -> AsyncIOMotorDatabase:
    """Dependency / accessor for the active database (supports serverless lazy cold-start connect)."""
    if db_manager.db is None or not db_manager.is_connected:
        await db_manager.connect()
    if db_manager.db is None:
        raise RuntimeError("Database not initialized.")
    return db_manager.db
