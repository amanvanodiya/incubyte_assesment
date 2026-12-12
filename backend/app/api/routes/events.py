"""Protected Event API routes."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.core.database import get_db
from app.models.user import User
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreateRequest, EventResponse
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["events"])


def get_event_service(db: Session = Depends(get_db)) -> EventService:
    """Construct EventService with request-scoped EventRepository."""
    return EventService(EventRepository(db))


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreateRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Create a new event (Admin only)."""
    event = event_service.create_event(payload)
    return EventResponse.model_validate(event)
