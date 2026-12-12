"""Unit tests for password hashing and JWT token helpers."""

from datetime import timedelta
import pytest

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_hash_password_returns_bcrypt_hash_not_plaintext() -> None:
    """Hashing a password must produce a non-plaintext digest."""
    hashed = hash_password("SecretPass123!")

    assert hashed != "SecretPass123!"
    assert hashed.startswith("$2")


def test_verify_password_accepts_matching_password() -> None:
    """verify_password returns True when plaintext matches the stored hash."""
    hashed = hash_password("SecretPass123!")

    assert verify_password("SecretPass123!", hashed) is True


def test_verify_password_rejects_incorrect_password() -> None:
    """verify_password returns False when plaintext does not match."""
    hashed = hash_password("SecretPass123!")

    assert verify_password("WrongPass!", hashed) is False


def test_create_and_decode_access_token_roundtrip() -> None:
    """decode_access_token returns the subject and role encoded in the JWT."""
    token = create_access_token(subject="42", role="admin")
    payload = decode_access_token(token)

    assert payload["sub"] == "42"
    assert payload["role"] == "admin"


def test_decode_access_token_rejects_expired_token() -> None:
    """Expired JWT tokens must raise ValueError."""
    token = create_access_token(
        subject="42",
        role="user",
        expires_delta=timedelta(seconds=-5),
    )

    with pytest.raises(ValueError, match="expired|invalid"):
        decode_access_token(token)


def test_decode_access_token_rejects_tampered_token() -> None:
    """Tampered or malformed JWT tokens must raise ValueError."""
    with pytest.raises(ValueError, match="expired|invalid"):
        decode_access_token("not.a.valid.jwt")
