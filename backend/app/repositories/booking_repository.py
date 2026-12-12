"""Repository for Booking persistence and transactional row locking."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event


class BookingRepository:
    """Data-access abstraction for Booking records and locked Event lookups."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_event_for_update(self, event_id: int) -> Event | None:
        """Fetch an event with a PostgreSQL FOR UPDATE row lock for safe seat updates."""
        stmt = select(Event).where(Event.id == event_id).with_for_update()
        return self._db.scalar(stmt)

    def create_and_commit(self, booking: Booking) -> Booking:
        """Persist a booking and commit the enclosing transaction."""
        self._db.add(booking)
        self._db.commit()
        self._db.refresh(booking)
        return booking
