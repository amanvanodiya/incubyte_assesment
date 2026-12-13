"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration for the FastAPI backend."""

    app_name: str = "Event Ticket Booking System"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/event_booking"
    test_database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/event_booking_test"
    jwt_secret_key: str = "dev-secret-key-change-in-production-at-least-32-chars"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173"

    @field_validator("database_url", "test_database_url", mode="before")
    @classmethod
    def normalize_postgres_scheme(cls, value: str) -> str:
        """Ensure cloud postgres:// and postgresql:// URLs use the psycopg v3 driver."""
        if not isinstance(value, str):
            return value
        cleaned = value.strip()
        if cleaned.startswith("postgres://"):
            return "postgresql+psycopg://" + cleaned.removeprefix("postgres://")
        if cleaned.startswith("postgresql://"):
            return "postgresql+psycopg://" + cleaned.removeprefix("postgresql://")
        return cleaned

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> list[str]:
        """Parse comma-separated CORS origins into a list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
