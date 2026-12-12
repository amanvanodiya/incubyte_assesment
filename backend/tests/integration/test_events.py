"""Integration tests for protected Event CRUD endpoints."""

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.event import Event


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


def test_create_event_rejects_past_date(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """POST /api/events rejects events scheduled in the past (aware or naive ISO)."""
    aware_past = client.post(
        "/api/events",
        json={
            "event_code": "PAST-ERR-1",
            "name": "Yesterday Concert",
            "venue": "Hall A",
            "category": "concert",
            "date_time": _future_iso(-1),
            "ticket_price": 25.00,
            "seats_available": 20,
        },
        headers=admin_headers,
    )
    assert aware_past.status_code == 400
    assert "past" in aware_past.json()["detail"].lower()

    naive_past = client.post(
        "/api/events",
        json={
            "event_code": "PAST-ERR-2",
            "name": "Naive Past Show",
            "venue": "Hall B",
            "category": "theatre",
            "date_time": "2020-05-01T18:00:00",
            "ticket_price": 30.00,
            "seats_available": 15,
        },
        headers=admin_headers,
    )
    assert naive_past.status_code == 400
    assert "past" in naive_past.json()["detail"].lower()


def test_list_upcoming_events_requires_authentication(client: TestClient) -> None:
    """GET /api/events is protected and requires a valid JWT token."""
    response = client.get("/api/events")
    assert response.status_code == 401


def test_list_upcoming_events_excludes_past_events_and_sorts_chronologically(
    client: TestClient,
    db_session: Session,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """GET /api/events returns only future events ordered earliest-first."""
    past_event = Event(
        event_code="PAST-01",
        name="Past Concert",
        venue="Old Hall",
        category="concert",
        date_time=datetime.now(timezone.utc) - timedelta(days=2),
        ticket_price=Decimal("30.00"),
        seats_available=20,
    )
    db_session.add(past_event)
    db_session.commit()
    client.post(
        "/api/events",
        json={
            "event_code": "FUT-LATE",
            "name": "Later Event",
            "venue": "Arena B",
            "category": "sports",
            "date_time": _future_iso(15),
            "ticket_price": 40.00,
            "seats_available": 100,
        },
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json={
            "event_code": "FUT-SOON",
            "name": "Sooner Event",
            "venue": "Arena A",
            "category": "conference",
            "date_time": _future_iso(3),
            "ticket_price": 55.00,
            "seats_available": 80,
        },
        headers=admin_headers,
    )

    response = client.get("/api/events", headers=user_headers)

    assert response.status_code == 200
    events = response.json()
    assert [e["event_code"] for e in events] == ["FUT-SOON", "FUT-LATE"]


def test_update_event_succeeds_for_admin_and_allows_same_code(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """PUT /api/events/{id} updates event details and permits unchanged event_code."""
    created = client.post(
        "/api/events",
        json={
            "event_code": "UPD-01",
            "name": "Original Name",
            "venue": "Old Venue",
            "category": "concert",
            "date_time": _future_iso(10),
            "ticket_price": 50.00,
            "seats_available": 100,
        },
        headers=admin_headers,
    ).json()

    updated = client.put(
        f"/api/events/{created['id']}",
        json={
            "event_code": "UPD-01",
            "name": "Updated Concert",
            "venue": "New Arena",
            "ticket_price": 65.00,
        },
        headers=admin_headers,
    )

    assert updated.status_code == 200
    body = updated.json()
    assert body["name"] == "Updated Concert"
    assert body["venue"] == "New Arena"
    assert float(body["ticket_price"]) == 65.00
    assert body["event_code"] == "UPD-01"


def test_update_event_rejects_duplicate_code_of_another_event(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """Updating an event to use another event's event_code returns 409 Conflict."""
    first = client.post(
        "/api/events",
        json={
            "event_code": "CODE-A",
            "name": "Event A",
            "venue": "Venue A",
            "category": "sports",
            "date_time": _future_iso(6),
            "ticket_price": 20.00,
            "seats_available": 40,
        },
        headers=admin_headers,
    ).json()
    second = client.post(
        "/api/events",
        json={
            "event_code": "CODE-B",
            "name": "Event B",
            "venue": "Venue B",
            "category": "sports",
            "date_time": _future_iso(7),
            "ticket_price": 25.00,
            "seats_available": 40,
        },
        headers=admin_headers,
    ).json()

    conflict = client.put(
        f"/api/events/{second['id']}",
        json={"event_code": first["event_code"].lower()},
        headers=admin_headers,
    )

    assert conflict.status_code == 409
    assert "event code" in conflict.json()["detail"].lower()


def test_update_event_requires_admin_and_returns_404_when_missing(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Non-admin users receive 403 and missing event IDs return 404."""
    forbidden = client.put(
        "/api/events/99999",
        json={"name": "Nope"},
        headers=user_headers,
    )
    assert forbidden.status_code == 403

    missing = client.put(
        "/api/events/99999",
        json={"name": "Missing Event"},
        headers=admin_headers,
    )
    assert missing.status_code == 404


def test_delete_event_succeeds_for_admin_and_removes_event(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """DELETE /api/events/{id} removes the event for admin users."""
    created = client.post(
        "/api/events",
        json={
            "event_code": "DEL-01",
            "name": "Temporary Event",
            "venue": "Hall C",
            "category": "theatre",
            "date_time": _future_iso(8),
            "ticket_price": 35.00,
            "seats_available": 60,
        },
        headers=admin_headers,
    ).json()

    deleted = client.delete(f"/api/events/{created['id']}", headers=admin_headers)
    assert deleted.status_code == 204

    events = client.get("/api/events", headers=user_headers).json()
    assert all(e["id"] != created["id"] for e in events)


def test_delete_event_requires_admin_and_returns_404_when_missing(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Non-admin users receive 403 and missing event IDs return 404."""
    forbidden = client.delete("/api/events/99999", headers=user_headers)
    assert forbidden.status_code == 403

    missing = client.delete("/api/events/99999", headers=admin_headers)
    assert missing.status_code == 404
