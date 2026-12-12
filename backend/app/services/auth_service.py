"""Authentication business logic service."""

from app.core.exceptions import ConflictError
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.auth import RegisterRequest


class AuthService:
    """Coordinates user registration and credential verification."""

    def __init__(self, user_repo: UserRepository) -> None:
        self._user_repo = user_repo

    def register_user(self, payload: RegisterRequest) -> User:
        """Register a standard user account, rejecting duplicate emails."""
        normalized_email = str(payload.email).strip().lower()
        if self._user_repo.get_by_email(normalized_email) is not None:
            raise ConflictError("Email is already registered")

        return self._user_repo.create(
            name=payload.name,
            email=normalized_email,
            password_hash=hash_password(payload.password),
            role=UserRole.USER.value,
        )
