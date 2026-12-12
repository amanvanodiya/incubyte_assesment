"""Repository for User persistence operations."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User, UserRole


class UserRepository:
    """Data-access abstraction for User records."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_email(self, email: str) -> User | None:
        """Fetch a user by normalized email address."""
        stmt = select(User).where(User.email == email.strip().lower())
        return self._db.scalar(stmt)

    def get_by_id(self, user_id: int) -> User | None:
        """Fetch a user by primary key."""
        return self._db.get(User, user_id)

    def create(
        self,
        *,
        name: str,
        email: str,
        password_hash: str,
        role: str = UserRole.USER.value,
    ) -> User:
        """Persist a new user and return the refreshed ORM instance."""
        user = User(
            name=name.strip(),
            email=email.strip().lower(),
            password_hash=password_hash,
            role=role,
        )
        self._db.add(user)
        self._db.commit()
        self._db.refresh(user)
        return user
