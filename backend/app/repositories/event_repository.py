"""Repository for Event persistence operations."""

from datetime import datetime
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:
    """Data-access abstraction for Event records."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id(self, event_id: int) -> Event | None:
        """Fetch an event by primary key."""
        return self._db.get(Event, event_id)

    def get_by_code(self, event_code: str) -> Event | None:
        """Fetch an event matching event_code case-insensitively."""
        stmt = select(Event).where(func.lower(Event.event_code) == event_code.strip().lower())
        return self._db.scalar(stmt)

    def list_upcoming(self, reference_time: datetime) -> list[Event]:
        """Return all events scheduled after reference_time, sorted earliest first."""
        stmt = (
            select(Event)
            .where(Event.date_time > reference_time)
            .order_by(Event.date_time.asc())
        )
        return list(self._db.scalars(stmt).all())

    def create(self, **fields: object) -> Event:
        """Persist a new event record and return it."""
        event = Event(**fields)
        self._db.add(event)
        self._db.commit()
        self._db.refresh(event)
        return event

    def update(self, event: Event, updates: dict[str, object]) -> Event:
        """Apply field updates to an existing event and persist."""
        for key, value in updates.items():
            setattr(event, key, value)
        self._db.commit()
        self._db.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        """Delete an event record from the database."""
        self._db.delete(event)
        self._db.commit()
