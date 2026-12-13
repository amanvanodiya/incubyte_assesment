"""Unit tests for application configuration normalization."""

from app.core.config import Settings


def test_settings_normalizes_cloud_postgres_urls_to_psycopg() -> None:
    """Cloud DB URLs using postgres:// or postgresql:// normalize to postgresql+psycopg://."""
    legacy = Settings(database_url="postgres://user:pass@ep-demo.neon.tech/neondb?sslmode=require")
    standard = Settings(database_url="postgresql://user:pass@host:5432/eventhub")
    explicit = Settings(database_url="postgresql+psycopg://user:pass@host:5432/eventhub")

    assert (
        legacy.database_url
        == "postgresql+psycopg://user:pass@ep-demo.neon.tech/neondb?sslmode=require"
    )
    assert standard.database_url == "postgresql+psycopg://user:pass@host:5432/eventhub"
    assert explicit.database_url == "postgresql+psycopg://user:pass@host:5432/eventhub"
