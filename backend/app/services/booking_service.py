"""Business logic service for ticket booking and cancellation."""

from datetime import datetime, timezone
from decimal import Decimal

from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError, ValidationError
from app.models.booking import Booking, BookingStatus
from app.models.event import Event
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.schemas.booking import AddSeatsRequest, BookTicketsRequest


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

    def cancel_booking(self, *, booking_id: int, user: User) -> Booking:
        """Cancel a confirmed future booking owned by user and restore event seats."""
        booking = self._booking_repo.get_booking_for_update(booking_id)
        if booking is None:
            raise NotFoundError(f"Booking {booking_id} not found")

        if booking.user_id != user.id:
            raise ForbiddenError("You can only cancel your own bookings")

        if booking.status == BookingStatus.CANCELLED.value:
            raise ConflictError("Booking is already cancelled")

        event = self._booking_repo.get_event_for_update(booking.event_id)
        if event is None:
            raise NotFoundError(f"Event {booking.event_id} not found")

        if event.date_time <= datetime.now(timezone.utc):
            raise ValidationError("Cannot cancel a booking after the event has started")

        booking.status = BookingStatus.CANCELLED.value
        event.seats_available += booking.tickets
        return self._booking_repo.save_and_commit(booking)

    def add_seats(self, *, event_id: int, payload: AddSeatsRequest) -> Event:
        """Atomically add available seats to an event (Admin only)."""
        event = self._booking_repo.get_event_for_update(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        event.seats_available += payload.seats
        return self._booking_repo.save_event_and_commit(event)
