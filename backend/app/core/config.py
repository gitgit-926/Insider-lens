"""Application configuration for the InsiderLens FastAPI service."""

import os
from functools import lru_cache
from pydantic import BaseModel, Field


class AppSettings(BaseModel):
    """Runtime settings loaded from environment variables (defaults are safe placeholders)."""

    app_name: str = "InsiderLens API"
    app_version: str = "0.1.0"
    app_env: str = Field(default_factory=lambda: os.getenv("APP_ENV", "development"))
    api_v1_prefix: str = "/api/v1"
    cors_origins: list[str] = Field(
        default_factory=lambda: [
            origin.strip()
            for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
            if origin.strip()
        ]
    )
    supabase_configured: bool = Field(
        default_factory=lambda: bool(
            os.getenv("SUPABASE_URL")
            and "your-project-ref" not in os.getenv("SUPABASE_URL", "")
        )
    )
    ml_artifacts_dir: str = Field(
        default_factory=lambda: os.getenv("ML_ARTIFACTS_DIR", "../ml/artifacts")
    )


@lru_cache
def get_settings() -> AppSettings:
    """Return cached application settings instance."""
    return AppSettings()
