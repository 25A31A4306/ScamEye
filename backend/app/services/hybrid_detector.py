"""
Hybrid ML + Explainable Rule Engine decision strategy (version: hybrid-v2.0).

Design principles:
1. When a validated MuRIL checkpoint is available, combine calibrated ML probabilities
   with rule-based indicators WITHOUT blindly averaging unrelated scales.
2. Detect disagreement between ML and rules — output cautious `SUSPICIOUS` rather
   than claiming `SAFE` whenever either signal indicates potential risk or uncertainty.
3. Preserve full explainable indicators and bilingual EN/TE guidance.
4. When NO ML checkpoint is loaded, transparently use `rule-based-fallback`.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from app.config import settings
from app.services.model_service import MurilModelService
from app.services.preprocessing import normalize_message
from app.services.rule_engine import CATEGORY_LABELS, run_rule_engine
from app.utils.language_detection import detect_language


def _risk_level(classification: str) -> str:
    if classification == "SCAM":
        return "HIGH RISK"
    if classification == "SUSPICIOUS":
        return "MEDIUM RISK"
    return "LOW RISK"


def combine_predictions(
    ml_pred: dict[str, Any], rule_res: dict[str, Any]
) -> tuple[str, int, str, str | None]:
    """
    Returns (classification, risk_score, decision_source, uncertainty_note).
    """
    rule_score = int(rule_res["riskScore"])
    rule_cls = rule_res["classification"]

    if not ml_pred or not ml_pred.get("available"):
        return rule_cls, rule_score, "rule-based-fallback", None

    scam_prob = float(ml_pred["scamProbability"])
    t_scam = float(ml_pred.get("thresholdScam") or settings.ml_scam_threshold)
    t_safe = float(ml_pred.get("thresholdSafe") or settings.ml_safe_threshold)

    # Map ML probability into discrete band using calibrated thresholds
    if scam_prob >= t_scam:
        ml_band = "SCAM"
    elif scam_prob <= t_safe:
        ml_band = "SAFE"
    else:
        ml_band = "SUSPICIOUS"

    ml_scaled = round(scam_prob * 100)
    uncertainty_note: str | None = None

    # Clean agreement with zero rule hits -> pure ML decision (`muril-ml`)
    if ml_band == "SCAM" and rule_cls == "SCAM":
        final_cls = "SCAM"
        final_score = max(rule_score, ml_scaled, 75)
        source = "hybrid"
    elif ml_band == "SAFE" and rule_cls == "SAFE" and not rule_res.get("indicators"):
        final_cls = "SAFE"
        final_score = min(29, ml_scaled)
        source = "muril-ml"
    elif ml_band == "SAFE" and rule_cls == "SAFE":
        final_cls = "SAFE"
        final_score = min(29, max(rule_score, ml_scaled))
        source = "hybrid"
    elif ml_band == "SCAM" and rule_cls == "SAFE":
        final_cls = "SUSPICIOUS"
        final_score = max(45, min(59, ml_scaled))
        source = "hybrid"
        uncertainty_note = (
            "The ML model flagged high scam risk while rule indicators were low. "
            "Marked SUSPICIOUS out of caution — verify independently."
        )
    elif ml_band == "SAFE" and rule_cls == "SCAM":
        final_cls = "SUSPICIOUS"
        final_score = max(45, min(59, rule_score))
        source = "hybrid"
        uncertainty_note = (
            "Rule indicators detected high-risk patterns while the ML model predicted low risk. "
            "Marked SUSPICIOUS out of caution — never share OTPs/PINs or click unknown links."
        )
    else:
        source = "hybrid"
        final_cls = "SUSPICIOUS"
        if rule_cls == "SCAM" or ml_band == "SCAM":
            final_score = max(50, min(85, round(0.55 * ml_scaled + 0.45 * rule_score)))
            final_cls = "SCAM" if final_score >= 65 else "SUSPICIOUS"
        else:
            final_score = max(30, min(59, round(0.55 * ml_scaled + 0.45 * rule_score)))
        if ml_band == "SUSPICIOUS":
            uncertainty_note = (
                "The ML model probability falls in the uncertain zone between safe and scam thresholds. "
                "Please verify the sender independently."
            )

    return final_cls, max(0, min(100, final_score)), source, uncertainty_note


def _build_bilingual_guidance(
    classification: str,
    risk_score: int,
    lang_details: dict[str, Any],
    rule_res: dict[str, Any],
    decision_source: str,
    uncertainty_note: str | None,
) -> tuple[str, str, str, list[str], list[str]]:
    cats = [
        CATEGORY_LABELS[c]["label"]
        for c in rule_res["categories"]
        if c not in {"urgency_threat", "impersonation"} and c in CATEGORY_LABELS
    ]
    if decision_source == "muril-ml":
        source_en = "MuRIL ML model"
        source_te = "MuRIL ML మోడల్"
    elif decision_source == "hybrid":
        source_en = "hybrid ML + rule engine"
        source_te = "హైబ్రిడ్ ML + నియమ వ్యవస్థ"
    else:
        source_en = "rule-based baseline fallback"
        source_te = "నియమ-ఆధారిత ప్రాథమిక వ్యవస్థ"

    if classification == "SCAM":
        exp_en = (
            f"High risk ({risk_score}/100) identified via {source_en} in this {lang_details['label']} message"
            + (f", matching {', '.join(cats)}." if cats else ".")
        )
        exp_te = (
            f"ఈ {lang_details['teluguLabel']} సందేశంలో {source_te} ద్వారా అధిక ప్రమాదం ({risk_score}/100) గుర్తించబడింది."
        )
        rec_en = (
            "Do NOT click any links, share OTPs/UPI PINs, install apps, or send money. "
            "Block the sender and report to 1930 or cybercrime.gov.in."
        )
        recs_en = [
            "Do not click any link, download any APK, or call numbers inside the message.",
            "Never share your OTP, UPI PIN, CVV, Aadhaar, PAN, or password.",
            "Verify independently through your bank's official app or helpline.",
            "Report suspected fraud promptly to 1930 or cybercrime.gov.in.",
        ]
        recs_te = [
            "ఈ సందేశంలోని లింక్‌లను క్లిక్ చేయకండి, APK ఫైళ్లను ఇన్‌స్టాల్ చేయకండి.",
            "మీ OTP, UPI PIN, CVV, ఆధార్ లేదా PAN వివరాలను ఎవరికీ చెప్పకండి.",
            "మీ బ్యాంక్ అధికారిక యాప్ ద్వారా స్వయంగా నిర్ధారించుకోండి.",
            "సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930కు కాల్ చేయండి లేదా cybercrime.gov.inలో ఫిర్యాదు చేయండి.",
        ]
    elif classification == "SUSPICIOUS":
        exp_en = (
            f"Moderate / uncertain risk ({risk_score}/100) detected via {source_en} in this "
            f"{lang_details['label']} message. "
            + (uncertainty_note or "Verify independently before taking any action.")
        )
        exp_te = (
            f"ఈ {lang_details['teluguLabel']} సందేశంలో {source_te} ద్వారా మధ్యస్థ / అనుమానాస్పద ప్రమాదం "
            f"({risk_score}/100) గుర్తించబడింది. చర్య తీసుకునే ముందు స్వయంగా నిర్ధారించుకోండి."
        )
        rec_en = (
            "Treat this message with caution. Do not rush—verify directly with the official organization."
        )
        recs_en = [
            "Pause and confirm the sender through an official app or website.",
            "Do not share OTPs, PINs, or send advance fees until verified.",
            "Be cautious of shortened links, urgent threats, or unfamiliar mobile numbers.",
        ]
        recs_te = [
            "తక్షణమే స్పందించకుండా అధికారిక యాప్ లేదా వెబ్‌సైట్ ద్వారా నిర్ధారించుకోండి.",
            "ధృవీకరించే వరకు OTP, PIN లేదా డబ్బు పంపకండి.",
            "చిన్న లింక్‌లు లేదా తక్షణ భయపెట్టే సందేశాలను జాగ్రత్తగా పరిశీలించండి.",
        ]
    else:
        exp_en = (
            f"Low risk ({risk_score}/100) detected via {source_en} in this {lang_details['label']} message. "
            "No automated system can guarantee a message is completely safe."
        )
        exp_te = (
            f"ఈ {lang_details['teluguLabel']} సందేశంలో {source_te} ద్వారా తక్కువ ప్రమాదం ({risk_score}/100) గుర్తించబడింది. "
            "ఏ ఆటోమేటెడ్ సిస్టమ్ అయినా 100% సురక్షితమని హామీ ఇవ్వలేదు."
        )
        rec_en = (
            "Low risk detected, not guaranteed safe. Always keep OTPs and UPI PINs private."
        )
        recs_en = [
            "Continue following basic cyber safety: never share OTPs, PINs, or passwords.",
            "Double-check the sender if money or account details are ever requested.",
        ]
        recs_te = [
            "తక్కువ ప్రమాదం కనిపించినా, మీ OTP, PIN లేదా పాస్‌వర్డ్‌లను ఎవరికీ చెప్పకండి.",
            "డబ్బు లేదా ఖాతా వివరాలు అడిగితే పంపినవారిని మళ్లీ నిర్ధారించుకోండి.",
        ]

    return exp_en, exp_te, rec_en, recs_en, recs_te


def analyze_message_hybrid(raw_message: str, model_service: MurilModelService) -> dict[str, Any]:
    norm = normalize_message(raw_message)
    lang_details = detect_language(norm.cleaned)
    rule_res = run_rule_engine(norm.cleaned)
    ml_pred = model_service.predict(norm.cleaned)

    classification, risk_score, decision_source, uncertainty_note = combine_predictions(
        ml_pred, rule_res
    )
    exp_en, exp_te, rec_en, recs_en, recs_te = _build_bilingual_guidance(
        classification, risk_score, lang_details, rule_res, decision_source, uncertainty_note
    )

    confidence_note = (
        "ML / hybrid prediction using fine-tuned MuRIL. Model probabilities reflect statistical likelihood, not guaranteed correctness."
        if decision_source in {"muril-ml", "hybrid"}
        else "Explainable hybrid rule-based fallback active (no trained MuRIL checkpoint loaded on backend). This is NOT an ML prediction."
    )

    return {
        "classification": classification,
        "riskScore": risk_score,
        "riskLevel": _risk_level(classification),
        "language": lang_details["code"],
        "languageDetails": lang_details,
        "suspiciousPhrases": rule_res["suspiciousPhrases"],
        "detectedIndicators": rule_res["indicators"],
        "categories": rule_res["categories"],
        "primaryCategory": rule_res["primaryCategory"],
        "urlFindings": rule_res["urlFindings"],
        "appliedNormalizations": rule_res.get("appliedNormalizations", norm.applied_normalizations),
        "explanation": exp_en,
        "explanationTelugu": exp_te,
        "recommendation": rec_en,
        "recommendations": recs_en,
        "recommendationsTelugu": recs_te,
        "mlPrediction": ml_pred,
        "rulePrediction": {
            "classification": rule_res["classification"],
            "riskScore": rule_res["riskScore"],
            "indicatorCount": len(rule_res["indicators"]),
            "hasSuspiciousUrl": rule_res["hasSuspiciousUrl"],
            "hasActionableRequest": rule_res["hasActionableRequest"],
            "benignSignalsCount": rule_res["benignSignalsCount"],
        },
        "decisionSource": decision_source,
        "uncertaintyNote": uncertainty_note,
        "confidenceNote": confidence_note,
        "modelVersion": model_service.model_version,
        "isModelAvailable": bool(ml_pred.get("available")),
        "backendVersion": settings.app_version,
        "metadata": {
            "analyzedAt": datetime.now(timezone.utc).isoformat(),
            "charCount": len(norm.cleaned),
            "urlCount": len(norm.urls),
            "zeroWidthRemoved": norm.zero_width_removed,
            "hybridStrategyVersion": "hybrid-v2.0",
        },
    }
