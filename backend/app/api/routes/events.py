"""Protected Event API routes."""

from datetime import datetime
from decimal import Decimal
from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_admin
from app.core.database import get_db
from app.models.user import User
from app.repositories.event_repository import EventRepository
from app.schemas.event import (
    EventCreateRequest,
    EventResponse,
    EventSearchQuery,
    EventUpdateRequest,
)
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["events"])


def get_event_service(db: Session = Depends(get_db)) -> EventService:
    """Construct EventService with request-scoped EventRepository."""
    return EventService(EventRepository(db))


@router.get("", response_model=list[EventResponse])
def list_events(
    _current_user: User = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """View all upcoming events (Authenticated users)."""
    events = event_service.list_upcoming_events()
    return [EventResponse.model_validate(event) for event in events]


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = Query(default=None),
    venue: str | None = Query(default=None),
    category: str | None = Query(default=None),
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    include_past: bool = Query(default=False),
    _current_user: User = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
) -> list[EventResponse]:
    """Search upcoming events by name, venue, category, date range, or price range."""
    query = EventSearchQuery(
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
        include_past=include_past,
    )
    events = event_service.search_events(query)
    return [EventResponse.model_validate(event) for event in events]


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreateRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Create a new event (Admin only)."""
    event = event_service.create_event(payload)
    return EventResponse.model_validate(event)


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdateRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Update an existing event's details (Admin only)."""
    event = event_service.update_event(event_id, payload)
    return EventResponse.model_validate(event)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> Response:
    """Delete an event (Admin only)."""
    event_service.delete_event(event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
