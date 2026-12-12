"""Repository for Booking persistence and transactional row locking."""

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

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

    def get_booking_for_update(self, booking_id: int) -> Booking | None:
        """Fetch a booking with a PostgreSQL FOR UPDATE row lock."""
        stmt = select(Booking).where(Booking.id == booking_id).with_for_update()
        return self._db.scalar(stmt)

    def list_by_user(self, user_id: int) -> list[Booking]:
        """Return all bookings made by a user, newest first, with event details."""
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self._db.scalars(stmt).all())

    def create_and_commit(self, booking: Booking) -> Booking:
        """Persist a booking and commit the enclosing transaction."""
        self._db.add(booking)
        self._db.commit()
        self._db.refresh(booking)
        return booking

    def save_and_commit(self, booking: Booking) -> Booking:
        """Commit pending changes on an existing booking and its locked event."""
        self._db.commit()
        self._db.refresh(booking)
        return booking

    def save_event_and_commit(self, event: Event) -> Event:
        """Commit pending changes on a locked event record."""
        self._db.commit()
        self._db.refresh(event)
        return event
