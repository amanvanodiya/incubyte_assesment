"""FastAPI application factory and healthcheck endpoint."""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes.auth import router as auth_router
from app.api.routes.bookings import router as bookings_router
from app.api.routes.events import router as events_router
from app.core.config import get_settings
from app.core.exceptions import AppError


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description="RESTful API for the Event Ticket Booking System",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        """Translate domain AppError exceptions into consistent JSON responses."""
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})

    app.include_router(auth_router)
    app.include_router(events_router)
    app.include_router(bookings_router)

    @app.get("/api/health", tags=["health"])
    def health_check() -> dict[str, str]:
        """Verify that the API service is running."""
        return {"status": "ok"}

    return app


app = create_app()
