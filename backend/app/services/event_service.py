"""Business logic service for Event management."""

from datetime import datetime, timezone

from app.core.exceptions import ConflictError
from app.models.event import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreateRequest


class EventService:
    """Coordinates event validation, uniqueness checks, and persistence."""

    def __init__(self, event_repo: EventRepository) -> None:
        self._event_repo = event_repo

    def list_upcoming_events(self) -> list[Event]:
        """Return all upcoming events relative to current UTC time."""
        return self._event_repo.list_upcoming(datetime.now(timezone.utc))

    def create_event(self, payload: EventCreateRequest) -> Event:
        """Create a new event while enforcing unique event_code."""
        if self._event_repo.get_by_code(payload.event_code) is not None:
            raise ConflictError(f"Event code '{payload.event_code}' already exists")

        return self._event_repo.create(
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category.lower(),
            date_time=payload.date_time,
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )
