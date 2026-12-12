"""Domain exceptions mapped cleanly to HTTP responses in the API layer."""


class AppError(Exception):
    """Base domain exception carrying an HTTP status code and detail message."""

    def __init__(self, status_code: int, detail: str) -> None:
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


class ConflictError(AppError):
    """Raised when a unique constraint or state conflict occurs (HTTP 409)."""

    def __init__(self, detail: str) -> None:
        super().__init__(status_code=409, detail=detail)


class UnauthorizedError(AppError):
    """Raised when authentication fails (HTTP 401)."""

    def __init__(self, detail: str = "Invalid credentials") -> None:
        super().__init__(status_code=401, detail=detail)


class ForbiddenError(AppError):
    """Raised when an authenticated user lacks permission (HTTP 403)."""

    def __init__(self, detail: str = "Forbidden") -> None:
        super().__init__(status_code=403, detail=detail)


class NotFoundError(AppError):
    """Raised when a requested resource does not exist (HTTP 404)."""

    def __init__(self, detail: str) -> None:
        super().__init__(status_code=404, detail=detail)


class ValidationError(AppError):
    """Raised when a business rule validation fails (HTTP 400)."""

    def __init__(self, detail: str) -> None:
        super().__init__(status_code=400, detail=detail)
