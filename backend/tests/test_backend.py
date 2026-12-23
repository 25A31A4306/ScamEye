"""
Comprehensive pytest suite for ScamEYE v2.0 FastAPI backend, preprocessing,
dataset leakage prevention, hybrid ML + rule combination, and API contract.
"""

from __future__ import annotations

import logging
import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.main import app  # noqa: E402
from app.services.hybrid_detector import combine_predictions  # noqa: E402
from app.services.preprocessing import normalize_message, redact_for_model, safe_message_digest  # noqa: E402
from app.services.rule_engine import run_rule_engine  # noqa: E402
from app.utils.language_detection import detect_language  # noqa: E402
from training.prepare_dataset import (  # noqa: E402
    deduplicate_and_group,
    normalize_text,
    redact_pii,
    stratified_group_split,
)

client = TestClient(app)


# === Preprocessing & Dataset Pipeline Tests ===

def test_unicode_normalization_and_zero_width_stripping():
    norm = normalize_message("Urgent!\u200B\u200C Your O\u200BTP verify at http://sbi-kyc.xyz.")
    assert norm.zero_width_removed == 3
    assert "\u200b" not in norm.cleaned
    assert norm.urls == ["http://sbi-kyc.xyz"]


def test_pii_redaction_removes_phone_email_and_otp_digits():
    raw = "Call 9876543210 or email scam@evil.xyz with OTP 482910"
    scrubbed = redact_pii(normalize_text(raw))
    assert "9876543210" not in scrubbed
    assert "scam@evil.xyz" not in scrubbed
    assert "482910" not in scrubbed
    assert "<PHONE>" in scrubbed
    assert "<EMAIL>" in scrubbed
    assert "<CODE>" in scrubbed


def test_model_redaction_and_safe_digest():
    assert "9876543210" not in redact_for_model("Contact 9876543210 now")
    d = safe_message_digest("secret message")
    assert len(d) == 12
    assert "secret" not in d


def test_deduplication_and_no_split_leakage():
    records = [
        {"id": "1", "text": "Your SBI KYC expired today click http://sbi.xyz", "label": "SCAM", "language": "English", "is_synthetic": True},
        {"id": "2", "text": "Your SBI KYC expired today click http://sbi.xyz", "label": "SCAM", "language": "English", "is_synthetic": True},
        {"id": "3", "text": "Your SBI KYC expired today! click http://sbi.xyz now", "label": "SCAM", "language": "English", "is_synthetic": True},
        {"id": "4", "text": "Hello friend see you tomorrow at campus", "label": "SAFE", "language": "English", "is_synthetic": True},
        {"id": "5", "text": "Meeting notes attached for review today", "label": "SAFE", "language": "English", "is_synthetic": True},
        {"id": "6", "text": "Happy birthday hope you have a great day", "label": "SAFE", "language": "English", "is_synthetic": True},
        {"id": "7", "text": "Exam schedule updated on college portal", "label": "SAFE", "language": "English", "is_synthetic": True},
        {"id": "8", "text": "Lunch break at 1pm in the cafeteria", "label": "SAFE", "language": "English", "is_synthetic": True},
    ]
    unique, stats = deduplicate_and_group(records, near_dup_threshold=0.75)
    assert stats["exact_duplicates_removed"] == 1
    assert stats["near_duplicates_grouped"] >= 1

    train, val, test = stratified_group_split(unique, seed=42)
    train_clusters = {r["cluster_id"] for r in train}
    val_clusters = {r["cluster_id"] for r in val}
    test_clusters = {r["cluster_id"] for r in test}
    assert train_clusters.isdisjoint(val_clusters)
    assert train_clusters.isdisjoint(test_clusters)
    assert val_clusters.isdisjoint(test_clusters)


# === Language Detection Tests ===

def test_language_detection_multilingual():
    assert detect_language("నమస్కారం రాము రేపు కాలేజీలో కలుద్దాం")["code"] == "Telugu"
    assert detect_language("Mee OTP ventane pampandi lekapothe block")["code"] == "Roman Telugu"
    assert detect_language("Dear customer మీ SBI account block అవుతుంది")["code"] == "Telugu-English"
    assert detect_language("Work from home చేసి daily Rs.2500 earn cheyandi")["code"] == "Telugu-English"
    assert detect_language("Tomorrow team meeting is at 10 AM")["code"] == "English"


# === Hybrid Combination Strategy Tests ===

