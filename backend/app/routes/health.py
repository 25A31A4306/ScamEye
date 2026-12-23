"""Health check route for ScamEYE backend."""

from __future__ import annotations

from fastapi import APIRouter

from app.config import settings
from app.schemas import HealthResponse
from app.services.model_service import get_model_service

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    model_svc = get_model_service()
    return HealthResponse(
        status="ok",
        backendVersion=settings.app_version,
        environment=settings.app_env,
        modelAvailable=model_svc.is_available,
        modelName=model_svc.model_name,
        modelVersion=model_svc.model_version,
        modelStatusReason=model_svc.status_reason,
        decisionMode="hybrid" if model_svc.is_available else "rule-based-fallback",
    )
