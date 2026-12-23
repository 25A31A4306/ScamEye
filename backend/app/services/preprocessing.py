"""Text normalization, URL extraction, and PII redaction for ScamEYE backend."""

from __future__ import annotations

import hashlib
import re
import unicodedata
from dataclasses import dataclass

ZERO_WIDTH_RE = re.compile(r"[\u200B-\u200D\u2060\uFEFF]")
URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>()\"']+|"
    r"(?<![@\w])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+"
    r"(?:com|in|net|org|co|io|xyz|top|click|tk|ml|ga|cf|gq|vip|buzz|shop|online|icu|work|live|site|club|loan|win|bid|info|monster|cam|rest|ly|gl|gd|cc|gy|me|app|apk)"
    r"(?:/[^\s<>()\"']*)?",
    re.IGNORECASE,
)
APK_RE = re.compile(r"\b[\w-]+\.apk\b", re.IGNORECASE)
PHONE_RE = re.compile(r"(?<!\d)(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)")
EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")


@dataclass(frozen=True)
class NormalizedMessage:
    original: str
    cleaned: str
    lowercase: str
    deobfuscated: str
    urls: list[str]
    zero_width_removed: int
    has_apk_mention: bool


def normalize_message(raw_input: str) -> NormalizedMessage:
    original = (raw_input or "").strip()
    if not original:
        return NormalizedMessage(
            original="",
            cleaned="",
            lowercase="",
            deobfuscated="",
            urls=[],
            zero_width_removed=0,
            has_apk_mention=False,
        )

    zero_width_removed = len(ZERO_WIDTH_RE.findall(original))
    cleaned = unicodedata.normalize("NFC", original)
    cleaned = ZERO_WIDTH_RE.sub("", cleaned)
    cleaned = cleaned.replace("\u2018", "'").replace("\u2019", "'")
    cleaned = cleaned.replace("\u201C", '"').replace("\u201D", '"')
    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)

    seen_urls: set[str] = set()
    urls: list[str] = []
    for match in URL_RE.findall(cleaned):
        clean_url = re.sub(r"[.,;:!?)]+$", "", match)
        if clean_url not in seen_urls:
            seen_urls.add(clean_url)
            urls.append(clean_url)

    lowercase = cleaned.lower()
    deobfuscated = (
        re.sub(r"\b0tp\b", "otp", lowercase)
    )
    deobfuscated = re.sub(r"\bk\.y\.c\b", "kyc", deobfuscated)
    deobfuscated = re.sub(r"\bo\.t\.p\b", "otp", deobfuscated)
    deobfuscated = re.sub(r"\bu\.p\.i\b", "upi", deobfuscated)
    deobfuscated = re.sub(r"\bup1\b", "upi", deobfuscated)
    deobfuscated = re.sub(r"\bp1n\b", "pin", deobfuscated)
    deobfuscated = re.sub(r"\bb@nk\b", "bank", deobfuscated)
    deobfuscated = re.sub(r"\bl0ttery\b", "lottery", deobfuscated)
    deobfuscated = re.sub(r"\bp@ssword\b", "password", deobfuscated)
    deobfuscated = re.sub(r"\bc/v/v\b", "cvv", deobfuscated)

    return NormalizedMessage(
        original=original,
        cleaned=cleaned,
        lowercase=lowercase,
        deobfuscated=deobfuscated,
        urls=urls,
        zero_width_removed=zero_width_removed,
        has_apk_mention=bool(APK_RE.search(cleaned)),
    )


def redact_for_model(text: str) -> str:
    """Light PII scrubbing before ML tokenization."""
    out = EMAIL_RE.sub("<EMAIL>", text)
    out = PHONE_RE.sub("<PHONE>", out)
    return out


def safe_message_digest(text: str) -> str:
    """Short non-reversible hash for privacy-safe operational logs (never logs raw text)."""
    return hashlib.sha256(text.encode("utf-8", errors="ignore")).hexdigest()[:12]
