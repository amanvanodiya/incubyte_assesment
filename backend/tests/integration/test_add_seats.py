"""Integration tests for admin POST /api/events/{id}/add-seats endpoint."""

from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient


def _create_sample_event(client: TestClient, admin_headers: dict[str, str]) -> dict:
    resp = client.post(
        "/api/events",
        json={
            "event_code": "SEATS-01",
            "name": "Capacity Expansion Concert",
            "venue": "Main Arena",
            "category": "concert",
            "date_time": (datetime.now(timezone.utc) + timedelta(days=10)).isoformat(),
            "ticket_price": 49.00,
            "seats_available": 20,
        },
        headers=admin_headers,
    )
    assert resp.status_code == 201
    return resp.json()


def test_add_seats_requires_admin_role(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """POST /api/events/{id}/add-seats denies unauthenticated and regular users."""
    event = _create_sample_event(client, admin_headers)

    unauth = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 10})
    assert unauth.status_code == 401

    forbidden = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 10},
        headers=user_headers,
    )
    assert forbidden.status_code == 403


def test_add_seats_increases_seats_available_for_admin(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """Admin adding seats increments seats_available and returns updated event."""
    event = _create_sample_event(client, admin_headers)

    resp = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 50},
        headers=admin_headers,
    )

    assert resp.status_code == 200
    assert resp.json()["seats_available"] == 70


def test_add_seats_rejects_invalid_seat_counts(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """Zero, negative, or fractional seat additions are rejected."""
    event = _create_sample_event(client, admin_headers)

    for payload in [{"seats": 0}, {"seats": -5}, {"seats": 2.5}]:
        resp = client.post(
            f"/api/events/{event['id']}/add-seats",
            json=payload,
            headers=admin_headers,
        )
        assert resp.status_code == 422


def test_add_seats_returns_404_when_event_missing(
    client: TestClient,
    admin_headers: dict[str, str],
) -> None:
    """Adding seats to a non-existent event returns 404 Not Found."""
    resp = client.post(
        "/api/events/99999/add-seats",
        json={"seats": 25},
        headers=admin_headers,
    )
    assert resp.status_code == 404
