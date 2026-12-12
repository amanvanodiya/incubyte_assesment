"""Repository for Event persistence operations."""

from datetime import datetime
from decimal import Decimal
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

    def search(
        self,
        *,
        reference_time: datetime,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        start_date: datetime | None = None,
        end_date: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
        include_past: bool = False,
    ) -> list[Event]:
        """Search events using optional combinable filter criteria."""
        stmt = select(Event)

        if not include_past:
            stmt = stmt.where(Event.date_time > reference_time)
        if name:
            stmt = stmt.where(Event.name.ilike(f"%{name.strip()}%"))
        if venue:
            stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
        if category:
            stmt = stmt.where(func.lower(Event.category) == category.strip().lower())
        if start_date is not None:
            stmt = stmt.where(Event.date_time >= start_date)
        if end_date is not None:
            stmt = stmt.where(Event.date_time <= end_date)
        if min_price is not None:
            stmt = stmt.where(Event.ticket_price >= min_price)
        if max_price is not None:
            stmt = stmt.where(Event.ticket_price <= max_price)

        stmt = stmt.order_by(Event.date_time.asc())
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
