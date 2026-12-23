"""
Explainable weighted multilingual rule engine (Python parity with src/engine/scamDetector.js).
Serves both as the explainability provider alongside MuRIL AND as the safe offline fallback.
"""

from __future__ import annotations

import re
from urllib.parse import urlparse

from app.services.preprocessing import NormalizedMessage, normalize_message

CATEGORY_LABELS: dict[str, dict[str, str]] = {
    "otp_theft": {"label": "OTP Scam", "telugu": "OTP మోసం"},
    "upi_fraud": {"label": "UPI / Payment Fraud", "telugu": "UPI / చెల్లింపు మోసం"},
    "fake_bank_alert": {"label": "Fake Bank Alert", "telugu": "నకిలీ బ్యాంక్ హెచ్చరిక"},
    "kyc_scam": {"label": "KYC Update Fraud", "telugu": "KYC అప్‌డేట్ మోసం"},
    "lottery_prize": {"label": "Lottery & Prize Fraud", "telugu": "లాటరీ & బహుమతి మోసం"},
    "phishing_url": {"label": "Phishing URL", "telugu": "ఫిషింగ్ లింక్"},
    "fake_job": {"label": "Fake Job / Task Offer", "telugu": "నకిలీ ఉద్యోగ ఆఫర్"},
    "identity_theft": {"label": "Identity / Remote Access", "telugu": "గుర్తింపు చోరీ / రిమోట్ యాక్సెస్"},
    "urgency_threat": {"label": "Urgency & Threat Tactics", "telugu": "తక్షణ భయపెట్టే పద్ధతులు"},
    "impersonation": {"label": "Authority Impersonation", "telugu": "అధికారి నటన"},
}

TRUSTED_DOMAINS = (
    "gov.in", "nic.in", "uidai.gov.in", "cybercrime.gov.in", "rbi.org.in",
    "npci.org.in", "sbi.co.in", "onlinesbi.sbi", "hdfcbank.com", "icicibank.com",
    "axisbank.com", "kotak.com", "pnbindia.in", "bankofbaroda.in", "canarabank.com",
    "incometax.gov.in", "epfindia.gov.in", "irctc.co.in",
)
SHORTENER_DOMAINS = (
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rb.gy", "goo.gl",
    "shorturl.at", "tiny.cc", "ow.ly", "rebrand.ly", "buff.ly", "t.ly",
)
SUSPICIOUS_TLDS = {
    "xyz", "top", "click", "tk", "ml", "ga", "cf", "gq", "vip", "buzz",
    "shop", "online", "icu", "work", "live", "site", "club", "loan", "win",
    "bid", "info", "monster", "cam", "rest",
}
BRAND_KEYWORDS = (
    "sbi", "yono", "hdfc", "icici", "axis", "kotak", "pnb", "kyc", "upi",
    "paytm", "phonepe", "gpay", "bhim", "npci", "rbi", "aadhar", "aadhaar",
    "pan", "kbc", "lottery", "reward", "cashback", "refund", "claim", "verify",
    "update", "login", "secure", "prize", "challan",
)

NEGATION_PREFIX_RE = re.compile(
    r"(?:^|[\s.,;:!?(])(?:never|do\s+not|don't|dont|please\s+do\s+not|not\s+to|"
    r"avoid|stop|don’t|evariki|evvariki|ఎవరికీ)\s*$",
    re.IGNORECASE,
)
NEGATION_WITHIN_RE = re.compile(
    r"\b(?:never|do\s+not|don't|dont|cheyakandi|cheppakandi|ivvakandi|pampakandi|pampavaddu|kottavaddu)\b|"
    r"(?:చెప్పకండి|పంపకండి|ఇవ్వకండి|చేయకండి|పంచుకోవద్దు|క్లిక్\s*చేయకండి)",
    re.IGNORECASE,
)

