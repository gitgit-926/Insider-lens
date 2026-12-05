# InsiderLens Backend Foundation

This directory contains the starter **FastAPI** service foundation for InsiderLens.

> **Current Status:** Only configuration (`app/core/config.py`), Pydantic domain contracts (`app/schemas/domain.py`), the `/health` check (`app/api/health.py`), and HTTP `501 Not Implemented` placeholder routes (`app/api/placeholders.py`) are implemented. Database persistence, Supabase Auth JWT verification, and ML model inference are deferred to subsequent phases.

## Directory Structure

```text
backend/
├── app/
│   ├── api/
│   │   ├── health.py        # GET /health readiness endpoint
│   │   └── placeholders.py  # HTTP 501 placeholders for auth, alerts, employees, temporal, investigations, models, reports
│   ├── core/
│   │   └── config.py        # Environment-backed AppSettings
│   ├── models/              # Persistence models (Phase 2)
│   ├── schemas/
│   │   └── domain.py        # Pydantic v2 request/response contracts
│   ├── services/            # Business logic and ML inference services (Phases 2 & 10)
│   └── main.py              # FastAPI application entrypoint and CORS setup
├── tests/
│   └── test_health.py       # Starter health-check verification test
└── requirements.txt
```

## Running Locally (Optional Starter Verification)

```bash
cd backend
python -m venv .venv
# Activate virtual environment, then:
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Visit `http://localhost:8000/health` to inspect the service readiness response (`database_connected: false`, `ml_pipeline_ready: false`), or `http://localhost:8000/docs` to view the OpenAPI specification of the planned routes.
