"""Analysis endpoint with validation, rate limiting, timeout, and privacy-safe logging."""

from __future__ import annotations

import asyncio
import logging
import time
from collections import defaultdict, deque

from fastapi import APIRouter, HTTPException, Request

from app.config import settings
from app.schemas import AnalyzeRequest, AnalyzeResponse
from app.services.hybrid_detector import analyze_message_hybrid
from app.services.model_service import get_model_service
from app.services.preprocessing import safe_message_digest

logger = logging.getLogger("scameye.analyze")
router = APIRouter()

# Lightweight per-IP sliding window limiter (single-process baseline; use Redis/Cloud Armor in multi-instance prod)
_request_log: dict[str, deque[float]] = defaultdict(deque)


def _enforce_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    window = 60.0
    hits = _request_log[client_ip]
    while hits and (now - hits[0]) > window:
        hits.popleft()
    if len(hits) >= settings.rate_limit_per_minute:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a minute and try again.",
        )
    hits.append(now)


@router.post("/analyze", response_model=AnalyzeResponse, tags=["Analysis"])
async def analyze_message(payload: AnalyzeRequest, request: Request) -> AnalyzeResponse:
    client_ip = request.client.host if request.client else "unknown"
    _enforce_rate_limit(client_ip)

    if len(payload.message) > settings.max_message_length:
        raise HTTPException(
            status_code=413,
            detail=f"Message exceeds maximum allowed length of {settings.max_message_length} characters.",
        )

    model_svc = get_model_service()
    t0 = time.perf_counter()

    try:
        result = await asyncio.wait_for(
            asyncio.to_thread(analyze_message_hybrid, payload.message, model_svc),
            timeout=settings.request_timeout_seconds,
        )
    except asyncio.TimeoutError:
        logger.warning("analyze_timeout digest=%s len=%d", safe_message_digest(payload.message), len(payload.message))
        raise HTTPException(status_code=504, detail="Analysis timed out. Please retry.")
    except HTTPException:
        raise
    except Exception:
        logger.exception("analyze_error digest=%s", safe_message_digest(payload.message))
        raise HTTPException(status_code=500, detail="Internal error while analyzing message.")

    latency_ms = round((time.perf_counter() - t0) * 1000, 1)
    # Privacy-safe log: NEVER logs raw message contents
    logger.info(
        "analyze_ok digest=%s len=%d lang=%s cls=%s score=%d src=%s latency_ms=%.1f",
        safe_message_digest(payload.message),
        len(payload.message),
        result["language"],
        result["classification"],
        result["riskScore"],
        result["decisionSource"],
        latency_ms,
    )
    return AnalyzeResponse(**result)