BENIGN_CONTEXT_PATTERNS = [
    re.compile(r"\b(?:never|do\s+not|don't|dont|avoid)\s+(?:share|disclose|give|tell|forward|click|reveal|enter)\b.{0,30}\b(?:otp|pin|cvv|password|details|code|link|anyone|callers?)\b", re.I),
    re.compile(r"\b(?:beware\s+of\s+scam|scam\s+alert|fraud\s+alert|fake\s+message|valid\s+for\s+\d+\s+minutes?|if\s+you\s+did\s+not\s+request)\b", re.I),
    re.compile(r"\b(?:evvariki|evariki)\s+(?:share\s+cheyakandi|cheppakandi|ivvakandi|pampavaddu)\b", re.I),
    re.compile(r"(?:ఎవరికీ\s*(?:చెప్పకండి|పంపకండి|ఇవ్వకండి|షేర్\s*చేయకండి|పంచుకోవద్దు)|క్లిక్\s*చేయకండి|నకిలీ\s*సందేశం|జాగ్రత్తగా\s*ఉండండి)", re.I),
]

SAFE_CONVERSATION_PATTERNS = [
    re.compile(r"\b(?:credited\s+to|debited\s+from|available\s+balance|statement\s+is\s+ready|meeting\s+at|tomorrow|syllabus|exams?|birthday|lunch|dinner|thanks|thank\s+you)\b", re.I),
    re.compile(r"\b(?:vachanu|vastunna|kaluddam|notes\s+pampu|bagunnava|bagunnara)\b", re.I),
    re.compile(r"(?:నమస్కారం|ధన్యవాదాలు|కలుద్దాం|కాలేజీ|నోట్స్|పుట్టినరోజు|శుభాకాంక్షలు|భోజనం)", re.I),
]

