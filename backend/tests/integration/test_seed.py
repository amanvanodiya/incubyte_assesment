"""Integration tests for idempotent database seeding."""

from decimal import Decimal
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.user import User, UserRole
from app.seed import seed_database


def test_seed_database_creates_admin_and_sample_events_idempotently(db_session: Session) -> None:
    """Running seed_database twice creates expected INR-priced records without duplicates."""
    seed_database(db_session)
    seed_database(db_session)

    admins = list(db_session.scalars(select(User).where(User.role == UserRole.ADMIN.value)).all())
    events = list(db_session.scalars(select(Event)).all())

    assert len(admins) == 1
    assert admins[0].email == "admin@eventhub.com"
    assert len(events) >= 4
    first_event = next(e for e in events if e.event_code == "CON-2027-01")
    assert first_event.ticket_price == Decimal("5525.00")
