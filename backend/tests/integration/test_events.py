"""Integration tests for protected Event CRUD endpoints."""

from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient


def _future_iso(days: int = 7) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def test_create_event_requires_admin_role(
    client: TestClient,
    user_headers: dict[str, str],
) -> None:
    """POST /api/events rejects unauthenticated and non-admin requests."""
    payload = {
        "event_code": "CONF-2027",
        "name": "Tech Summit",
        "venue": "Convention Center",
        "category": "conference",
        "date_time": _future_iso(10),
        "ticket_price": 49.99,
        "seats_available": 100,
    }

    unauth = client.post("/api/events", json=payload)
    assert unauth.status_code == 401

    forbidden = client.post("/api/events", json=payload, headers=user_headers)
    assert forbidden.status_code == 403


def test_create_event_succeeds_for_admin(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """POST /api/events creates an event with all required fields for an admin."""
    payload = {
        "event_code": "ROCK-01",
        "name": "Summer Rock Fest",
        "venue": "National Stadium",
        "category": "concert",
        "date_time": _future_iso(14),
        "ticket_price": 75.50,
        "seats_available": 250,
    }

    response = client.post("/api/events", json=payload, headers=admin_headers)

    assert response.status_code == 201
    data = response.json()
    assert data["id"] is not None
    assert data["event_code"] == "ROCK-01"
    assert data["name"] == "Summer Rock Fest"
    assert data["venue"] == "National Stadium"
    assert data["category"] == "concert"
    assert float(data["ticket_price"]) == 75.50
    assert data["seats_available"] == 250


def test_create_event_rejects_duplicate_event_code(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """No two events may share an event_code (case-insensitive check)."""
    payload = {
        "event_code": "EVT-100",
        "name": "First Event",
        "venue": "Hall A",
        "category": "theatre",
        "date_time": _future_iso(5),
        "ticket_price": 25.00,
        "seats_available": 50,
    }
    first = client.post("/api/events", json=payload, headers=admin_headers)
    assert first.status_code == 201

    duplicate = client.post(
        "/api/events",
        json={**payload, "event_code": "evt-100", "name": "Second Event"},
        headers=admin_headers,
    )
    assert duplicate.status_code == 409
    assert "event code" in duplicate.json()["detail"].lower()


def test_create_event_rejects_negative_price_or_seats(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """Ticket price and seats_available cannot be negative."""
    bad_price = client.post(
        "/api/events",
        json={
            "event_code": "BAD-1",
            "name": "Bad Price",
            "venue": "Hall A",
            "category": "sports",
            "date_time": _future_iso(5),
            "ticket_price": -10,
            "seats_available": 10,
        },
        headers=admin_headers,
    )
    assert bad_price.status_code == 422

    bad_seats = client.post(
        "/api/events",
        json={
            "event_code": "BAD-2",
            "name": "Bad Seats",
            "venue": "Hall A",
            "category": "sports",
            "date_time": _future_iso(5),
            "ticket_price": 10,
            "seats_available": -5,
        },
        headers=admin_headers,
    )
    assert bad_seats.status_code == 422
