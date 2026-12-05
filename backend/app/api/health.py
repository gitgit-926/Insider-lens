"""Health-check endpoint for service readiness monitoring."""

from fastapi import APIRouter
from app.core.config import get_settings
from app.schemas.domain import HealthStatusResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthStatusResponse)
def health_check() -> HealthStatusResponse:
    """Verify FastAPI process availability and surface unconfigured subsystem flags honestly."""
    settings = get_settings()
    return HealthStatusResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        database_connected=settings.supabase_configured,
        ml_pipeline_ready=False,
    )