def test_hybrid_fallback_when_model_unavailable():
    rule_res = run_rule_engine("Share your OTP now to avoid account block: https://bit.ly/fake")
    ml_unavailable = {"available": False}
    cls, score, source, note = combine_predictions(ml_unavailable, rule_res)
    assert source == "rule-based-fallback"
    assert cls == "SCAM"
    assert score >= 60
    assert note is None


def test_hybrid_agreement_scam():
    rule_res = {"classification": "SCAM", "riskScore": 82, "indicators": [{"id": "x"}]}
    ml_pred = {"available": True, "scamProbability": 0.91, "thresholdScam": 0.65, "thresholdSafe": 0.30}
    cls, score, source, note = combine_predictions(ml_pred, rule_res)
    assert source == "hybrid"
    assert cls == "SCAM"
    assert score >= 82
    assert note is None


def test_hybrid_pure_ml_safe_when_no_rule_hits():
    rule_res = {"classification": "SAFE", "riskScore": 0, "indicators": []}
    ml_pred = {"available": True, "scamProbability": 0.08, "thresholdScam": 0.65, "thresholdSafe": 0.30}
    cls, score, source, note = combine_predictions(ml_pred, rule_res)
    assert source == "muril-ml"
    assert cls == "SAFE"
    assert score == 8
    assert note is None


def test_hybrid_disagreement_returns_cautious_suspicious():
    # ML says SCAM, rules say SAFE -> MUST NOT claim SAFE
    rule_safe = {"classification": "SAFE", "riskScore": 5, "indicators": []}
    ml_scam = {"available": True, "scamProbability": 0.88, "thresholdScam": 0.65, "thresholdSafe": 0.30}
    cls, score, source, note = combine_predictions(ml_scam, rule_safe)
    assert source == "hybrid"
    assert cls == "SUSPICIOUS"
    assert 30 <= score <= 59
    assert note is not None

    # Rules say SCAM, ML says SAFE -> MUST NOT claim SAFE
    rule_scam = {"classification": "SCAM", "riskScore": 85, "indicators": [{"id": "x"}]}
    ml_safe = {"available": True, "scamProbability": 0.12, "thresholdScam": 0.65, "thresholdSafe": 0.30}
    cls2, score2, source2, note2 = combine_predictions(ml_safe, rule_scam)
    assert source2 == "hybrid"
    assert cls2 == "SUSPICIOUS"
    assert 30 <= score2 <= 59
    assert note2 is not None


def test_hybrid_uncertain_ml_band():
    rule_res = {"classification": "SAFE", "riskScore": 10, "indicators": []}
    ml_mid = {"available": True, "scamProbability": 0.48, "thresholdScam": 0.65, "thresholdSafe": 0.30}
    cls, score, source, note = combine_predictions(ml_mid, rule_res)
    assert source == "hybrid"
    assert cls == "SUSPICIOUS"
    assert 30 <= score <= 59
    assert note is not None


# === FastAPI Endpoint & Contract Tests ===

def test_root_endpoint():
    res = client.get("/")
    assert res.status_code == 200
    body = res.json()
    assert body["service"] == "ScamEYE API"
    assert body["health"] == "/health"
    assert body["docs"] == "/docs"


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["backendVersion"] == "2.0.0"
    assert body["modelAvailable"] is False  # Honest: no checkpoint trained locally
    assert body["decisionMode"] == "rule-based-fallback"
    assert res.headers.get("X-Content-Type-Options") == "nosniff"


def test_analyze_scam_scenarios_and_contract():
    scenarios = [
        ("అత్యవసర హెచ్చరిక: మీ SBI ఖాతా బ్లాక్ అవుతుంది. ఓటీపీ పంపండి http://sbi-kyc.xyz", "Telugu-English", "SCAM"),
        ("Mee OTP ventane pampandi lekapothe account block chestham", "Roman Telugu", "SCAM"),
        ("Congratulations! Meeru Rs.50,000 cashback win ayyaru. Fee send cheyandi https://tinyurl.com/fake", "Telugu-English", "SCAM"),
        ("Urgent! Your KYC expired. Click here http://hdfc-verify.click and share OTP", "English", "SCAM"),
    ]
    for msg, _expected_lang, expected_cls in scenarios:
        res = client.post("/analyze", json={"message": msg})
        assert res.status_code == 200
        body = res.json()
        for key in (
            "classification",
            "riskScore",
            "language",
            "detectedIndicators",
            "explanation",
            "recommendation",
            "mlPrediction",
            "rulePrediction",
            "modelVersion",
            "isModelAvailable",
            "decisionSource",
        ):
            assert key in body
        assert body["classification"] == expected_cls
        assert body["isModelAvailable"] is False
        assert body["decisionSource"] == "rule-based-fallback"


