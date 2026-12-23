"""
Real Hugging Face MuRIL (`google/muril-base-cased`) inference service.

Honesty guarantee:
- NEVER instantiates random/untrained weights for scam classification.
- NEVER fabricates probabilities or confidence values.
- If PyTorch/Transformers or a fine-tuned checkpoint directory is missing,
  explicitly reports `is_available = False` with the exact reason so the
  hybrid detector transparently falls back to the explainable rule engine.
"""

from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Any

from app.config import settings
from app.services.preprocessing import redact_for_model


class MurilModelService:
    def __init__(self, model_dir: Path | None = None) -> None:
        self.model_dir = model_dir or settings.model_dir
        self.model_name = settings.model_name
        self.model_version = settings.model_version
        self.is_available = False
        self.status_reason = "Model checkpoint not yet loaded."
        self.scam_threshold = settings.ml_scam_threshold
        self.safe_threshold = settings.ml_safe_threshold
        self._tokenizer: Any = None
        self._model: Any = None
        self._torch: Any = None
        self._device = "cpu"
        self._load_if_ready()

    def _load_if_ready(self) -> None:
        config_file = self.model_dir / "config.json"
        has_weights = (self.model_dir / "model.safetensors").exists() or (
            self.model_dir / "pytorch_model.bin"
        ).exists()

        if not self.model_dir.exists() or not config_file.exists() or not has_weights:
            self.is_available = False
            self.status_reason = (
                f"No fine-tuned MuRIL checkpoint found at {self.model_dir}. "
                "Train via backend/training/ScamEYE_MuRIL_Colab.ipynb or train.py and export artifacts."
            )
            return

        try:
            import torch  # type: ignore
            from transformers import AutoModelForSequenceClassification, AutoTokenizer  # type: ignore
        except ImportError as exc:
            self.is_available = False
            self.status_reason = (
                f"ML runtime dependencies (torch/transformers) not installed: {exc}. "
                "Install backend/requirements-ml.txt on Python 3.11/3.12."
            )
            return

        try:
            meta_file = self.model_dir / "scameye_meta.json"
            if meta_file.exists():
                meta = json.loads(meta_file.read_text(encoding="utf-8"))
                self.model_version = meta.get("model_version", self.model_version)
                self.scam_threshold = float(meta.get("calibrated_scam_threshold", self.scam_threshold))
                self.safe_threshold = float(meta.get("calibrated_safe_threshold", self.safe_threshold))

            self._torch = torch
            self._device = "cuda" if torch.cuda.is_available() else "cpu"
            self._tokenizer = AutoTokenizer.from_pretrained(str(self.model_dir))
            self._model = AutoModelForSequenceClassification.from_pretrained(str(self.model_dir))
            self._model.to(self._device)
            self._model.eval()
            self.is_available = True
            self.status_reason = f"Loaded fine-tuned checkpoint on {self._device}."
        except Exception as exc:
            self.is_available = False
            self.status_reason = f"Failed to load MuRIL checkpoint: {exc}"

    def predict(self, text: str) -> dict[str, Any]:
        if not self.is_available or self._model is None or self._tokenizer is None:
            return {
                "available": False,
                "modelName": self.model_name,
                "modelVersion": self.model_version,
                "label": None,
                "scamProbability": None,
                "safeProbability": None,
                "confidence": None,
                "thresholdScam": self.scam_threshold,
                "thresholdSafe": self.safe_threshold,
                "latencyMs": None,
                "reason": self.status_reason,
            }

        scrubbed = redact_for_model(text)
        t0 = time.perf_counter()
        encoded = self._tokenizer(
            scrubbed,
            truncation=True,
            padding=True,
            max_length=settings.max_sequence_length,
            return_tensors="pt",
        )
        encoded = {k: v.to(self._device) for k, v in encoded.items()}

        with self._torch.no_grad():
            logits = self._model(**encoded).logits
            probs = self._torch.softmax(logits, dim=-1)[0].detach().cpu().tolist()

        latency_ms = round((time.perf_counter() - t0) * 1000, 2)
        safe_prob = float(probs[0])
        scam_prob = float(probs[1]) if len(probs) > 1 else 1.0 - safe_prob
        label = "SCAM" if scam_prob >= self.scam_threshold else "SAFE"
        confidence = max(safe_prob, scam_prob)

        return {
            "available": True,
            "modelName": self.model_name,
            "modelVersion": self.model_version,
            "label": label,
            "scamProbability": round(scam_prob, 4),
            "safeProbability": round(safe_prob, 4),
            "confidence": round(confidence, 4),
            "thresholdScam": self.scam_threshold,
            "thresholdSafe": self.safe_threshold,
            "latencyMs": latency_ms,
            "reason": None,
        }


# Lazy singleton initialized on app startup
_model_service: MurilModelService | None = None


def get_model_service() -> MurilModelService:
    global _model_service
    if _model_service is None:
        _model_service = MurilModelService()
    return _model_service
