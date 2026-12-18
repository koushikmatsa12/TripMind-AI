"""TripMind AI FastAPI Application Entry Point."""
from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.agents import router as agents_router
from app.api.v1.auth import router as auth_router
from app.api.v1.budget import router as budget_router
from app.api.v1.export import router as export_router
from app.api.v1.groups import router as groups_router
from app.api.v1.guides import router as guides_router
from app.api.v1.health import router as health_router
from app.api.v1.itineraries import router as itineraries_router
from app.api.v1.places import router as places_router
from app.api.v1.splits import router as splits_router
from app.api.v1.trips import router as trips_router
from app.core.config import settings
from app.core.database import db_manager
from app.core.errors import TripMindException
from app.core.logging import setup_logging

logger = logging.getLogger("tripmind.app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    setup_logging()
    logger.info("Starting up %s v%s in %s mode...", settings.PROJECT_NAME, settings.VERSION, settings.ENVIRONMENT)
    await db_manager.connect()
    yield
    # Shutdown
    logger.info("Shutting down %s...", settings.PROJECT_NAME)
    await db_manager.disconnect()


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Production-grade, evidence-based multi-agent AI travel planning platform.",
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_origin_regex=settings.BACKEND_CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)")
    if request.url.path.startswith(f"{settings.API_V1_STR}/auth"):
        response.headers["Cache-Control"] = "no-store"
        response.headers["Pragma"] = "no-cache"
    return response


# Exception handlers
@app.exception_handler(TripMindException)
async def tripmind_exception_handler(request: Request, exc: TripMindException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "data": None, "message": exc.detail.get("message"), "errors": [exc.detail]}
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        errors.append({
            "loc": err.get("loc"),
            "message": err.get("msg"),
            "type": err.get("type")
        })
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"success": False, "data": None, "message": "Input validation error", "errors": errors}
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled server exception on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "data": None,
            "message": str(exc) if settings.DEBUG else "Internal server error",
            "errors": None,
        },
    )


# Include API v1 Routers
api_v1_prefix = settings.API_V1_STR
app.include_router(health_router, prefix=api_v1_prefix)
app.include_router(auth_router, prefix=api_v1_prefix)
app.include_router(trips_router, prefix=api_v1_prefix)
app.include_router(itineraries_router, prefix=api_v1_prefix)
app.include_router(places_router, prefix=api_v1_prefix)
app.include_router(budget_router, prefix=api_v1_prefix)
app.include_router(groups_router, prefix=api_v1_prefix)
app.include_router(agents_router, prefix=api_v1_prefix)
app.include_router(guides_router, prefix=api_v1_prefix)
app.include_router(splits_router, prefix=api_v1_prefix)
app.include_router(export_router, prefix=api_v1_prefix)


@app.get("/")
async def root():
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "operational",
        "docs": "/docs" if settings.DEBUG else None
    }


@app.get("/health")
async def root_health():
    db_status = await db_manager.health_check()
    return {
        "success": True,
        "data": {
            "status": "healthy" if db_status.get("connected") else "unhealthy",
            "version": settings.VERSION,
            "environment": settings.ENVIRONMENT,
            "database": db_status,
        },
        "message": "System health check",
        "errors": None,
    }
