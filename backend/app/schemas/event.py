"""Pydantic schemas for Event requests and responses."""

from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field, field_validator


class EventCreateRequest(BaseModel):
    """Payload for creating a new event."""

    event_code: str = Field(..., min_length=1, max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    venue: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=80)
    date_time: datetime
    ticket_price: Decimal = Field(..., ge=0)
    seats_available: int = Field(..., ge=0)

    @field_validator("event_code", "name", "venue", "category")
    @classmethod
    def strip_non_blank(cls, value: str) -> str:
        """Ensure required text fields are not blank whitespace."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned


class EventUpdateRequest(BaseModel):
    """Payload for partially or fully updating an existing event."""

    event_code: str | None = Field(default=None, min_length=1, max_length=64)
    name: str | None = Field(default=None, min_length=1, max_length=200)
    venue: str | None = Field(default=None, min_length=1, max_length=200)
    category: str | None = Field(default=None, min_length=1, max_length=80)
    date_time: datetime | None = None
    ticket_price: Decimal | None = Field(default=None, ge=0)
    seats_available: int | None = Field(default=None, ge=0)

    @field_validator("event_code", "name", "venue", "category")
    @classmethod
    def strip_non_blank_optional(cls, value: str | None) -> str | None:
        """Ensure provided optional text fields are not blank whitespace."""
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned


class EventResponse(BaseModel):
    """Serialized event representation returned by API endpoints."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: Decimal
    seats_available: int
    created_at: datetime
    updated_at: datetime


class EventSearchQuery(BaseModel):
    """Query criteria for searching events."""

    name: str | None = None
    venue: str | None = None
    category: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
    min_price: Decimal | None = Field(default=None, ge=0)
    max_price: Decimal | None = Field(default=None, ge=0)
    include_past: bool = False
