"""Application exception hierarchy and standard error responses."""
from typing import Any, Dict, Optional
from fastapi import HTTPException, status


class TripMindException(HTTPException):
    def __init__(
        self,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        detail: str = "An error occurred",
        code: str = "ERROR",
        extra: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status_code,
            detail={"code": code, "message": detail, "extra": extra or {}}
        )


class EntityNotFoundException(TripMindException):
    def __init__(self, entity_name: str, entity_id: str):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{entity_name} with id '{entity_id}' was not found",
            code="NOT_FOUND"
        )


class UnauthorizedException(TripMindException):
    def __init__(self, detail: str = "Authentication required"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            code="UNAUTHORIZED"
        )


class ForbiddenException(TripMindException):
    def __init__(self, detail: str = "You do not have permission to perform this action"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
            code="FORBIDDEN"
        )


class ExternalServiceUnavailableException(TripMindException):
    def __init__(self, service_name: str, reason: str = ""):
        super().__init__(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"External provider '{service_name}' is currently unavailable. {reason}".strip(),
            code="SERVICE_UNAVAILABLE"
        )


class ValidationConstraintException(TripMindException):
    def __init__(self, message: str, violations: Optional[list] = None):
        super().__init__(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=message,
            code="VALIDATION_CONSTRAINT_FAILED",
            extra={"violations": violations or []}
        )

