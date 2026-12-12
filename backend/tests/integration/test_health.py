"""Smoke tests verifying FastAPI app and PostgreSQL test session fixtures."""

from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session


def test_health_check_returns_ok(client: TestClient) -> None:
    """GET /api/health returns 200 OK with expected status payload."""
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_postgresql_test_session_executes_query(db_session: Session) -> None:
    """PostgreSQL test database fixture executes queries cleanly."""
    result = db_session.execute(text("SELECT 1")).scalar_one()

    assert result == 1
