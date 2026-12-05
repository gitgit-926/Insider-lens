"""Starter API health check test for InsiderLens FastAPI service."""

from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint() -> None:
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["ml_pipeline_ready"] is False
