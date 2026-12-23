"""Pydantic schemas for ScamEYE v2.0 API requests and responses."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        max_length=4000,
        description="SMS, WhatsApp, or email message text to evaluate.",
    )

    @field_validator("message")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Message must contain non-whitespace characters.")
        return value


class IndicatorSchema(BaseModel):
    id: str
    category: str
    categoryLabel: str
    label: str
    severity: Literal["low", "medium", "high"]
    weight: int
    match: str
    description: str
    descriptionTe: str
    isActionableRequest: bool = False


class LanguageDetailsSchema(BaseModel):
    code: str
    label: str
    teluguLabel: str
    confidence: float
    teluguRatio: float
    latinRatio: float
    digitRatio: float = 0.0
    romanTeluguHits: list[str] = Field(default_factory=list)


class UrlFindingSchema(BaseModel):
    url: str
    host: str
    isTrusted: bool
    isSuspicious: bool
    weight: int
    reasons: list[str]


class MLPredictionSchema(BaseModel):
    available: bool
    modelName: str
    modelVersion: str
    label: Literal["SAFE", "SCAM"] | None = None
    scamProbability: float | None = None
    safeProbability: float | None = None
    confidence: float | None = None
    thresholdScam: float | None = None
    thresholdSafe: float | None = None
    latencyMs: float | None = None
    reason: str | None = None


class RulePredictionSchema(BaseModel):
    classification: Literal["SAFE", "SUSPICIOUS", "SCAM"]
    riskScore: int
    indicatorCount: int
    hasSuspiciousUrl: bool
    hasActionableRequest: bool
    benignSignalsCount: int


class AnalyzeResponse(BaseModel):
    classification: Literal["SAFE", "SUSPICIOUS", "SCAM"]
    riskScore: int = Field(..., ge=0, le=100)
    riskLevel: Literal["LOW RISK", "MEDIUM RISK", "HIGH RISK"]
    language: str
    languageDetails: LanguageDetailsSchema
    suspiciousPhrases: list[str]
    detectedIndicators: list[IndicatorSchema]
    categories: list[str]
    primaryCategory: str | None = None
    urlFindings: list[UrlFindingSchema] = Field(default_factory=list)
    appliedNormalizations: list[dict[str, str]] = Field(default_factory=list)
    explanation: str
    explanationTelugu: str
    recommendation: str
    recommendations: list[str]
    recommendationsTelugu: list[str]
    mlPrediction: MLPredictionSchema | None = None
    rulePrediction: RulePredictionSchema
    decisionSource: Literal["muril-ml", "hybrid", "rule-based-fallback"]
    uncertaintyNote: str | None = None
    confidenceNote: str
    modelVersion: str
    isModelAvailable: bool
    backendVersion: str
    metadata: dict[str, Any]


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    backendVersion: str
    environment: str
    modelAvailable: bool
    modelName: str
    modelVersion: str
    modelStatusReason: str
    decisionMode: Literal["muril-ml", "hybrid", "rule-based-fallback"]