INDICATOR_RULES: list[dict] = [
    {
        "id": "otp_request_en",
        "category": "otp_theft",
        "weight": 42,
        "severity": "high",
        "is_actionable": True,
        "label": "OTP Sharing Request",
        "description": "Explicitly asks you to share, send, tell, or enter a One-Time Password (OTP).",
        "descriptionTe": "మీ OTP (వన్-టైమ్ పాస్‌వర్డ్) ను పంపమని లేదా చెప్పమని కోరుతోంది.",
        "patterns": [
            re.compile(r"\b(?:share|send|give|tell|forward|provide|verify|enter|submit|read|reply(?:\s+with)?)\b.{0,32}\b(?:otp|one[\s-]?time[\s-]?password|verification\s*code|security\s*code|passcode)\b", re.I),
            re.compile(r"\b(?:otp|verification\s*code|one[\s-]?time[\s-]?password)\b.{0,28}\b(?:share|send|give|tell|forward|provide|reply|submit|needed|required|now|immediately|urgent)\b", re.I),
        ],
    },
    {
        "id": "otp_request_roman_te",
        "category": "otp_theft",
        "weight": 44,
        "severity": "high",
        "is_actionable": True,
        "label": "OTP Request (Roman Telugu)",
        "description": "Asks for your OTP in Roman Telugu (e.g., OTP pampandi, OTP cheppandi).",
        "descriptionTe": "రోమన్ తెలుగులో మీ OTP పంపమని లేదా చెప్పమని అడుగుతోంది.",
        "patterns": [
            re.compile(r"\b(?:otp|code|pin|password)\b.{0,30}\b(?:pampandi|pampinchandi|cheppandi|ivvandi|send\s*cheyandi|share\s*cheyandi|pettandi|kottandi)\b", re.I),
            re.compile(r"\b(?:meeku|mee|mi)\b.{0,20}\b(?:vachina|ochina)\b.{0,20}\b(?:otp|code|pin)\b", re.I),
        ],
    },
    {
        "id": "otp_request_te",
        "category": "otp_theft",
        "weight": 44,
        "severity": "high",
        "is_actionable": True,
        "label": "OTP Request (Telugu Script)",
        "description": "Requests your OTP or verification code in Telugu script.",
        "descriptionTe": "తెలుగు లిపిలో మీ OTP లేదా ధృవీకరణ కోడ్‌ను చెప్పమని/పంపమని కోరుతోంది.",
        "patterns": [
            re.compile(r"(?:ఓటీపీ|ఓటిపి|OTP|కోడ్|పాస్‌?వర్డ్).{0,35}(?:పంపండి|పంపించండి|చెప్పండి|ఇవ్వండి|షేర్\s*చేయండి|నమోదు\s*చేయండి|ఎంటర్\s*చేయండి)", re.I),
            re.compile(r"(?:మీకు\s*వచ్చిన|మీ\s*ఫోన్‌?కు\s*వచ్చిన).{0,25}(?:ఓటీపీ|ఓటిపి|OTP|కోడ్)", re.I),
        ],
    },
    {
        "id": "upi_pin_request",
        "category": "upi_fraud",
        "weight": 46,
        "severity": "high",
        "is_actionable": True,
        "label": "UPI PIN / MPIN Request",
        "description": "Asks for your UPI PIN or MPIN. You never need a PIN to receive money.",
        "descriptionTe": "UPI PIN లేదా MPIN అడుగుతోంది. డబ్బులు అందుకోవడానికి పిన్ ఎప్పుడూ అవసరం లేదు.",
        "patterns": [
            re.compile(r"\b(?:upi\s*pin|m[\s-]?pin|atm\s*pin|cvv|card\s*pin|netbanking\s*password)\b.{0,32}\b(?:enter|share|send|tell|type|submit|verify|confirm|cheppandi|pampandi|ivvandi|kottandi|pettandi)\b", re.I),
            re.compile(r"\b(?:enter|share|send|tell|submit|confirm|verify|kottandi|pettandi)\b.{0,28}\b(?:upi\s*pin|m[\s-]?pin|atm\s*pin|cvv)\b", re.I),
            re.compile(r"(?:UPI\s*పిన్|యూపీఐ\s*పిన్|MPIN|ATM\s*పిన్|CVV|పిన్\s*నంబర్).{0,35}(?:నమోదు|ఎంటర్|చెప్పండి|పంపండి|ఇవ్వండి|షేర్|కొట్టండి|పెట్టండి)", re.I),
        ],
    },
    {
        "id": "upi_collect_lure",
        "category": "upi_fraud",
        "weight": 34,
        "severity": "high",
        "is_actionable": True,
        "label": "UPI Receive-Money / Collect Trick",
        "description": "Claims you must scan a QR code, approve a request, or enter a PIN to receive money.",
        "descriptionTe": "డబ్బులు లేదా క్యాష్‌బ్యాక్ పొందడానికి QR స్కాన్ చేయాలని లేదా పిన్ ఎంటర్ చేయాలని చెబుతోంది.",
        "patterns": [
            re.compile(r"\b(?:receive|get|claim|accept)\b.{0,32}\b(?:money|cashback|refund|reward|amount)\b.{0,35}\b(?:pin|qr|scan|approve|collect\s*request)\b", re.I),
            re.compile(r"\b(?:cashback|refund|dabbulu|amount)\b.{0,32}\b(?:ravali|raavali|raavadaniki|pondadaniki)\b.{0,28}\b(?:pin|qr|scan|approve|kottandi)\b", re.I),
            re.compile(r"(?:డబ్బులు|క్యాష్‌?\s*బ్యాక్|రిఫండ్|బహుమతి).{0,35}(?:రావడానికి|పొందడానికి|తీసుకోవడానికి).{0,35}(?:పిన్|PIN|QR|క్యూఆర్|స్కాన్|అప్రూవ్)", re.I),
        ],
    },
    {
        "id": "advance_payment_request",
        "category": "upi_fraud",
        "weight": 32,
        "severity": "medium",
        "is_actionable": True,
        "label": "Fee / Money Transfer Request",
        "description": "Requests paying a processing, registration, or tax fee upfront.",
        "descriptionTe": "ప్రాసెసింగ్ ఫీజు, రిజిస్ట్రేషన్ ఫీజు లేదా ముందస్తు డబ్బు పంపాలని కోరుతోంది.",
        "patterns": [
            re.compile(r"\b(?:pay|send|transfer|deposit)\b.{0,25}\b(?:processing|registration|release|gst|tax|delivery|customs|activation|verification)\s*(?:fee|fees|charge|charges|amount)\b", re.I),
            re.compile(r"\b(?:processing|registration|tax|gst|verification)\s*(?:fee|charge|charges|amount)\b.{0,25}\b(?:pay|send|transfer|cheyandi|kattandi|pampandi)\b", re.I),
            re.compile(r"(?:ప్రాసెసింగ్|రిజిస్ట్రేషన్|ధృవీకరణ|ట్యాక్స్|GST)\s*(?:ఫీజు|ఛార్జ్|డబ్బు|మొత్తం).{0,30}(?:చెల్లించండి|కట్టండి|పంపండి)", re.I),
        ],
    },
    {
        "id": "account_block_threat",
        "category": "fake_bank_alert",
        "weight": 32,
        "severity": "high",
        "is_actionable": False,
        "label": "Account / Service Block Threat",
        "description": "Warns that your bank account, SIM, card, or electricity connection will be blocked.",
        "descriptionTe": "మీ బ్యాంక్ ఖాతా, సిమ్, కార్డ్ లేదా విద్యుత్ కనెక్షన్ బ్లాక్ అవుతుందని భయపెడుతోంది.",
        "patterns": [
            re.compile(r"\b(?:account|a/c|card|sim|wallet|upi|electricity|power)\b.{0,30}\b(?:blocked|suspended|frozen|deactivated|closed|locked|disconnected)\b", re.I),
            re.compile(r"\b(?:account|khata|sim|card|current|power)\b.{0,30}\b(?:block|bandh|band|suspend|cut)\b", re.I),
            re.compile(r"(?:ఖాతా|అకౌంట్|కార్డ్|సిమ్|విద్యుత్|కరెంట్).{0,35}(?:బ్లాక్|నిలిపివేయ|రద్దు|సస్పెండ్|బంద్|ఫ్రీజ్|కట్\s*చేయ)", re.I),
        ],
    },
    {
        "id": "kyc_urgency",
        "category": "kyc_scam",
        "weight": 30,
        "severity": "medium",
        "is_actionable": False,
        "label": "Urgent KYC / PAN / Aadhaar Demand",
        "description": "Claims your KYC, PAN, or Aadhaar expired and requires urgent update.",
        "descriptionTe": "మీ KYC, PAN లేదా ఆధార్ గడువు ముగిసిందని తక్షణమే అప్‌డేట్ చేయాలని కోరుతోంది.",
        "patterns": [
            re.compile(r"\b(?:kyc|re[\s-]?kyc|pan\s*card|aadhaar?|aadhar)\b.{0,30}\b(?:expir|pending|update|verify|link|block|urgent|cheyandi|ayindi)\b", re.I),
            re.compile(r"(?:కేవైసీ|కెవైసి|KYC|పాన్\s*కార్డ్|PAN|ఆధార్).{0,35}(?:అప్‌?\s*డేట్|పూర్తి\s*చేయండి|ధృవీకరించండి|గడువు\s*ముగిసింది|పెండింగ్|లింక్\s*చేయండి)", re.I),
        ],
    },
    {
        "id": "lottery_prize",
        "category": "lottery_prize",
        "weight": 36,
        "severity": "high",
        "is_actionable": False,
        "label": "Lottery / Prize Winner Claim",
        "description": "Announces an unexpected lottery win, lucky draw, or large cash prize.",
        "descriptionTe": "మీరు ఊహించని లాటరీ, లక్కీ డ్రా లేదా పెద్ద నగదు బహుమతి గెలుచుకున్నారని చెబుతోంది.",
        "patterns": [
            re.compile(r"\b(?:congratulations|congrats|winner|won)\b.{0,38}\b(?:lottery|lucky\s*draw|jackpot|prize|kbc|crore|lakh|lakhs|cashback|reward|rs\.?\s*\d|₹\s*\d)\b", re.I),
            re.compile(r"\b(?:geluchukunnaru|gelicharu|win\s*ayyaru)\b.{0,35}\b(?:lottery|prize|bahumati|lakh|lakshalu|cashback|reward)\b", re.I),
            re.compile(r"(?:అభినందనలు|గెలుచుకున్నారు|గెలిచారు).{0,40}(?:లాటరీ|లక్కీ\s*డ్రా|బహుమతి|లక్ష|కోటి|క్యాష్‌?\s*బ్యాక్|కేబీసీ|KBC)", re.I),
        ],
    },
    {
        "id": "fake_job_offer",
        "category": "fake_job",
        "weight": 30,
        "severity": "medium",
        "is_actionable": False,
        "label": "Unrealistic Work-From-Home / Job Offer",
        "description": "Promises high daily earnings for simple online or Telegram/WhatsApp tasks.",
        "descriptionTe": "సులభమైన ఆన్‌లైన్ పనులతో రోజుకు అధిక ఆదాయం వస్తుందని ఆశ చూపుతోంది.",
        "patterns": [
            re.compile(r"\b(?:earn|income)\b.{0,22}\b(?:rs\.?|inr|₹)?\s*\d[\d,]*.{0,25}\b(?:day|daily|work\s*from\s*home|part[\s-]?time|task|telegram|whatsapp)\b", re.I),
            re.compile(r"\b(?:roju|daily)\b.{0,25}\b(?:rs\.?|₹)?\s*\d[\d,]*.{0,25}\b(?:sampadinchandi|earn|part[\s-]?time|intlo\s*undi)\b", re.I),
            re.compile(r"(?:ఇంట్లో\s*ఉండి|పార్ట్‌?\s*టైమ్\s*ఉద్యోగం|రోజుకు\s*₹?\s*[\d,]+).{0,40}(?:సంపాదించండి|సంపాదించవచ్చు|వాట్సాప్|టెలిగ్రామ్|లైక్)", re.I),
        ],
    },
    {
        "id": "remote_access_app",
        "category": "identity_theft",
        "weight": 45,
        "severity": "high",
        "is_actionable": True,
        "label": "Remote Access App Request",
        "description": "Asks you to install AnyDesk, TeamViewer, QuickSupport, or similar screen-sharing apps.",
        "descriptionTe": "AnyDesk, TeamViewer, QuickSupport వంటి రిమోట్ యాక్సెస్ యాప్‌లను ఇన్‌స్టాల్ చేయమని కోరుతోంది.",
        "patterns": [
            re.compile(r"\b(?:anydesk|any\s*desk|teamviewer|quicksupport|rustdesk|screenshare|screen\s*share)\b", re.I),
            re.compile(r"(?:ఎనీడెస్క్|AnyDesk|టీమ్‌?\s*వ్యూయర్|క్విక్\s*సపోర్ట్|స్క్రీన్\s*షేర్)", re.I),
        ],
    },
    {
        "id": "credential_theft",
        "category": "identity_theft",
        "weight": 38,
        "severity": "high",
        "is_actionable": True,
        "label": "Sensitive Credentials / ID Request",
        "description": "Asks for passwords, Aadhaar, PAN, bank account, or card details.",
        "descriptionTe": "పాస్‌వర్డ్, ఆధార్, PAN, బ్యాంక్ ఖాతా లేదా కార్డ్ వివరాలు పంపమని కోరుతోంది.",
        "patterns": [
            re.compile(r"\b(?:send|share|enter|provide|submit|reply|pampandi|cheppandi|ivvandi)\b.{0,30}\b(?:password|aadhaar?|pan\s*(?:no|number)?|card\s*(?:number|details)|expiry\s*date|cvv|bank\s*details|ifsc)\b", re.I),
            re.compile(r"(?:ఆధార్|పాన్|PAN|పాస్‌?\s*వర్డ్|కార్డ్\s*నంబర్|బ్యాంక్\s*వివరాలు|CVV).{0,35}(?:పంపండి|పంపించండి|చెప్పండి|ఇవ్వండి|నమోదు\s*చేయండి)", re.I),
        ],
    },
    {
        "id": "urgency_threat",
        "category": "urgency_threat",
        "weight": 17,
        "severity": "medium",
        "is_actionable": False,
        "label": "High-Pressure Urgency",
        "description": "Uses deadlines or threats (digital arrest, police case, tonight) to rush action.",
        "descriptionTe": "ఆలోచించకుండా వెంటనే చర్య తీసుకునేలా తక్షణ గడువు లేదా భయపెట్టే ఒత్తిడి పెడుతోంది.",
        "patterns": [
            re.compile(r"\b(?:immediately|urgently|right\s*now|final\s*warning|last\s*warning|within\s*\d+\s*(?:min|mins|hour|hours|hrs)|tonight|digital\s*arrest|police\s*case|penalty)\b", re.I),
            re.compile(r"\b(?:ventane|tvaraga|ippude|ee\s*roju\s*ratre|lekapothe|lekapote|gantallo)\b", re.I),
            re.compile(r"(?:వెంటనే|తక్షణమే|త్వరగా|ఇప్పుడే|ఈరోజు\s*రాత్రిలోపు|చివరి\s*హెచ్చరిక|డిజిటల్\s*అరెస్ట్|పోలీసు\s*కేసు|లేకపోతే)", re.I),
        ],
    },
    {
        "id": "impersonation",
        "category": "impersonation",
        "weight": 14,
        "severity": "low",
        "is_actionable": False,
        "label": "Bank / Government / Telecom Mention",
        "description": "Mentions a major bank, government body, police/CBI, or telecom provider.",
        "descriptionTe": "నమ్మకం కలిగించడానికి బ్యాంక్, ప్రభుత్వ సంస్థ, పోలీసు లేదా టెలికాం పేరును వాడుతోంది.",
        "patterns": [
            re.compile(r"\b(?:rbi|sbi|hdfc|icici|axis\s*bank|cbi|police|cyber\s*cell|trai|jio|airtel|uidai|paytm|phonepe|gpay|apspdcl|tsspdcl)\b", re.I),
            re.compile(r"(?:ఆర్‌?బీఐ|ఎస్‌?బీఐ|SBI|హెచ్‌?డీఎఫ్‌?సీ|పోలీసు|సీబీఐ|ఆధార్|విద్యుత్\s*శాఖ|ఫోన్‌?\s*పే|పేటీఎం)", re.I),
        ],
    },
    {
        "id": "click_or_call_action",
        "category": "phishing_url",
        "weight": 16,
        "severity": "medium",
        "is_actionable": True,
        "label": "Prompt to Click Link / Call Unknown Number",
        "description": "Directs you to click a link or call/WhatsApp an unknown contact.",
        "descriptionTe": "లింక్‌పై క్లిక్ చేయమని లేదా తెలియని నంబర్‌కు కాల్/వాట్సాప్ చేయమని చెబుతోంది.",
        "patterns": [
            re.compile(r"\b(?:click\s*(?:here|this\s*link|the\s*link|below)|open\s*(?:this|the)\s*link|call\s*(?:now|this\s*number)|contact\s*on\s*whatsapp)\b", re.I),
            re.compile(r"\b(?:link\s*(?:pai|meeda)?\s*click|call\s*cheyandi|whatsapp\s*cheyandi)\b", re.I),
            re.compile(r"(?:లింక్‌?\s*(?:పై|మీద)?\s*క్లిక్\s*చేయండి|క్లిక్\s*చేయండి|కాల్\s*చేయండి|వాట్సాప్\s*చేయండి|సంప్రదించండి)", re.I),
        ],
    },
]


