"""InsiderLens FastAPI Application Entrypoint (Starter Foundation)."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.health import router as health_router
from app.api.placeholders import router as placeholders_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "InsiderLens backend starter service. Exposes /health and documented "
        "HTTP 501 route placeholders for Phase 2 (Supabase) and Phase 10 (ML integration)."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(placeholders_router)
