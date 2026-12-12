"""Integration tests for GET /api/events/search endpoint."""

from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient


def _dt(days_from_now: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days_from_now)).isoformat()


def _seed_events(client: TestClient, admin_headers: dict[str, str]) -> None:
    sample_events = [
        {
            "event_code": "CON-1",
            "name": "Indie Jazz Night",
            "venue": "Blue Note Club",
            "category": "concert",
            "date_time": _dt(5),
            "ticket_price": 45.00,
            "seats_available": 100,
        },
        {
            "event_code": "TECH-2",
            "name": "PyCon India",
            "venue": "Bengaluru Expo Center",
            "category": "conference",
            "date_time": _dt(15),
            "ticket_price": 120.00,
            "seats_available": 300,
        },
        {
            "event_code": "SPT-3",
            "name": "Premier League Derby",
            "venue": "National Stadium",
            "category": "sports",
            "date_time": _dt(25),
            "ticket_price": 80.00,
            "seats_available": 500,
        },
        {
            "event_code": "THT-4",
            "name": "Hamlet Live",
            "venue": "Blue Note Playhouse",
            "category": "theatre",
            "date_time": _dt(10),
            "ticket_price": 30.00,
            "seats_available": 60,
        },
    ]
    for event in sample_events:
        resp = client.post("/api/events", json=event, headers=admin_headers)
        assert resp.status_code == 201


def test_search_events_requires_authentication(client: TestClient) -> None:
    """GET /api/events/search rejects unauthenticated requests."""
    response = client.get("/api/events/search")
    assert response.status_code == 401


def test_search_events_by_name_and_venue(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Search filters name and venue partially and case-insensitively."""
    _seed_events(client, admin_headers)

    by_name = client.get("/api/events/search?name=jazz", headers=user_headers)
    assert by_name.status_code == 200
    assert [e["event_code"] for e in by_name.json()] == ["CON-1"]

    by_venue = client.get("/api/events/search?venue=blue%20note", headers=user_headers)
    assert by_venue.status_code == 200
    assert [e["event_code"] for e in by_venue.json()] == ["CON-1", "THT-4"]


def test_search_events_by_category_and_price_range(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Search filters accurately by category and inclusive price bounds."""
    _seed_events(client, admin_headers)

    by_cat = client.get("/api/events/search?category=CONFERENCE", headers=user_headers)
    assert by_cat.status_code == 200
    assert [e["event_code"] for e in by_cat.json()] == ["TECH-2"]

    by_price = client.get(
        "/api/events/search?min_price=40&max_price=90",
        headers=user_headers,
    )
    assert by_price.status_code == 200
    assert [e["event_code"] for e in by_price.json()] == ["CON-1", "SPT-3"]


def test_search_events_by_date_range_and_combined_filters(
    client: TestClient,
    admin_headers: dict[str, str],
    user_headers: dict[str, str],
) -> None:
    """Search supports date range filtering and combining multiple criteria."""
    _seed_events(client, admin_headers)

    start = (datetime.now(timezone.utc) + timedelta(days=8)).isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=20)).isoformat()

    by_date = client.get(
        "/api/events/search",
        params={"start_date": start, "end_date": end},
        headers=user_headers,
    )
    assert by_date.status_code == 200
    assert [e["event_code"] for e in by_date.json()] == ["THT-4", "TECH-2"]

    combined = client.get(
        "/api/events/search",
        params={"venue": "blue", "category": "theatre", "max_price": 35},
        headers=user_headers,
    )
    assert combined.status_code == 200
    assert [e["event_code"] for e in combined.json()] == ["THT-4"]


def test_search_events_rejects_invalid_ranges(
    client: TestClient,
    user_headers: dict[str, str],
) -> None:
    """Inverted min/max price or start/end date ranges return 400 Bad Request."""
    bad_price = client.get(
        "/api/events/search?min_price=100&max_price=50",
        headers=user_headers,
    )
    assert bad_price.status_code == 400

    start = (datetime.now(timezone.utc) + timedelta(days=10)).isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=5)).isoformat()
    bad_dates = client.get(
        "/api/events/search",
        params={"start_date": start, "end_date": end},
        headers=user_headers,
    )
    assert bad_dates.status_code == 400