def _is_negated(text: str, match: re.Match[str]) -> bool:
    if NEGATION_WITHIN_RE.search(match.group(0)):
        return True
    prefix = text[max(0, match.start() - 32) : match.start()]
    return bool(NEGATION_PREFIX_RE.search(prefix))


def _analyze_url(raw_url: str) -> dict | None:
    target = raw_url if re.match(r"^https?://", raw_url, re.I) else f"http://{raw_url}"
    try:
        parsed = urlparse(target)
    except ValueError:
        return None
    host = (parsed.hostname or "").lower().removeprefix("www.")
    if not host:
        return None
    path_lower = f"{parsed.path}{parsed.query}".lower()
    tld = host.split(".")[-1]
    reasons: list[str] = []
    weight = 0

    is_trusted = any(host == d or host.endswith(f".{d}") for d in TRUSTED_DOMAINS)
    if is_trusted and not parsed.path.lower().endswith(".apk"):
        return {
            "url": raw_url,
            "host": host,
            "isTrusted": True,
            "isSuspicious": False,
            "weight": 0,
            "reasons": ["Matches a known official domain list"],
        }

    if re.match(r"^\d{1,3}(?:\.\d{1,3}){3}$", host):
        weight += 38
        reasons.append("Uses a raw IP address instead of a domain name")
    if any(host == s or host.endswith(f".{s}") for s in SHORTENER_DOMAINS):
        weight += 26
        reasons.append("Uses a shortened link that hides the final destination")
    if tld in SUSPICIOUS_TLDS:
        weight += 24
        reasons.append(f"Uses a high-risk top-level domain (.{tld})")
    brand_hits = [kw for kw in BRAND_KEYWORDS if kw in host or f"/{kw}" in path_lower]
    if brand_hits:
        weight += 26
        reasons.append(f"Contains banking/KYC/reward terms ({', '.join(brand_hits[:3])}) on an unofficial domain")
    if host.count("-") >= 2 or host.count(".") >= 3:
        weight += 14
        reasons.append("Unusual domain structure with multiple hyphens or subdomains")
    if raw_url.lower().startswith("http://") and brand_hits:
        weight += 12
        reasons.append("Uses insecure HTTP protocol")
    if re.search(r"\.apk(\?|$)", raw_url, re.I):
        weight += 36
        reasons.append("Links directly to an Android APK installation file")

    return {
        "url": raw_url,
        "host": host,
        "isTrusted": False,
        "isSuspicious": weight > 0,
        "weight": min(48, weight),
        "reasons": reasons,
    }


