"""Environment-driven configuration for the ScamEYE FastAPI backend."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]


def _parse_origins(raw: str) -> list[str]:
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
    return origins or ["http://localhost:5173", "http://127.0.0.1:5173"]


@dataclass(frozen=True)
class Settings:
    app_name: str = "ScamEYE API"
    app_version: str = os.getenv("APP_VERSION", "2.0.0")
    app_env: str = os.getenv("APP_ENV", "development")
    model_name: str = os.getenv("MODEL_NAME", "google/muril-base-cased")
    model_version: str = os.getenv("MODEL_VERSION", "scameye-muril-v2-pending")
    model_dir: Path = Path(os.getenv("MODEL_DIR", str(BACKEND_ROOT / "models" / "scameye-muril")))
    max_message_length: int = int(os.getenv("MAX_MESSAGE_LENGTH", "4000"))
    max_sequence_length: int = int(os.getenv("MAX_SEQUENCE_LENGTH", "192"))
    request_timeout_seconds: float = float(os.getenv("REQUEST_TIMEOUT_SECONDS", "15"))
    allowed_origins: list[str] = field(
        default_factory=lambda: _parse_origins(
            os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )
    rate_limit_per_minute: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))
    log_level: str = os.getenv("LOG_LEVEL", "INFO")
    # Conservative initial decision boundaries; recalibrate using validation PR curve
    ml_scam_threshold: float = float(os.getenv("ML_SCAM_THRESHOLD", "0.65"))
    ml_safe_threshold: float = float(os.getenv("ML_SAFE_THRESHOLD", "0.30"))


settings = Settings()
