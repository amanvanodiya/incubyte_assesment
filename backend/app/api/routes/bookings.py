"""Protected Booking and seat-management API routes."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.schemas.booking import BookingResponse, BookTicketsRequest
from app.services.booking_service import BookingService

router = APIRouter(prefix="/api", tags=["bookings"])


def get_booking_service(db: Session = Depends(get_db)) -> BookingService:
    """Construct BookingService with request-scoped BookingRepository."""
    return BookingService(BookingRepository(db))


@router.post(
    "/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_event_tickets(
    event_id: int,
    payload: BookTicketsRequest,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> BookingResponse:
    """Book tickets for an upcoming event."""
    booking = booking_service.book_tickets(
        event_id=event_id,
        user=current_user,
        payload=payload,
    )
    return BookingResponse.model_validate(booking)


@router.get("/bookings/me", response_model=list[BookingResponse])
def get_my_bookings(
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> list[BookingResponse]:
    """View all bookings belonging to the currently logged-in user."""
    bookings = booking_service.get_user_bookings(current_user.id)
    return [BookingResponse.model_validate(b) for b in bookings]


@router.post("/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> BookingResponse:
    """Cancel a booking owned by the logged-in user before the event starts."""
    booking = booking_service.cancel_booking(booking_id=booking_id, user=current_user)
    return BookingResponse.model_validate(booking)
