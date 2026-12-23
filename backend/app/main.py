"""FastAPI application entrypoint for ScamEYE v2.0."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.routes import analyze, health
from app.services.model_service import get_model_service

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("scameye.startup")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load MuRIL checkpoint ONCE at application startup (or report fallback status honestly)
    svc = get_model_service()
    logger.info(
        "startup_complete model_available=%s version=%s reason=%s",
        svc.is_available,
        svc.model_version,
        svc.status_reason,
    )
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
    description=(
        "Hybrid multilingual scam detection API combining Google MuRIL "
        "(when a validated fine-tuned checkpoint is loaded) with an explainable "
        "rule-based baseline supporting Telugu Unicode, Roman Telugu, "
        "Telugu-English code-mixed text, and English."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(Exception)
async def safe_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred."},
    )


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "status": "ok",
        "health": "/health",
        "docs": "/docs",
        "analyze": "/analyze",
    }


app.include_router(health.router)
app.include_router(analyze.router)
