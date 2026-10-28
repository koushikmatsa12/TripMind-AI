"""Persistent cache service using MongoDB TTL collection."""
import hashlib
import json
import logging
from datetime import datetime, timedelta, timezone
from typing import Any, Optional
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.config import settings

logger = logging.getLogger("tripmind.cache")


class CacheService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db

    @staticmethod
    def generate_key(prefix: str, params: dict) -> str:
        """Create a deterministic SHA-256 cache key from parameters."""
        sorted_json = json.dumps(params, sort_keys=True, default=str)
        digest = hashlib.sha256(sorted_json.encode("utf-8")).hexdigest()[:24]
        return f"{prefix}:{digest}"

    async def get(self, key: str) -> Optional[Any]:
        """Retrieve unexpired cached payload."""
        try:
            doc = await self.db.cache.find_one({"key": key})
            if not doc:
                return None
            
            # Check expiration
            expires_at = doc.get("expires_at")
            if expires_at and expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
                return None
                
            return doc.get("payload")
        except Exception as exc:
            logger.warning("Cache retrieval error for key %s: %s", key, exc)
            return None

    async def set(self, key: str, payload: Any, ttl_seconds: int, metadata: Optional[dict] = None) -> None:
        """Store payload with expiration timestamp."""
        try:
            now = datetime.now(timezone.utc)
            expires_at = now + timedelta(seconds=ttl_seconds)
            doc = {
                "key": key,
                "payload": payload,
                "metadata": metadata or {},
                "created_at": now,
                "expires_at": expires_at
            }
            await self.db.cache.update_one(
                {"key": key},
                {"$set": doc},
                upsert=True
            )
        except Exception as exc:
            logger.warning("Cache store error for key %s: %s", key, exc)

