"""Business logic service for ticket booking and cancellation."""

from datetime import datetime, timezone
from decimal import Decimal

from app.core.exceptions import NotFoundError, ValidationError
from app.models.booking import Booking, BookingStatus
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.schemas.booking import BookTicketsRequest


class BookingService:
    """Enforces ticket booking, pricing snapshot, and cancellation rules."""

    def __init__(self, booking_repo: BookingRepository) -> None:
        self._booking_repo = booking_repo

    def book_tickets(self, *, event_id: int, user: User, payload: BookTicketsRequest) -> Booking:
        """Book tickets for an upcoming event atomically with row-level seat locking."""
        event = self._booking_repo.get_event_for_update(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        now = datetime.now(timezone.utc)
        if event.date_time <= now:
            raise ValidationError("Cannot book tickets for a past event")

        if payload.tickets > event.seats_available:
            raise ValidationError(
                f"Not enough seats available: requested {payload.tickets}, available {event.seats_available}"
            )

        event.seats_available -= payload.tickets
        total_price = (Decimal(event.ticket_price) * payload.tickets).quantize(Decimal("0.01"))

        booking = Booking(
            user_id=user.id,
            event_id=event.id,
            tickets=payload.tickets,
            total_price=total_price,
            booked_at=now,
            status=BookingStatus.CONFIRMED.value,
        )
        return self._booking_repo.create_and_commit(booking)

    def get_user_bookings(self, user_id: int) -> list[Booking]:
        """Return all bookings belonging to the specified user."""
        return self._booking_repo.list_by_user(user_id)
