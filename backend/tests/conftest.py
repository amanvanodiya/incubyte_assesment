"""Shared pytest fixtures for unit and PostgreSQL integration tests."""

from collections.abc import Generator
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

import app.models  # noqa: F401
from app.core.config import get_settings
from app.core.database import Base, get_db
from app.core.security import create_access_token, hash_password
from app.main import create_app
from app.models.user import User, UserRole

settings = get_settings()
test_engine = create_engine(settings.test_database_url, pool_pre_ping=True)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session")
def setup_test_database() -> Generator[None, None, None]:
    """Create all tables on the PostgreSQL test database once per test session."""
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def db_session(setup_test_database: None) -> Generator[Session, None, None]:
    """Provide a clean PostgreSQL session and truncate all tables after each test."""
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        with test_engine.begin() as conn:
            for table in reversed(Base.metadata.sorted_tables):
                conn.execute(table.delete())


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the PostgreSQL test session."""
    app = create_app()

    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def create_test_user(db_session: Session):
    """Factory fixture to create persisted users with configurable roles."""

    def _create_user(
        *,
        name: str = "Test User",
        email: str = "user@example.com",
        password: str = "Password123!",
        role: str = UserRole.USER.value,
    ) -> User:
        user = User(
            name=name,
            email=email.strip().lower(),
            password_hash=hash_password(password),
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        return user

    return _create_user


@pytest.fixture()
def user_headers(create_test_user) -> dict[str, str]:
    """Authorization header for a standard authenticated user."""
    user = create_test_user(email="standard@example.com", role=UserRole.USER.value)
    token = create_access_token(subject=str(user.id), role=user.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def admin_headers(create_test_user) -> dict[str, str]:
    """Authorization header for an authenticated admin user."""
    admin = create_test_user(name="Admin User", email="admin@example.com", role=UserRole.ADMIN.value)
    token = create_access_token(subject=str(admin.id), role=admin.role)
    return {"Authorization": f"Bearer {token}"}