def run_rule_engine(raw_message: str) -> dict:
    norm: NormalizedMessage = normalize_message(raw_message)
    if not norm.cleaned:
        return {
            "riskScore": 0,
            "classification": "SAFE",
            "indicators": [],
            "suspiciousPhrases": [],
            "urlFindings": [],
            "categories": [],
            "primaryCategory": None,
            "benignSignalsCount": 0,
            "hasActionableRequest": False,
            "hasSuspiciousUrl": False,
            "zeroWidthRemoved": 0,
            "appliedNormalizations": [],
        }

    indicators: list[dict] = []
    phrases: list[str] = []
    seen_phrases: set[str] = set()

    for rule in INDICATOR_RULES:
        matched_snippet = None
        for pattern in rule["patterns"]:
            for src in (norm.deobfuscated, norm.cleaned):
                match = pattern.search(src)
                if not match:
                    continue
                if rule["is_actionable"] and _is_negated(src, match):
                    continue
                matched_snippet = match.group(0).strip()
                break
            if matched_snippet:
                break
        if matched_snippet:
            orig_m = re.search(re.escape(matched_snippet), norm.cleaned, re.I)
            display = orig_m.group(0) if orig_m else matched_snippet
            indicators.append({
                "id": rule["id"],
                "category": rule["category"],
                "categoryLabel": CATEGORY_LABELS.get(rule["category"], {}).get("label", rule["category"]),
                "label": rule["label"],
                "severity": rule["severity"],
                "weight": rule["weight"],
                "match": display,
                "description": rule["description"],
                "descriptionTe": rule["descriptionTe"],
                "isActionableRequest": rule["is_actionable"],
            })
            if display not in seen_phrases:
                seen_phrases.add(display)
                phrases.append(display)

    url_findings = [f for f in (_analyze_url(u) for u in norm.urls) if f is not None]
    suspicious_urls = [u for u in url_findings if u["isSuspicious"]]
    has_trusted_only = bool(url_findings) and not suspicious_urls

    for u in suspicious_urls:
        indicators.append({
            "id": f"phishing_url_{u['host']}",
            "category": "phishing_url",
            "categoryLabel": CATEGORY_LABELS["phishing_url"]["label"],
            "label": "Suspicious URL Detected",
            "severity": "high" if u["weight"] >= 30 else "medium",
            "weight": u["weight"],
            "match": u["url"],
            "description": ". ".join(u["reasons"]) + ".",
            "descriptionTe": "ఈ సందేశంలో అనుమానాస్పదమైన లేదా అనధికారిక వెబ్ లింక్ ఉంది.",
            "isActionableRequest": False,
        })
        if u["url"] not in seen_phrases:
            seen_phrases.add(u["url"])
            phrases.append(u["url"])

    if norm.has_apk_mention and not any(re.search(r"\.apk", u["url"], re.I) for u in suspicious_urls):
        apk_name = re.search(r"\b[\w-]+\.apk\b", norm.cleaned, re.I)
        match_str = apk_name.group(0) if apk_name else ".apk file"
        indicators.append({
            "id": "apk_file_mention",
            "category": "identity_theft",
            "categoryLabel": CATEGORY_LABELS["identity_theft"]["label"],
            "label": "Suspicious APK File Mention",
            "severity": "high",
            "weight": 34,
            "match": match_str,
            "description": "Mentions an Android APK file. Sideloaded APKs can steal SMS and OTPs.",
            "descriptionTe": "అనధికారిక Android APK ఫైల్ గురించి ప్రస్తావిస్తోంది.",
            "isActionableRequest": True,
        })
        if match_str not in seen_phrases:
            seen_phrases.add(match_str)
            phrases.append(match_str)

    if norm.zero_width_removed >= 2:
        indicators.append({
            "id": "zero_width_obfuscation",
            "category": "phishing_url",
            "categoryLabel": CATEGORY_LABELS["phishing_url"]["label"],
            "label": "Hidden Character Obfuscation",
            "severity": "medium",
            "weight": 18,
            "match": f"{norm.zero_width_removed} hidden characters",
            "description": "Contains invisible Unicode characters used to evade spam filters.",
            "descriptionTe": "స్పామ్ ఫిల్టర్లను తప్పించుకోవడానికి దాచిన అదృశ్య అక్షరాలు ఉన్నాయి.",
            "isActionableRequest": False,
        })

    benign_count = sum(1 for p in BENIGN_CONTEXT_PATTERNS if p.search(norm.cleaned))
    safe_conv_count = sum(1 for p in SAFE_CONVERSATION_PATTERNS if p.search(norm.cleaned))
    has_actionable = any(i["isActionableRequest"] for i in indicators)
    has_suspicious_url = bool(suspicious_urls)

    # Contextual weighted scoring with diminishing returns
    score = 0.0
    cat_counts: dict[str, int] = {}
    for ind in sorted(indicators, key=lambda x: x["weight"], reverse=True):
        seen = cat_counts.get(ind["category"], 0)
        mult = 1.0 if seen == 0 else (0.45 if seen == 1 else 0.20)
        score += ind["weight"] * mult
        cat_counts[ind["category"]] = seen + 1

    cats = {i["category"] for i in indicators}
    if "urgency_threat" in cats and (cats & {"phishing_url", "kyc_scam", "fake_bank_alert"}):
        score += 12
    if "fake_bank_alert" in cats and (("otp_theft" in cats) or ("kyc_scam" in cats) or has_suspicious_url):
        score += 14
    if "lottery_prize" in cats and (("upi_fraud" in cats) or has_suspicious_url or ("urgency_threat" in cats)):
        score += 14
    if "impersonation" in cats and (has_actionable or has_suspicious_url or ("fake_bank_alert" in cats)):
        score += 8
    if "fake_job" in cats and (("upi_fraud" in cats) or has_suspicious_url):
        score += 12
    if "identity_theft" in cats and "impersonation" in cats:
        score += 10

    if len(indicators) == 1 and not has_actionable and not has_suspicious_url and indicators[0]["severity"] == "low":
        score = min(score, 12)
    if benign_count > 0 and not has_suspicious_url and not has_actionable:
        score -= 22
    elif benign_count > 0 and not has_suspicious_url and not (cats & {"otp_theft", "upi_fraud"}):
        score -= 10
    if safe_conv_count > 0 and not has_suspicious_url and not has_actionable:
        score -= 16
    if has_trusted_only and not has_actionable and "lottery_prize" not in cats:
        score -= 10

    risk_score = max(0, min(100, round(score)))
    if risk_score >= 60:
        classification = "SCAM"
    elif risk_score >= 30:
        classification = "SUSPICIOUS"
    else:
        classification = "SAFE"

    cat_weights: dict[str, int] = {}
    for ind in indicators:
        cat_weights[ind["category"]] = cat_weights.get(ind["category"], 0) + ind["weight"]
    ranked_cats = [k for k, _ in sorted(cat_weights.items(), key=lambda kv: kv[1], reverse=True)]
    primary_cat = next(
        (c for c in ranked_cats if c not in {"urgency_threat", "impersonation"}),
        ranked_cats[0] if ranked_cats else None,
    )

    return {
        "riskScore": risk_score,
        "classification": classification,
        "indicators": indicators,
        "suspiciousPhrases": phrases,
        "urlFindings": url_findings,
        "categories": ranked_cats,
        "primaryCategory": primary_cat,
        "benignSignalsCount": benign_count,
        "hasActionableRequest": has_actionable,
        "hasSuspiciousUrl": has_suspicious_url,
        "zeroWidthRemoved": norm.zero_width_removed,
        "appliedNormalizations": norm.applied_normalizations,
    }
