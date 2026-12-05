"""Planned API route placeholders for InsiderLens.

Each endpoint explicitly returns HTTP 501 (Not Implemented) until Phase 2
(Supabase integration) and Phase 10 (ML artifact serving) are implemented.
No synthetic predictions are returned by these placeholders.
"""

from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/api/v1")


def _not_implemented(feature: str, planned_phase: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "message": f"{feature} endpoint is a starter placeholder and is not yet implemented.",
            "planned_phase": planned_phase,
        },
    )


@router.post("/auth/login", tags=["Authentication"])
def login_placeholder() -> None:
    raise _not_implemented("Authentication", "Phase 2 (Supabase Auth)")


@router.get("/dashboard/stats", tags=["Dashboard"])
def dashboard_stats_placeholder() -> None:
    raise _not_implemented("Dashboard statistics", "Phase 2")


@router.get("/alerts", tags=["Threat Detection"])
def alerts_placeholder() -> None:
    raise _not_implemented("Threat alerts", "Phase 2 / Phase 10")


@router.get("/employees", tags=["Employees"])
def employees_placeholder() -> None:
    raise _not_implemented("Employee information", "Phase 2")


@router.get("/activities", tags=["Activities"])
def activities_placeholder() -> None:
    raise _not_implemented("Activity telemetry", "Phase 2")


@router.get("/temporal/sequences", tags=["Temporal Analysis"])
def temporal_analysis_placeholder() -> None:
    raise _not_implemented("Temporal analysis", "Phase 7 / Phase 10")


@router.get("/investigations", tags=["Investigations"])
def investigations_placeholder() -> None:
    raise _not_implemented("Investigations", "Phase 2")


@router.get("/models", tags=["Models"])
def model_info_placeholder() -> None:
    raise _not_implemented("Model information", "Phase 8 / Phase 10")


@router.post("/models/predict", tags=["Models"])
def model_prediction_placeholder() -> None:
    raise _not_implemented("Model predictions", "Phase 10")


@router.post("/reports/generate", tags=["Reports"])
def reports_placeholder() -> None:
    raise _not_implemented("Reports generation", "Phase 2 / Phase 10")
