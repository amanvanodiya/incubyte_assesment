"""Authentication business logic service."""

from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserResponse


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

    def authenticate_user(self, payload: LoginRequest) -> TokenResponse:
        """Verify user credentials and issue a signed JWT access token."""
        user = self._user_repo.get_by_email(str(payload.email))
        if user is None or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedError("Invalid email or password")

        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user),
        )
