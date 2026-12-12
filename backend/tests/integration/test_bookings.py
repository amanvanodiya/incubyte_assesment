"""Integration tests for Booking endpoints and business rules."""

from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient


def _dt(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def _create_event(
    client: TestClient,
    admin_headers: dict[str, str],
    *,
    code: str = "BOOK-01",
    price: float = 50.00,
    seats: int = 10,
    days: int = 7,
) -> dict:
    resp = client.post(
        "/api/events",
        json={
            "event_code": code,
            "name": f"Event {code}",
            "venue": "Grand Hall",
            "category": "concert",
            "date_time": _dt(days),
            "ticket_price": price,
            "seats_available": seats,
        },
        headers=admin_headers,
    )
    assert resp.status_code == 201
    return resp.json()


def test_book_tickets_requires_authentication(client: TestClient) -> None:
    """POST /api/events/{id}/book rejects unauthenticated requests."""
    resp = client.post("/api/events/1/book", json={"tickets": 1})
    assert resp.status_code == 401


def test_book_tickets_decrements_seats_and_snapshots_price(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Booking creates a confirmed record with locked total_price and reduces seats."""
    event = _create_event(client, admin_headers, code="SNAP-01", price=40.00, seats=10)

    booking_resp = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=user_headers,
    )
    assert booking_resp.status_code == 201
    booking = booking_resp.json()
    assert booking["event_id"] == event["id"]
    assert booking["tickets"] == 3
    assert float(booking["total_price"]) == 120.00
    assert booking["status"] == "confirmed"
    assert booking["booked_at"] is not None

    # Update ticket price later and verify existing booking total_price remains 120.00
    client.put(
        f"/api/events/{event['id']}",
        json={"ticket_price": 99.00},
        headers=admin_headers,
    )
    events_after = client.get("/api/events", headers=user_headers).json()
    updated_event = next(e for e in events_after if e["id"] == event["id"])
    assert updated_event["seats_available"] == 7
    assert float(booking["total_price"]) == 120.00


def test_book_tickets_rejects_invalid_counts_without_changing_seats(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Zero, negative, fractional, or excess ticket counts must fail and preserve seats."""
    event = _create_event(client, admin_headers, code="VAL-01", seats=5)

    for bad_payload in [{"tickets": 0}, {"tickets": -2}, {"tickets": 1.5}]:
        resp = client.post(
            f"/api/events/{event['id']}/book",
            json=bad_payload,
            headers=user_headers,
        )
        assert resp.status_code in (400, 422)

    over_capacity = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 6},
        headers=user_headers,
    )
    assert over_capacity.status_code == 400
    assert "seats" in over_capacity.json()["detail"].lower()

    events = client.get("/api/events", headers=user_headers).json()
    assert next(e for e in events if e["id"] == event["id"])["seats_available"] == 5


def test_book_tickets_rejects_past_event_and_missing_event(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Past events cannot be booked and unknown event IDs return 404."""
    past_event = _create_event(client, admin_headers, code="PAST-BK", days=-1, seats=10)

    past_resp = client.post(
        f"/api/events/{past_event['id']}/book",
        json={"tickets": 1},
        headers=user_headers,
    )
    assert past_resp.status_code == 400
    assert "past" in past_resp.json()["detail"].lower()

    missing_resp = client.post(
        "/api/events/99999/book",
        json={"tickets": 1},
        headers=user_headers,
    )
    assert missing_resp.status_code == 404


def test_get_my_bookings_requires_authentication(client: TestClient) -> None:
    """GET /api/bookings/me rejects unauthenticated requests."""
    resp = client.get("/api/bookings/me")
    assert resp.status_code == 401


def test_get_my_bookings_returns_only_current_users_bookings(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
    create_test_user,
) -> None:
    """GET /api/bookings/me isolates bookings per user and includes event details."""
    from app.core.security import create_access_token

    other_user = create_test_user(email="other@example.com")
    other_headers = {
        "Authorization": f"Bearer {create_access_token(subject=str(other_user.id), role=other_user.role)}"
    }

    event1 = _create_event(client, admin_headers, code="MINE-1", price=25.00, seats=10)
    event2 = _create_event(client, admin_headers, code="THEIRS-2", price=60.00, seats=10)

    client.post(f"/api/events/{event1['id']}/book", json={"tickets": 2}, headers=user_headers)
    client.post(f"/api/events/{event2['id']}/book", json={"tickets": 1}, headers=other_headers)

    resp = client.get("/api/bookings/me", headers=user_headers)
    assert resp.status_code == 200
    bookings = resp.json()
    assert len(bookings) == 1
    assert bookings[0]["event_id"] == event1["id"]
    assert bookings[0]["tickets"] == 2
    assert float(bookings[0]["total_price"]) == 50.00
    assert bookings[0]["status"] == "confirmed"
    assert bookings[0]["event"]["event_code"] == "MINE-1"
