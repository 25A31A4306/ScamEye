export const APP_META = {
  name: 'ScamEYE',
  shortName: 'ScamEYE',
  tagline: 'Understand the Message. Detect the Scam. Stay Protected.',
  taglineTelugu: 'సందేశాన్ని అర్థం చేసుకోండి. మోసాన్ని గుర్తించండి. సురక్షితంగా ఉండండి.',
  event: "JNTUK ZEITGEIST'26",
  problemStatement: 'CS10',
  version: '1.0.0',
  engineLabel: 'Explainable Hybrid Rule-Based Baseline',
  engineLabelTe: 'వివరణాత్మక నియమ-ఆధారిత ప్రాథమిక వ్యవస్థ',
  engineVersion: 'v1.0-baseline',
  helplineNumber: '1930',
  portalUrl: 'https://cybercrime.gov.in',
};

export const RISK_THRESHOLDS = {
  SAFE_MAX: 29,
  SUSPICIOUS_MAX: 59,
  SCAM_MIN: 60,
};

export const HISTORY_STORAGE_KEY = 'scameye_history_v1';
export const UI_LANG_STORAGE_KEY = 'scameye_ui_language_v1';

export const SUPPORTED_LANGUAGES = [
  {
    code: 'Telugu',
    nameEn: 'Telugu Script',
    nameTe: 'తెలుగు లిపి',
    native: 'తెలుగు',
    descEn: 'Unicode Telugu messages with zero-width & punctuation normalization.',
    descTe: 'తెలుగు యూనికోడ్ సందేశాలు — దాచిన అక్షరాల శుద్ధితో సహా.',
    sampleHint: 'మీ బ్యాంక్ ఖాతా బ్లాక్ చేయబడుతుంది...',
  },
  {
    code: 'Roman Telugu',
    nameEn: 'Roman Telugu',
    nameTe: 'రోమన్ తెలుగు',
    native: 'English letters',
    descEn: 'Telugu words typed in English letters (SMS & WhatsApp style).',
    descTe: 'ఇంగ్లీష్ అక్షరాలలో రాసిన తెలుగు సందేశాలు (SMS & WhatsApp).',
    sampleHint: 'Mee OTP ventane pampandi...',
  },
  {
    code: 'Telugu-English',
    nameEn: 'Code-Mixed',
    nameTe: 'తెలుగు + English',
    native: 'Mixed',
    descEn: 'Mixed Telugu Unicode or Roman Telugu combined with English terms.',
    descTe: 'తెలుగు మరియు ఇంగ్లీష్ పదాల కలయికతో ఉన్న సందేశాలు.',
    sampleHint: 'Meeru Rs.50,000 cashback win ayyaru...',
  },
  {
    code: 'English',
    nameEn: 'English',
    nameTe: 'ఇంగ్లీష్',
    native: 'English',
    descEn: 'English phishing, OTP, KYC, UPI, banking, job, and lottery alerts.',
    descTe: 'ఇంగ్లీష్ ఫిషింగ్, OTP, KYC, UPI, బ్యాంక్, ఉద్యోగ & లాటరీ సందేశాలు.',
    sampleHint: 'Your KYC has expired. Update immediately...',
  },
];

export const CATEGORY_LABELS = {
  otp_theft: { label: 'OTP Scam', telugu: 'OTP మోసం', color: '#B42318' },
  upi_fraud: { label: 'UPI / Payment Fraud', telugu: 'UPI / చెల్లింపు మోసం', color: '#C25B1A' },
  fake_bank_alert: { label: 'Fake Bank Alert', telugu: 'నకిలీ బ్యాంక్ హెచ్చరిక', color: '#B4690E' },
  kyc_scam: { label: 'KYC Update Fraud', telugu: 'KYC అప్‌డేట్ మోసం', color: '#9A7400' },
  lottery_prize: { label: 'Lottery & Prize Fraud', telugu: 'లాటరీ & బహుమతి మోసం', color: '#6E457A' },
  phishing_url: { label: 'Phishing URL', telugu: 'ఫిషింగ్ లింక్', color: '#9C2B4D' },
  fake_job: { label: 'Fake Job / Task Offer', telugu: 'నకిలీ ఉద్యోగ ఆఫర్', color: '#2F5D7C' },
  identity_theft: { label: 'Identity / Remote Access', telugu: 'గుర్తింపు చోరీ / రిమోట్ యాక్సెస్', color: '#8F1D19' },
  urgency_threat: { label: 'Urgency & Threat Tactics', telugu: 'తక్షణ భయపెట్టే పద్ధతులు', color: '#A64B16' },
  impersonation: { label: 'Authority Impersonation', telugu: 'అధికారి నటన', color: '#4E4466' },
  safe_advisory: { label: 'Security Advisory', telugu: 'భద్రతా సూచన', color: '#157347' },
};

export const NAV_ITEMS = [
  { id: 'dashboard', labelEn: 'Dashboard', labelTe: 'డాష్‌బోర్డ్', icon: 'LayoutDashboard' },
  { id: 'analyzer', labelEn: 'Check Message', labelTe: 'సందేశం తనిఖీ', icon: 'ScanSearch' },
  { id: 'results', labelEn: 'Results', labelTe: 'ఫలితాలు', icon: 'ShieldAlert' },
  { id: 'intelligence', labelEn: 'Scam Types', labelTe: 'మోసాల రకాలు', icon: 'Database' },
  { id: 'history', labelEn: 'History', labelTe: 'చరిత్ర', icon: 'History' },
  { id: 'awareness', labelEn: 'HELP & Safety', labelTe: 'సహాయం & భద్రత', icon: 'LifeBuoy' },
  { id: 'about', labelEn: 'About ScamEYE', labelTe: 'ScamEYE వివరాలు', icon: 'Info' },
];
