"""Integration tests for authentication endpoints."""

from fastapi.testclient import TestClient


def test_register_user_succeeds_and_hides_password(client: TestClient) -> None:
    """POST /api/auth/register creates a new user and never exposes password."""
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Alice Tester",
            "email": "alice@example.com",
            "password": "Password123!",
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["id"] is not None
    assert data["name"] == "Alice Tester"
    assert data["email"] == "alice@example.com"
    assert data["role"] == "user"
    assert "password" not in data
    assert "password_hash" not in data


def test_register_rejects_duplicate_email_case_insensitive(client: TestClient) -> None:
    """POST /api/auth/register rejects duplicate email with 409 Conflict."""
    payload = {
        "name": "Alice",
        "email": "Alice@Example.com",
        "password": "Password123!",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post(
        "/api/auth/register",
        json={
            "name": "Alice Two",
            "email": "alice@example.com",
            "password": "Password456!",
        },
    )
    assert second.status_code == 409
    assert "already registered" in second.json()["detail"].lower()


def test_register_always_assigns_user_role_even_if_admin_requested(client: TestClient) -> None:
    """Client-supplied role fields must not grant admin privileges on public registration."""
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Sneaky User",
            "email": "sneaky@example.com",
            "password": "Password123!",
            "role": "admin",
        },
    )

    assert response.status_code == 201
    assert response.json()["role"] == "user"


def test_register_rejects_invalid_inputs(client: TestClient) -> None:
    """POST /api/auth/register validates email, password length, and name."""
    bad_email = client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "not-an-email", "password": "Password123!"},
    )
    assert bad_email.status_code == 422

    short_pw = client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob@example.com", "password": "123"},
    )
    assert short_pw.status_code == 422

    blank_name = client.post(
        "/api/auth/register",
        json={"name": "   ", "email": "bob@example.com", "password": "Password123!"},
    )
    assert blank_name.status_code == 422


def test_login_returns_jwt_and_user_for_valid_credentials(client: TestClient) -> None:
    """POST /api/auth/login issues a bearer JWT for valid credentials."""
    client.post(
        "/api/auth/register",
        json={
            "name": "Alice",
            "email": "alice@example.com",
            "password": "Password123!",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "ALICE@example.com", "password": "Password123!"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str) and len(body["access_token"]) > 20
    assert body["user"]["email"] == "alice@example.com"
    assert body["user"]["role"] == "user"


def test_login_rejects_wrong_password(client: TestClient) -> None:
    """POST /api/auth/login returns 401 when the password is incorrect."""
    client.post(
        "/api/auth/register",
        json={
            "name": "Alice",
            "email": "alice@example.com",
            "password": "Password123!",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "WrongPassword!"},
    )

    assert response.status_code == 401


def test_login_rejects_unknown_email(client: TestClient) -> None:
    """POST /api/auth/login returns 401 when email is not registered."""
    response = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "Password123!"},
    )

    assert response.status_code == 401


def test_get_me_requires_valid_bearer_token(client: TestClient) -> None:
    """GET /api/auth/me enforces JWT authentication and returns current user."""
    missing = client.get("/api/auth/me")
    assert missing.status_code == 401

    invalid = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert invalid.status_code == 401

    client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "Password123!"},
    )
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "Password123!"},
    )
    token = login_resp.json()["access_token"]

    me_resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "alice@example.com"


def test_require_admin_guard_allows_only_admins() -> None:
    """require_admin rejects regular users with ForbiddenError and allows admins."""
    import pytest
    from app.api.deps import require_admin
    from app.core.exceptions import ForbiddenError
    from app.models.user import User, UserRole

    regular_user = User(id=1, name="User", email="u@example.com", password_hash="x", role=UserRole.USER.value)
    admin_user = User(id=2, name="Admin", email="a@example.com", password_hash="x", role=UserRole.ADMIN.value)

    with pytest.raises(ForbiddenError):
        require_admin(regular_user)

    assert require_admin(admin_user) is admin_user
