"""Language & script detection for Telugu, Roman Telugu, code-mixed, and English."""

from __future__ import annotations

import re

from app.services.preprocessing import URL_RE, normalize_message

TELUGU_RE = re.compile(r"[\u0C00-\u0C7F]")
LATIN_RE = re.compile(r"[A-Za-z]")
DIGIT_RE = re.compile(r"\d")

ROMAN_TELUGU_MARKERS = [
    "mee", "meeku", "meeru", "mee account", "mi account", "mi otp", "meekosam",
    "nundi", "ninchi", "dwara", "kosam", "gurinchi", "lo", "loni", "lona",
    "cheyandi", "chesukondi", "cheyali", "chestham", "chesthunnam", "chesaru",
    "cheyakandi", "cheppandi", "cheppakandi", "pampandi", "pampinchandi",
    "ivvandi", "ivvakandi", "nokkandi", "kottandi", "chudandi", "ventane",
    "tvaraga", "thvaraga", "ee roju", "eroju", "ippude", "ayindi", "ayyindi",
    "avuthundi", "avutundi", "avvadu", "untundi", "unnaru", "ledu", "kavali",
    "kaavali", "kaledu", "chala", "bagunnara", "bagunna", "namaskaram",
    "namaste", "dhanyavadalu", "dabbulu", "dabbu", "khata", "geluchukunnaru",
    "gelicharu", "bahumati", "bahumanam", "mosam", "jagratha", "bandh",
    "aagipothundi", "raddu", "vachindi", "vastundi", "pettandi", "theesukondi",
    "tesukondi", "kattandi", "kattali", "intiki", "amma", "nanna", "anna",
    "akka", "lekapothe", "lekapote", "evvariki", "evariki", "taruvata",
    "tarvata", "mundu", "panchukovaddu", "vachanu", "vastunna", "kaluddam",
]

ENGLISH_CORE_WORDS = {
    "your", "you", "the", "is", "are", "will", "be", "has", "have", "been",
    "this", "that", "with", "from", "for", "and", "not", "please", "click",
    "here", "now", "immediately", "urgent", "account", "blocked", "suspended",
    "update", "verify", "share", "send", "today", "expired", "congratulations",
    "won", "claim", "reward", "cashback", "hello", "dear", "customer", "bank",
    "free", "offer", "job", "apply", "install", "download", "meeting", "tomorrow",
    "thanks", "thank", "call", "number", "password", "details", "team",
}


def detect_language(raw_or_cleaned: str) -> dict:
    text = normalize_message(raw_or_cleaned).cleaned
    if not text:
        return {
            "code": "Unknown",
            "label": "Unknown",
            "teluguLabel": "గుర్తించబడలేదు",
            "confidence": 0.0,
            "teluguRatio": 0.0,
            "latinRatio": 0.0,
            "digitRatio": 0.0,
            "romanTeluguHits": [],
        }

    stripped = URL_RE.sub(" ", text)
    te_chars = len(TELUGU_RE.findall(stripped))
    la_chars = len(LATIN_RE.findall(stripped))
    digits = len(DIGIT_RE.findall(stripped))
    letter_total = te_chars + la_chars

    te_ratio = te_chars / letter_total if letter_total > 0 else 0.0
    la_ratio = la_chars / letter_total if letter_total > 0 else 0.0
    lower = stripped.lower()
    words = [w for w in re.split(r"[^a-z']+", lower) if w]
    word_set = set(words)

    roman_hits = [
        m for m in ROMAN_TELUGU_MARKERS if (m in lower if " " in m else m in word_set)
    ]
    en_hits = sum(1 for w in words if w in ENGLISH_CORE_WORDS)

    if letter_total == 0:
        code, label, te_label, conf = "Unknown", "Unknown / Numeric", "తెలియదు / సంఖ్యలు", 0.30
    elif te_ratio >= 0.72 and en_hits < 3:
        code, label, te_label = "Telugu", "Telugu Script", "తెలుగు లిపి"
        conf = min(0.98, 0.80 + te_ratio * 0.18)
    elif te_chars >= 2 and la_chars >= 3:
        code, label, te_label, conf = (
            "Telugu-English",
            "Telugu-English (Code-Mixed)",
            "తెలుగు-ఇంగ్లీష్ మిశ్రమం",
            0.90,
        )
    elif te_ratio >= 0.12:
        code, label, te_label, conf = "Telugu", "Telugu Script", "తెలుగు లిపి", 0.84
    elif len(roman_hits) >= 2:
        ratio_roman = len(roman_hits) / max(len(words), 1)
        if en_hits >= 3 and ratio_roman < 0.38:
            code, label, te_label, conf = (
                "Telugu-English",
                "Telugu-English (Code-Mixed)",
                "తెలుగు-ఇంగ్లీష్ మిశ్రమం",
                0.82,
            )
        else:
            code, label, te_label = "Roman Telugu", "Roman Telugu", "రోమన్ తెలుగు"
            conf = min(0.94, 0.68 + len(roman_hits) * 0.06)
    elif len(roman_hits) == 1 and len(words) <= 12:
        code, label, te_label, conf = "Roman Telugu", "Roman Telugu", "రోమన్ తెలుగు", 0.62
    else:
        code, label, te_label = "English", "English", "ఇంగ్లీష్"
        conf = min(0.95, 0.72 + min(en_hits, 6) * 0.04)

    return {
        "code": code,
        "label": label,
        "teluguLabel": te_label,
        "confidence": round(conf, 2),
        "teluguRatio": round(te_ratio, 2),
        "latinRatio": round(la_ratio, 2),
        "digitRatio": round(digits / max(len(stripped), 1), 2),
        "romanTeluguHits": roman_hits[:8],
    }
