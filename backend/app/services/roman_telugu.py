"""
WordFix — Conservative Roman Telugu & Informal SMS Normalizer (Python parity).

Preserves the original message untouched, protects URLs, never blindly
translates Telugu to English, and returns exact normalization audit entries.
"""

from __future__ import annotations

import re

URL_PROTECT_RE = re.compile(
    r"(?:https?://|www\.)[^\s<>()\"']+|"
    r"(?<![@\w])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+"
    r"(?:com|in|net|org|co|io|xyz|top|click|tk|ml|ga|cf|gq|vip|buzz|shop|online|icu|work|live|site|club|loan|win|bid|info|monster|cam|rest|ly|gl|gd|cc|gy|me|app|apk)"
    r"(?:/[^\s<>()\"']*)?",
    re.IGNORECASE,
)

OBFUSCATION_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\b0tp\b", re.I), "otp"),
    (re.compile(r"\bo\.t\.p\b", re.I), "otp"),
    (re.compile(r"\bo-t-p\b", re.I), "otp"),
    (re.compile(r"\bk\.y\.c\b", re.I), "kyc"),
    (re.compile(r"\bk-y-c\b", re.I), "kyc"),
    (re.compile(r"\bu\.p\.i\b", re.I), "upi"),
    (re.compile(r"\bu-p-i\b", re.I), "upi"),
    (re.compile(r"\bup1\b", re.I), "upi"),
    (re.compile(r"\bp1n\b", re.I), "pin"),
    (re.compile(r"\bp\.i\.n\b", re.I), "pin"),
    (re.compile(r"\bb@nk\b", re.I), "bank"),
    (re.compile(r"\bb4nk\b", re.I), "bank"),
    (re.compile(r"\bl0ttery\b", re.I), "lottery"),
    (re.compile(r"\bp@ssw[o0]rd\b", re.I), "password"),
    (re.compile(r"\bc/v/v\b", re.I), "cvv"),
    (re.compile(r"\bc\.v\.v\b", re.I), "cvv"),
    (re.compile(r"\baadh[a@4]+r\b", re.I), "aadhaar"),
]

WORD_MAP: dict[str, str] = {
    "miku": "meeku", "miru": "meeru", "mi": "mee", "evvariki": "evariki",
    "cheyndi": "cheyandi", "chyandi": "cheyandi", "cheyyandi": "cheyandi",
    "cheyyi": "cheyandi", "cheyyakandi": "cheyakandi",
    "pmpndi": "pampandi", "pampndi": "pampandi", "pampichandi": "pampinchandi",
    "pampinchaali": "pampandi",
    "chepandi": "cheppandi", "cheppndi": "cheppandi", "chppandi": "cheppandi", "cheppnd": "cheppandi",
    "ivandi": "ivvandi", "ivvndi": "ivvandi", "ivvnd": "ivvandi",
    "kottndi": "kottandi", "pettndi": "pettandi", "tesukondi": "theesukondi",
    "ventne": "ventane", "vntne": "ventane", "vntane": "ventane",
    "tvrga": "tvaraga", "thvaraga": "tvaraga", "thwaraga": "tvaraga", "twaraga": "tvaraga",
    "epude": "ippude", "ippde": "ippude",
    "khta": "khata", "kaata": "khata", "khaata": "khata",
    "dbbulu": "dabbulu", "dabulu": "dabbulu", "dablu": "dabbulu",
    "avtundi": "avuthundi", "avthundi": "avuthundi", "avutundi": "avuthundi", "avuthundhi": "avuthundi",
    "ayyindi": "ayindi", "aindi": "ayindi", "ayindhi": "ayindi", "aindhi": "ayindi",
    "lkapothe": "lekapothe", "lekapote": "lekapothe", "lekapothey": "lekapothe",
    "gelichru": "gelicharu", "geluchukunaru": "geluchukunnaru", "gelchukunaru": "geluchukunnaru",
    "bahumanam": "bahumati", "gntallo": "gantallo", "eroju": "ee roju",
    # Informal SMS abbreviations
    "acct": "account", "acnt": "account", "accnt": "account",
    "blk": "block", "blck": "block", "blkd": "blocked",
    "suspnd": "suspend", "suspndd": "suspended",
    "vrfy": "verify", "verfy": "verify",
    "updt": "update", "updte": "update",
    "urgnt": "urgent", "urgntly": "urgently",
    "immdtly": "immediately", "immdly": "immediately", "imm": "immediately",
    "plz": "please", "pls": "please", "plzz": "please",
    "clck": "click", "clk": "click", "lnk": "link",
    "msg": "message", "snd": "send", "shr": "share",
    "ur": "your", "yr": "your", "amt": "amount",
    "num": "number", "nbr": "number", "fr": "for",
    "exprd": "expired", "expir": "expire",
}

ELONG_RE = re.compile(r"([a-z])\1{2,}")


def _collapse_elongation(word: str) -> str:
    if not word.isascii() or not word.isalpha() or len(word) < 4:
        return word
    return ELONG_RE.sub(r"\1", word)


def normalize_roman_telugu_text(lowercase_text: str) -> tuple[str, list[dict[str, str]]]:
    if not lowercase_text:
        return "", []

    urls: list[str] = []

    def _protect(match: re.Match[str]) -> str:
        idx = len(urls)
        urls.append(match.group(0))
        return f"__url_{idx}__"

    working = URL_PROTECT_RE.sub(_protect, lowercase_text)
    changes: dict[str, dict[str, str]] = {}

    def _record(frm: str, to: str) -> None:
        fl, tl = frm.lower(), to.lower()
        if fl != tl and fl not in changes:
            changes[fl] = {"from": fl, "to": tl}

    for pattern, replacement in OBFUSCATION_RULES:
        def _sub(m: re.Match[str], rep: str = replacement) -> str:
            _record(m.group(0), rep)
            return rep

        working = pattern.sub(_sub, working)

    def _sub_word(m: re.Match[str]) -> str:
        word = m.group(0)
        if word.startswith("__url_"):
            return word
        collapsed = _collapse_elongation(word)
        mapped = WORD_MAP.get(collapsed) or WORD_MAP.get(word) or collapsed
        if mapped != word:
            _record(word, mapped)
        return mapped

    working = re.sub(r"\b[a-z]+\b", _sub_word, working)
    working = re.sub(r"__url_(\d+)__", lambda m: urls[int(m.group(1))], working)

    return working, list(changes.values())[:12]
