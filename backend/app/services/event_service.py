"""Business logic service for Event management."""

from datetime import datetime, timezone

from app.core.exceptions import ConflictError, NotFoundError, ValidationError
from app.models.event import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreateRequest, EventSearchQuery, EventUpdateRequest


class EventService:
    """Coordinates event validation, uniqueness checks, and persistence."""

    def __init__(self, event_repo: EventRepository) -> None:
        self._event_repo = event_repo

    def list_upcoming_events(self) -> list[Event]:
        """Return all upcoming events relative to current UTC time."""
        return self._event_repo.list_upcoming(datetime.now(timezone.utc))

    def search_events(self, query: EventSearchQuery) -> list[Event]:
        """Validate range filters and search events matching the provided criteria."""
        if (
            query.min_price is not None
            and query.max_price is not None
            and query.min_price > query.max_price
        ):
            raise ValidationError("min_price cannot exceed max_price")

        if (
            query.start_date is not None
            and query.end_date is not None
            and query.start_date > query.end_date
        ):
            raise ValidationError("start_date cannot be after end_date")

        return self._event_repo.search(
            reference_time=datetime.now(timezone.utc),
            name=query.name,
            venue=query.venue,
            category=query.category,
            start_date=query.start_date,
            end_date=query.end_date,
            min_price=query.min_price,
            max_price=query.max_price,
            include_past=query.include_past,
        )

    def create_event(self, payload: EventCreateRequest) -> Event:
        """Create a new event while enforcing future schedule and unique event_code."""
        event_dt = (
            payload.date_time
            if payload.date_time.tzinfo is not None
            else payload.date_time.replace(tzinfo=timezone.utc)
        )
        if event_dt <= datetime.now(timezone.utc):
            raise ValidationError("Event date_time cannot be in the past")

        self._ensure_unique_event_code(payload.event_code)

        return self._event_repo.create(
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category.lower(),
            date_time=event_dt,
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )

    def update_event(self, event_id: int, payload: EventUpdateRequest) -> Event:
        """Update an event's details while preserving unique event_code."""
        event = self._get_event_or_404(event_id)
        updates = payload.model_dump(exclude_unset=True)

        if "event_code" in updates:
            self._ensure_unique_event_code(str(updates["event_code"]), exclude_event_id=event.id)
        if "category" in updates and updates["category"] is not None:
            updates["category"] = str(updates["category"]).lower()

        return self._event_repo.update(event, updates)

    def delete_event(self, event_id: int) -> None:
        """Delete an existing event by ID or raise NotFoundError."""
        event = self._get_event_or_404(event_id)
        self._event_repo.delete(event)

    def _get_event_or_404(self, event_id: int) -> Event:
        """Fetch an event by ID or raise NotFoundError."""
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")
        return event

    def _ensure_unique_event_code(
        self,
        event_code: str,
        *,
        exclude_event_id: int | None = None,
    ) -> None:
        """Raise ConflictError if another event already uses event_code."""
        existing = self._event_repo.get_by_code(event_code)
        if existing is not None and existing.id != exclude_event_id:
            raise ConflictError(f"Event code '{event_code}' already exists")
