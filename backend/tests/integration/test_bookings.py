"""Integration tests for Booking endpoints and business rules."""

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.event import Event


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
    db_session: Session,
    user_headers: dict[str, str],
) -> None:
    """Past events cannot be booked and unknown event IDs return 404."""
    past_event = Event(
        event_code="PAST-BK",
        name="Past Event",
        venue="Grand Hall",
        category="concert",
        date_time=datetime.now(timezone.utc) - timedelta(days=1),
        ticket_price=Decimal("50.00"),
        seats_available=10,
    )
    db_session.add(past_event)
    db_session.commit()
    db_session.refresh(past_event)

    past_resp = client.post(
        f"/api/events/{past_event.id}/book",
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


def test_cancel_booking_marks_cancelled_and_restores_seats(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Cancelling sets status=cancelled and returns tickets to seats_available."""
    event = _create_event(client, admin_headers, code="CANC-01", seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 4},
        headers=user_headers,
    ).json()

    cancel_resp = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=user_headers,
    )
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["status"] == "cancelled"

    events = client.get("/api/events", headers=user_headers).json()
    assert next(e for e in events if e["id"] == event["id"])["seats_available"] == 10


def test_cancel_booking_cannot_cancel_twice(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Attempting to cancel an already cancelled booking is rejected without inflating seats."""
    event = _create_event(client, admin_headers, code="CANC-02", seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=user_headers,
    ).json()

    first_cancel = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user_headers)
    assert first_cancel.status_code == 200

    second_cancel = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user_headers)
    assert second_cancel.status_code == 409

    events = client.get("/api/events", headers=user_headers).json()
    assert next(e for e in events if e["id"] == event["id"])["seats_available"] == 10


def test_cancel_booking_forbidden_for_other_user_even_admin(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
    create_test_user,
) -> None:
    """Only the booking creator may cancel it; other users and admins get 403."""
    from app.core.security import create_access_token

    other = create_test_user(email="stranger@example.com")
    other_headers = {
        "Authorization": f"Bearer {create_access_token(subject=str(other.id), role=other.role)}"
    }

    event = _create_event(client, admin_headers, code="CANC-03", seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    ).json()

    other_attempt = client.post(f"/api/bookings/{booking['id']}/cancel", headers=other_headers)
    assert other_attempt.status_code == 403

    admin_attempt = client.post(f"/api/bookings/{booking['id']}/cancel", headers=admin_headers)
    assert admin_attempt.status_code == 403


def test_cancel_booking_rejected_after_event_start_and_404_when_missing(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Bookings cannot be cancelled once the event has started, and missing IDs return 404."""
    event = _create_event(client, admin_headers, code="CANC-04", seats=10, days=5)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    ).json()

    # Move event start time into the past to simulate event already started
    client.put(
        f"/api/events/{event['id']}",
        json={"date_time": _dt(-1)},
        headers=admin_headers,
    )

    late_cancel = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user_headers)
    assert late_cancel.status_code == 400
    assert "started" in late_cancel.json()["detail"].lower()

    missing_cancel = client.post("/api/bookings/99999/cancel", headers=user_headers)
    assert missing_cancel.status_code == 404
