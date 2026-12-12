"""Business logic service for Event management."""

from datetime import datetime, timezone

from app.core.exceptions import ConflictError, NotFoundError
from app.models.event import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreateRequest, EventUpdateRequest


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

    def update_event(self, event_id: int, payload: EventUpdateRequest) -> Event:
        """Update an event's details while preserving unique event_code."""
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        updates = payload.model_dump(exclude_unset=True)
        if "event_code" in updates:
            existing = self._event_repo.get_by_code(str(updates["event_code"]))
            if existing is not None and existing.id != event.id:
                raise ConflictError(f"Event code '{updates['event_code']}' already exists")
        if "category" in updates and updates["category"] is not None:
            updates["category"] = str(updates["category"]).lower()

        return self._event_repo.update(event, updates)

    def delete_event(self, event_id: int) -> None:
        """Delete an existing event by ID or raise NotFoundError."""
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")
        self._event_repo.delete(event)
