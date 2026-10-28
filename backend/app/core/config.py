"""Application Configuration via Pydantic Settings."""
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "TripMind AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    # Security
    SECRET_KEY: str = "dev-insecure-secret-key-change-in-production-123456789012"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000"
    ]
    
    # Database (MongoDB)
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "tripmind_ai"
    MONGODB_FORCE_MOCK: bool = False
    
    # AI Inference
    AI_INFERENCE_PROVIDER: str = "ollama"  # ollama, openai, or deterministic
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2:3b"
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_BASE_URL: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"
    INFERENCE_TIMEOUT_SECONDS: float = 30.0
    
    # External Geocoding & Routing Services
    NOMINATIM_BASE_URL: str = "https://nominatim.openstreetmap.org"
    USER_AGENT: str = "TripMindAI-TravelPlanner/1.0 (contact: info@tripmind.internal)"
    OSRM_BASE_URL: str = "https://router.project-osrm.org"
    OPEN_METEO_BASE_URL: str = "https://api.open-meteo.com/v1"
    OPEN_METEO_ARCHIVE_URL: str = "https://archive-api.open-meteo.com/v1"
    OVERPASS_BASE_URL: str = "https://overpass-api.de/api/interpreter"
    
    # Caching
    CACHE_TTL_PLACES_SECONDS: int = 86400 * 7  # 7 days
    CACHE_TTL_ROUTES_SECONDS: int = 86400 * 3  # 3 days
    CACHE_TTL_WEATHER_SECONDS: int = 3600 * 3   # 3 hours
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()

