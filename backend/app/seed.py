"""Idempotent database seed script for development and evaluation."""

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.event import Event
from app.models.user import UserRole
from app.repositories.event_repository import EventRepository
from app.repositories.user_repository import UserRepository


SAMPLE_EVENTS: list[dict[str, object]] = [
    {
        "event_code": "CON-2027-01",
        "name": "Midnight Symphony Orchestra",
        "venue": "Grand Symphony Hall",
        "category": "concert",
        "days_ahead": 7,
        "ticket_price": Decimal("5525.00"),
        "seats_available": 120,
    },
    {
        "event_code": "TECH-2027-02",
        "name": "Cloud & AI Engineering Summit",
        "venue": "Tech Innovation Convention Center",
        "category": "conference",
        "days_ahead": 14,
        "ticket_price": Decimal("12665.00"),
        "seats_available": 250,
    },
    {
        "event_code": "SPT-2027-03",
        "name": "National Championship Finals",
        "venue": "Metro Olympic Stadium",
        "category": "sports",
        "days_ahead": 21,
        "ticket_price": Decimal("7225.00"),
        "seats_available": 400,
    },
    {
        "event_code": "THT-2027-04",
        "name": "The Phantom Stage Revival",
        "venue": "Royal Lyric Theatre",
        "category": "theatre",
        "days_ahead": 10,
        "ticket_price": Decimal("4675.00"),
        "seats_available": 80,
    },
    {
        "event_code": "CON-2027-05",
        "name": "Acoustic Sunset Sessions",
        "venue": "Botanical Amphitheatre",
        "category": "concert",
        "days_ahead": 30,
        "ticket_price": Decimal("3400.00"),
        "seats_available": 0,
    },
]


def seed_database(db: Session) -> None:
    """Create default admin/demo users and sample upcoming events if missing."""
    user_repo = UserRepository(db)
    event_repo = EventRepository(db)

    if user_repo.get_by_email("admin@eventhub.com") is None:
        user_repo.create(
            name="System Admin",
            email="admin@eventhub.com",
            password_hash=hash_password("Admin@123"),
            role=UserRole.ADMIN.value,
        )

    if user_repo.get_by_email("user@eventhub.com") is None:
        user_repo.create(
            name="Demo Attendee",
            email="user@eventhub.com",
            password_hash=hash_password("User@123"),
            role=UserRole.USER.value,
        )

    now = datetime.now(timezone.utc)
    for item in SAMPLE_EVENTS:
        code = str(item["event_code"])
        if event_repo.get_by_code(code) is None:
            event_repo.create(
                event_code=code,
                name=item["name"],
                venue=item["venue"],
                category=item["category"],
                date_time=now + timedelta(days=int(item["days_ahead"])),
                ticket_price=item["ticket_price"],
                seats_available=item["seats_available"],
            )


def main() -> None:
    """CLI entry point to seed the configured database."""
    db = SessionLocal()
    try:
        seed_database(db)
        print("Database seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