def test_analyze_legitimate_and_advisory_messages():
    safe_msgs = [
        "నమస్కారం రాము! రేపు ఉదయం కాలేజీలో కలుద్దాం. ధన్యవాదాలు.",
        "Tomorrow hackathon review meeting is at 10:30 AM.",
        "482910 is your OTP. Valid for 5 minutes. Never share this OTP with anyone.",
    ]
    for msg in safe_msgs:
        res = client.post("/analyze", json={"message": msg})
        assert res.status_code == 200
        body = res.json()
        assert body["classification"] == "SAFE", f"False positive on: {msg} -> {body}"


def test_analyze_empty_and_oversized_input_validation():
    r_empty = client.post("/analyze", json={"message": "   "})
    assert r_empty.status_code == 422

    r_missing = client.post("/analyze", json={})
    assert r_missing.status_code == 422

    r_long = client.post("/analyze", json={"message": "a" * 4500})
    assert r_long.status_code == 422


def test_privacy_safe_logging_never_logs_raw_message(caplog):
    secret_phrase = "SUPER_SECRET_USER_TEXT_998877"
    with caplog.at_level(logging.INFO, logger="scameye.analyze"):
        res = client.post("/analyze", json={"message": f"Hello {secret_phrase}"})
    assert res.status_code == 200
    assert secret_phrase not in caplog.text


def test_corrupted_checkpoint_falls_back_safely(tmp_path):
    from app.services.model_service import MurilModelService

    bad_dir = tmp_path / "corrupt-muril"
    bad_dir.mkdir()
    (bad_dir / "config.json").write_text("{not valid json", encoding="utf-8")
    (bad_dir / "model.safetensors").write_bytes(b"corrupted-bytes")

    svc = MurilModelService(model_dir=bad_dir)
    assert svc.is_available is False
    pred = svc.predict("Share your OTP now")
    assert pred["available"] is False
    assert pred["scamProbability"] is None
    assert pred["reason"] is not None


def test_wordfix_roman_telugu_normalization_and_url_protection():
    from app.services.roman_telugu import normalize_roman_telugu_text

    normalized, changes = normalize_roman_telugu_text(
        "mi 0tp vntne pmpndi lkapothe acct blk avtundi https://sbi-kyc.xyz/pathhh"
    )
    assert "mee" in normalized
    assert "otp" in normalized
    assert "ventane" in normalized
    assert "pampandi" in normalized
    assert "account" in normalized
    assert "block" in normalized
    assert "avuthundi" in normalized
    assert "https://sbi-kyc.xyz/pathhh" in normalized  # URL preserved verbatim
    assert len(changes) >= 6


def test_analyze_unseen_informal_and_a_to_h_categories():
    # A-D: Scam across Telugu, informal Roman Telugu, code-mixed, English
    scams = [
        "అభినందనలు! మీరు ₹25 లక్షల లాటరీ గెలుచుకున్నారు. ₹2500 ప్రాసెసింగ్ ఫీజు చెల్లించండి.",
        "mi 0tp vntne pmpndi lkapothe ur sbi acct blk avtundi",
        "Your KYC pending lo undi. Immediate గా updt cheyndi: https://hdfc-verify.click",
        "Urgent! Your bank acct suspended. Click http://sbi-updte.xyz and snd c/v/v",
    ]
    for msg in scams:
        res = client.post("/analyze", json={"message": msg})
        assert res.status_code == 200
        assert res.json()["classification"] in {"SCAM", "SUSPICIOUS"}, msg

    # E-H: Legitimate across Telugu, Roman Telugu, code-mixed, English
    safe = [
        "నమస్కారం రాము! రేపు ఉదయం కాలేజీలో కలుద్దాం.",
        "anna nenu intiki vachanu, repu kaluddam",
        "Nenu ee roju evening bank ki velli passbook print cheyinchukunna.",
        "482910 is ur otp. never shr otp with anyone",
    ]
    for msg in safe:
        res = client.post("/analyze", json={"message": msg})
        assert res.status_code == 200
        assert res.json()["classification"] == "SAFE", f"False positive: {msg} -> {res.json()}"
