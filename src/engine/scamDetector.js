import { APP_META, CATEGORY_LABELS, RISK_THRESHOLDS } from '../utils/constants.js';
import {
  BENIGN_CONTEXT_PATTERNS,
  BRAND_KEYWORDS_IN_DOMAIN,
  INDICATOR_RULES,
  ROMAN_TELUGU_MARKERS,
  SAFE_CONVERSATION_PATTERNS,
  SHORTENER_DOMAINS,
  SUSPICIOUS_TLDS,
  TRUSTED_DOMAINS,
} from './patterns.js';

const ZERO_WIDTH_REGEX = /[\u200B-\u200D\u2060\uFEFF]/g;
const TELUGU_CHAR_REGEX = /[\u0C00-\u0C7F]/g;
const LATIN_CHAR_REGEX = /[A-Za-z]/g;
const DIGIT_CHAR_REGEX = /\d/g;
const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>()"']+|(?<![@\w])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|in|net|org|co|io|xyz|top|click|tk|ml|ga|cf|gq|vip|buzz|shop|online|icu|work|live|site|club|loan|win|bid|info|monster|cam|rest|ly|gl|gd|cc|gy|me|app|apk)(?:\/[^\s<>()"']*)?/gi;
const APK_REGEX = /\b[\w-]+\.apk\b/i;

/**
 * 1. Normalize input message safely (Unicode NFC, remove zero-width obfuscation,
 *    collapse spacing, and build a lightly de-obfuscated copy for pattern matching).
 */
export function normalizeMessage(rawInput) {
  const original = typeof rawInput === 'string' ? rawInput : String(rawInput ?? '');
  const trimmed = original.trim();

  if (!trimmed) {
    return {
      original,
      cleaned: '',
      lowercase: '',
      deobfuscated: '',
      urls: [],
      zeroWidthRemoved: 0,
      hasApkMention: false,
    };
  }

  const zeroWidthMatches = trimmed.match(ZERO_WIDTH_REGEX);
  const zeroWidthRemoved = zeroWidthMatches ? zeroWidthMatches.length : 0;

  // NFC normalization preserves Telugu conjuncts cleanly
  const cleaned = trimmed
    .normalize('NFC')
    .replace(ZERO_WIDTH_REGEX, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');

  // Extract raw URLs before altering dots/punctuation
  const urlMatches = cleaned.match(URL_REGEX) || [];
  const urls = [...new Set(urlMatches.map((u) => u.replace(/[.,;:!?)]+$/, '')))];

  const lowercase = cleaned.toLowerCase();

  // Light de-obfuscation for common Latin-script scam evasions (e.g., 0tp, k.y.c, up1, b@nk)
  const deobfuscated = lowercase
    .replace(/\b0tp\b/g, 'otp')
    .replace(/\bk\.y\.c\b/g, 'kyc')
    .replace(/\bo\.t\.p\b/g, 'otp')
    .replace(/\bu\.p\.i\b/g, 'upi')
    .replace(/\bup1\b/g, 'upi')
    .replace(/\bp1n\b/g, 'pin')
    .replace(/\bb@nk\b/g, 'bank')
    .replace(/\bl0ttery\b/g, 'lottery')
    .replace(/\bp@ssword\b/g, 'password')
    .replace(/\bc\/v\/v\b/g, 'cvv');

  return {
    original: trimmed,
    cleaned,
    lowercase,
    deobfuscated,
    urls,
    zeroWidthRemoved,
    hasApkMention: APK_REGEX.test(cleaned),
  };
}

/**
 * 2. Detect language/script profile:
 *    Telugu | Roman Telugu | Telugu-English | English | Unknown
 */
export function detectLanguage(rawOrNormalized) {
  const text =
    typeof rawOrNormalized === 'string'
      ? normalizeMessage(rawOrNormalized).cleaned
      : rawOrNormalized?.cleaned || '';

  if (!text) {
    return {
      code: 'Unknown',
      label: 'Unknown',
      teluguLabel: 'గుర్తించబడలేదు',
      confidence: 0,
      teluguRatio: 0,
      latinRatio: 0,
      romanTeluguHits: [],
    };
  }

  // Strip URLs so domains don't skew Telugu vs English ratios
  const textWithoutUrls = text.replace(URL_REGEX, ' ');
  const teluguChars = (textWithoutUrls.match(TELUGU_CHAR_REGEX) || []).length;
  const latinChars = (textWithoutUrls.match(LATIN_CHAR_REGEX) || []).length;
  const digitChars = (textWithoutUrls.match(DIGIT_CHAR_REGEX) || []).length;
  const letterTotal = teluguChars + latinChars;

  const teluguRatio = letterTotal > 0 ? teluguChars / letterTotal : 0;
  const latinRatio = letterTotal > 0 ? latinChars / letterTotal : 0;
  const lower = textWithoutUrls.toLowerCase();

  // Count distinct Roman Telugu vocabulary hits (word-boundary matched)
  const words = lower.split(/[^a-z']+/).filter(Boolean);
  const wordSet = new Set(words);
  const romanTeluguHits = [];

  for (const marker of ROMAN_TELUGU_MARKERS) {
    if (marker.includes(' ')) {
      if (lower.includes(marker)) romanTeluguHits.push(marker);
    } else if (wordSet.has(marker)) {
      romanTeluguHits.push(marker);
    }
  }

  // Also count short common English tokens for code-mixing detection
  const englishCoreWords = new Set([
    'your', 'you', 'the', 'is', 'are', 'will', 'be', 'has', 'have', 'been',
    'this', 'that', 'with', 'from', 'for', 'and', 'not', 'please', 'click',
    'here', 'now', 'immediately', 'urgent', 'account', 'blocked', 'suspended',
    'update', 'verify', 'share', 'send', 'today', 'expired', 'congratulations',
    'won', 'claim', 'reward', 'cashback', 'hello', 'dear', 'customer', 'bank',
    'free', 'offer', 'job', 'apply', 'install', 'download', 'meeting', 'tomorrow',
    'thanks', 'thank', 'call', 'number', 'password', 'details', 'team',
  ]);
  const englishHits = words.filter((w) => englishCoreWords.has(w)).length;

  let code = 'English';
  let label = 'English';
  let teluguLabel = 'ఇంగ్లీష్';
  let confidence = 0.72;

  if (letterTotal === 0) {
    code = 'Unknown';
    label = 'Unknown / Numeric';
    teluguLabel = 'తెలియదు / సంఖ్యలు';
    confidence = 0.3;
  } else if (teluguRatio >= 0.72 && englishHits < 3) {
    code = 'Telugu';
    label = 'Telugu Script';
    teluguLabel = 'తెలుగు లిపి';
    confidence = Math.min(0.98, 0.8 + teluguRatio * 0.18);
  } else if (teluguChars >= 2 && latinChars >= 3) {
    // Mix of Telugu Unicode and English/Latin words (e.g., "మీ bank account block..." or "Work from home చేసి daily...")
    code = 'Telugu-English';
    label = 'Telugu-English (Code-Mixed)';
    teluguLabel = 'తెలుగు-ఇంగ్లీష్ మిశ్రమం';
    confidence = 0.9;
  } else if (teluguRatio >= 0.12) {
    code = 'Telugu';
    label = 'Telugu Script';
    teluguLabel = 'తెలుగు లిపి';
    confidence = 0.84;
  } else if (romanTeluguHits.length >= 2) {
    // Roman Telugu vs code-mixed Roman Telugu + English
    const ratioRoman = romanTeluguHits.length / Math.max(words.length, 1);
    if (englishHits >= 3 && ratioRoman < 0.38) {
      code = 'Telugu-English';
      label = 'Telugu-English (Code-Mixed)';
      teluguLabel = 'తెలుగు-ఇంగ్లీష్ మిశ్రమం';
      confidence = 0.82;
    } else {
      code = 'Roman Telugu';
      label = 'Roman Telugu';
      teluguLabel = 'రోమన్ తెలుగు';
      confidence = Math.min(0.94, 0.68 + romanTeluguHits.length * 0.06);
    }
  } else if (romanTeluguHits.length === 1 && words.length <= 12) {
    code = 'Roman Telugu';
    label = 'Roman Telugu';
    teluguLabel = 'రోమన్ తెలుగు';
    confidence = 0.62;
  } else {
    code = 'English';
    label = 'English';
    teluguLabel = 'ఇంగ్లీష్';
    confidence = Math.min(0.95, 0.72 + Math.min(englishHits, 6) * 0.04);
  }

  return {
    code,
    label,
    teluguLabel,
    confidence: Number(confidence.toFixed(2)),
    teluguRatio: Number(teluguRatio.toFixed(2)),
    latinRatio: Number(latinRatio.toFixed(2)),
    digitRatio: Number((digitChars / Math.max(textWithoutUrls.length, 1)).toFixed(2)),
    romanTeluguHits: romanTeluguHits.slice(0, 8),
  };
}

function analyzeSingleUrl(rawUrl) {
  let normalizedUrl = rawUrl;
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `http://${normalizedUrl}`;
  }

  let parsed;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const pathLower = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const isHttps = /^https:\/\//i.test(rawUrl);
  const tld = host.split('.').pop() || '';
  const reasons = [];
  let weight = 0;

  // Trusted domain check (exact domain or true subdomain)
  const isTrusted = TRUSTED_DOMAINS.some(
    (trusted) => host === trusted || host.endsWith(`.${trusted}`)
  );

  // Check if a trusted brand is embedded as a lookalike (e.g., sbi-kyc-update.xyz)
  const containsBrandKeyword = BRAND_KEYWORDS_IN_DOMAIN.filter((kw) =>
    host.includes(kw) || pathLower.includes(`/${kw}`)
  );

  if (isTrusted && !/\.apk$/i.test(parsed.pathname)) {
    return {
      url: rawUrl,
      host,
      isTrusted: true,
      isSuspicious: false,
      weight: 0,
      reasons: ['Matches a known official domain list'],
    };
  }

  // Raw IP address URL
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    weight += 38;
    reasons.push('Uses a raw IP address instead of a domain name');
  }

  // URL shortener
  if (SHORTENER_DOMAINS.some((s) => host === s || host.endsWith(`.${s}`))) {
    weight += 26;
    reasons.push('Uses a shortened link that hides the final destination');
  }

  // High-risk TLD
  if (SUSPICIOUS_TLDS.includes(tld)) {
    weight += 24;
    reasons.push(`Uses a high-risk top-level domain (.${tld})`);
  }

  // Brand/banking/KYC keyword inside untrusted domain
  if (containsBrandKeyword.length > 0 && !isTrusted) {
    weight += 26;
    reasons.push(
      `Contains banking/KYC/reward terms (${containsBrandKeyword.slice(0, 3).join(', ')}) on an unofficial domain`
    );
  }

  // Many hyphens or subdomains (common phishing pattern)
  const hyphenCount = (host.match(/-/g) || []).length;
  const subdomainParts = host.split('.').length - 2;
  if (hyphenCount >= 2 || subdomainParts >= 2) {
    weight += 14;
    reasons.push('Unusual domain structure with multiple hyphens or subdomains');
  }

  // Non-HTTPS explicit link with sensitive path
  if (!isHttps && /^http:\/\//i.test(rawUrl) && containsBrandKeyword.length > 0) {
    weight += 12;
    reasons.push('Uses insecure HTTP protocol');
  }

  // Direct APK download
  if (/\.apk(\?|$)/i.test(rawUrl)) {
    weight += 36;
    reasons.push('Links directly to an Android APK installation file');
  }

  return {
    url: rawUrl,
    host,
    isTrusted: false,
    isSuspicious: weight > 0,
    weight: Math.min(48, weight),
    reasons,
  };
}

const NEGATION_PREFIX_REGEX = /(?:^|[\s.,;:!?(])(?:never|do\s+not|don't|dont|please\s+do\s+not|not\s+to|avoid|stop|don’t|no\s+one\s+will\s+ask\s+to|evariki|evvariki|ఎవరికీ)\s*$/i;
const NEGATION_WITHIN_MATCH_REGEX = /\b(?:never|do\s+not|don't|dont|cheyakandi|cheppakandi|ivvakandi|pampakandi|pampavaddu|kottavaddu)\b|(?:చెప్పకండి|పంపకండి|ఇవ్వకండి|చేయకండి|పంచుకోవద్దు|క్లిక్\s*చేయకండి)/i;

function isNegatedActionMatch(fullText, matchObj) {
  if (!matchObj || typeof matchObj.index !== 'number') return false;
  const snippet = matchObj[0] || '';
  if (NEGATION_WITHIN_MATCH_REGEX.test(snippet)) return true;

  // Check immediately preceding context (up to 32 chars before the match)
  const start = Math.max(0, matchObj.index - 32);
  const prefix = fullText.slice(start, matchObj.index);
  return NEGATION_PREFIX_REGEX.test(prefix);
}

/**
 * 3. Extract rule-based & URL-based scam indicators plus benign context signals.
 */
export function extractScamIndicators(normalized) {
  const norm =
    typeof normalized === 'string' ? normalizeMessage(normalized) : normalized;

  if (!norm.cleaned) {
    return {
      indicators: [],
      suspiciousPhrases: [],
      urlFindings: [],
      benignSignals: [],
      safeConversationSignals: [],
      hasActionableRequest: false,
      hasSuspiciousUrl: false,
      hasTrustedUrlOnly: false,
    };
  }

  const indicators = [];
  const suspiciousPhrasesSet = new Set();
  const matchedCategories = new Set();

  // Rule matching
  for (const rule of INDICATOR_RULES) {
    let matchedSnippet = null;
    for (const pattern of rule.patterns) {
      let match = norm.deobfuscated.match(pattern);
      let sourceText = norm.deobfuscated;
      if (!match) {
        match = norm.cleaned.match(pattern);
        sourceText = norm.cleaned;
      }
      if (match && match[0]) {
        // Skip advisory/negated phrasing (e.g., "Never share this OTP", "link click cheyakandi")
        if (rule.isActionableRequest && isNegatedActionMatch(sourceText, match)) {
          continue;
        }
        matchedSnippet = match[0].trim();
        break;
      }
    }

    if (matchedSnippet) {
      // Map the match back to the original casing where possible
      const origMatch = norm.cleaned.match(
        new RegExp(matchedSnippet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      );
      const displaySnippet = origMatch ? origMatch[0] : matchedSnippet;

      indicators.push({
        id: rule.id,
        category: rule.category,
        categoryLabel: CATEGORY_LABELS[rule.category]?.label || rule.category,
        label: rule.label,
        severity: rule.severity,
        weight: rule.weight,
        match: displaySnippet,
        description: rule.description,
        descriptionTe: rule.descriptionTe,
        isActionableRequest: Boolean(rule.isActionableRequest),
      });

      suspiciousPhrasesSet.add(displaySnippet);
      matchedCategories.add(rule.category);
    }
  }

  // URL analysis
  const urlFindings = norm.urls
    .map((u) => analyzeSingleUrl(u))
    .filter(Boolean);

  const suspiciousUrls = urlFindings.filter((u) => u.isSuspicious);
  const hasTrustedUrlOnly =
    urlFindings.length > 0 && suspiciousUrls.length === 0;

  for (const urlInfo of suspiciousUrls) {
    indicators.push({
      id: `phishing_url_${urlInfo.host}`,
      category: 'phishing_url',
      categoryLabel: CATEGORY_LABELS.phishing_url.label,
      label: 'Suspicious URL Detected',
      severity: urlInfo.weight >= 30 ? 'high' : 'medium',
      weight: urlInfo.weight,
      match: urlInfo.url,
      description: urlInfo.reasons.join('. ') + '.',
      descriptionTe:
        'ఈ సందేశంలో అనుమానాస్పదమైన లేదా అనధికారిక వెబ్ లింక్ ఉంది. దయచేసి దీన్ని క్లిక్ చేయకండి.',
      isActionableRequest: false,
    });
    suspiciousPhrasesSet.add(urlInfo.url);
    matchedCategories.add('phishing_url');
  }

  // Direct APK filename mention without URL
  if (norm.hasApkMention && !suspiciousUrls.some((u) => /\.apk/i.test(u.url))) {
    const apkMatch = norm.cleaned.match(APK_REGEX)?.[0] || '.apk file';
    indicators.push({
      id: 'apk_file_mention',
      category: 'identity_theft',
      categoryLabel: CATEGORY_LABELS.identity_theft.label,
      label: 'Suspicious APK File Mention',
      severity: 'high',
      weight: 34,
      match: apkMatch,
      description:
        'Mentions an Android APK file. Sideloaded APKs outside official stores are frequently used for SMS/OTP theft.',
      descriptionTe:
        'అనధికారిక Android APK ఫైల్ గురించి ప్రస్తావిస్తోంది. ఇది మీ OTP మరియు బ్యాంక్ వివరాలను దొంగిలించే ప్రమాదం ఉంది.',
      isActionableRequest: true,
    });
    suspiciousPhrasesSet.add(apkMatch);
  }

  // Zero-width character obfuscation (common anti-filter trick)
  if (norm.zeroWidthRemoved >= 2) {
    indicators.push({
      id: 'zero_width_obfuscation',
      category: 'phishing_url',
      categoryLabel: CATEGORY_LABELS.phishing_url.label,
      label: 'Hidden Character Obfuscation',
      severity: 'medium',
      weight: 18,
      match: `${norm.zeroWidthRemoved} hidden characters`,
      description:
        'Contains invisible zero-width Unicode characters commonly inserted to evade spam filters.',
      descriptionTe:
        'స్పామ్ ఫిల్టర్లను తప్పించుకోవడానికి దాచిన అదృశ్య యూనికోడ్ అక్షరాలు ఈ సందేశంలో ఉన్నాయి.',
      isActionableRequest: false,
    });
  }

  // Benign / security advisory signals
  const benignSignals = [];
  for (const pattern of BENIGN_CONTEXT_PATTERNS) {
    const match = norm.cleaned.match(pattern);
    if (match && match[0]) {
      benignSignals.push(match[0].trim());
    }
  }

  const safeConversationSignals = [];
  for (const pattern of SAFE_CONVERSATION_PATTERNS) {
    const match = norm.cleaned.match(pattern);
    if (match && match[0]) {
      safeConversationSignals.push(match[0].trim());
    }
  }

  return {
    indicators,
    suspiciousPhrases: [...suspiciousPhrasesSet],
    urlFindings,
    benignSignals: [...new Set(benignSignals)],
    safeConversationSignals: [...new Set(safeConversationSignals)],
    hasActionableRequest: indicators.some((i) => i.isActionableRequest),
    hasSuspiciousUrl: suspiciousUrls.length > 0,
    hasTrustedUrlOnly,
  };
}

/**
 * 4. Calculate contextual weighted risk score (0–100).
 *    Combines indicator weights, category synergy bonuses, and careful benign dampening.
 */
export function calculateRiskScore(indicators = [], context = {}) {
  if (!indicators.length) {
    return 0;
  }

  const {
    benignSignals = [],
    safeConversationSignals = [],
    hasActionableRequest = false,
    hasSuspiciousUrl = false,
    hasTrustedUrlOnly = false,
  } = context;

  // Deduplicate repeated category contributions with diminishing returns
  const sorted = [...indicators].sort((a, b) => b.weight - a.weight);
  const categoryCounts = new Map();
  let score = 0;

  for (const ind of sorted) {
    const seen = categoryCounts.get(ind.category) || 0;
    const multiplier = seen === 0 ? 1.0 : seen === 1 ? 0.45 : 0.2;
    score += ind.weight * multiplier;
    categoryCounts.set(ind.category, seen + 1);
  }

  const cats = new Set(indicators.map((i) => i.category));

  // Contextual synergy bonuses (fraud patterns are much stronger in combination)
  if (cats.has('urgency_threat') && (cats.has('phishing_url') || cats.has('kyc_scam') || cats.has('fake_bank_alert'))) {
    score += 12;
  }
  if (cats.has('fake_bank_alert') && (cats.has('otp_theft') || cats.has('kyc_scam') || hasSuspiciousUrl)) {
    score += 14;
  }
  if (cats.has('lottery_prize') && (cats.has('upi_fraud') || hasSuspiciousUrl || cats.has('urgency_threat'))) {
    score += 14;
  }
  if (cats.has('impersonation') && (hasActionableRequest || hasSuspiciousUrl || cats.has('fake_bank_alert'))) {
    score += 8;
  }
  if (cats.has('fake_job') && (cats.has('upi_fraud') || hasSuspiciousUrl)) {
    score += 12;
  }
  if (cats.has('identity_theft') && cats.has('impersonation')) {
    score += 10;
  }

  // Solo low-weight mention dampening (prevents over-flagging harmless mentions like "SBI" alone)
  if (indicators.length === 1 && !hasActionableRequest && !hasSuspiciousUrl && indicators[0].severity === 'low') {
    score = Math.min(score, 12);
  }

  // Benign / educational / security-warning dampening ONLY when no suspicious URL or active theft request
  if (benignSignals.length > 0 && !hasSuspiciousUrl && !hasActionableRequest) {
    score -= 22;
  } else if (benignSignals.length > 0 && !hasSuspiciousUrl && !cats.has('otp_theft') && !cats.has('upi_fraud')) {
    score -= 10;
  }

  if (safeConversationSignals.length > 0 && !hasSuspiciousUrl && !hasActionableRequest) {
    score -= 16;
  }

  // Trusted official link without any credential/OTP request
  if (hasTrustedUrlOnly && !hasActionableRequest && !cats.has('lottery_prize')) {
    score -= 10;
  }

  // Clamp cleanly to [0, 100]
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * 5. Classify score using initial prototype thresholds.
 */
export function classifyMessage(riskScore) {
  if (riskScore >= RISK_THRESHOLDS.SCAM_MIN) {
    return 'SCAM';
  }
  if (riskScore >= RISK_THRESHOLDS.SUSPICIOUS_MAX - 29) {
    return 'SUSPICIOUS';
  }
  return 'SAFE';
}

function getRiskLevel(classification) {
  if (classification === 'SCAM') return 'HIGH RISK';
  if (classification === 'SUSPICIOUS') return 'MEDIUM RISK';
  return 'LOW RISK';
}

/**
 * 6. Generate clear, explainable bilingual reasoning and safety actions.
 */
export function generateExplanation({
  riskScore,
  classification,
  language,
  indicators,
  categories,
  benignSignals = [],
}) {
  const categoryNames = categories
    .filter((c) => c !== 'urgency_threat' && c !== 'impersonation')
    .map((c) => CATEGORY_LABELS[c]?.label || c);

  const primaryLabel =
    categoryNames[0] || (categories.length ? CATEGORY_LABELS[categories[0]]?.label : null);

  let explanation = '';
  let explanationTelugu = '';
  let recommendation = '';
  let recommendations = [];
  let recommendationsTelugu = [];

  if (classification === 'SCAM') {
    explanation = `High risk indicators (${riskScore}/100) detected in this ${language.label} message. It combines patterns strongly associated with ${
      categoryNames.length ? categoryNames.join(', ') : 'fraudulent communication'
    }, such as ${indicators
      .slice(0, 3)
      .map((i) => i.label.toLowerCase())
      .join(', ')}.`;
    explanationTelugu = `ఈ ${language.teluguLabel} సందేశంలో అధిక ప్రమాద సంకేతాలు (${riskScore}/100) గుర్తించబడ్డాయి. ఇది ${
      primaryLabel ? CATEGORY_LABELS[categories.find((c) => CATEGORY_LABELS[c]?.label === primaryLabel)]?.telugu || 'మోసపూరిత సందేశం' : 'మోసపూరిత సందేశం'
    } లక్షణాలను చూపుతోంది.`;
    recommendation =
      'Do NOT click any links, share OTPs/UPI PINs, install apps, or send money. Block the sender and report to cybercrime helpline 1930 or cybercrime.gov.in.';
    recommendations = [
      'Do not click any link, download any APK, or call numbers mentioned in the message.',
      'Never share your OTP, UPI PIN, CVV, Aadhaar, PAN, or netbanking password.',
      'Verify independently using your bank’s official app or the number on the back of your card.',
      'Block the sender and report the incident at cybercrime.gov.in or dial 1930.',
    ];
    recommendationsTelugu = [
      'ఈ సందేశంలోని లింక్‌లను క్లిక్ చేయకండి, APK ఫైళ్లను ఇన్‌స్టాల్ చేయకండి.',
      'మీ OTP, UPI PIN, CVV, ఆధార్ లేదా PAN వివరాలను ఎవరికీ చెప్పకండి.',
      'మీ బ్యాంక్ అధికారిక యాప్ ద్వారా లేదా కార్డ్ వెనుక ఉన్న నంబర్‌కు కాల్ చేసి స్వయంగా నిర్ధారించుకోండి.',
      'సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930కు కాల్ చేయండి లేదా cybercrime.gov.inలో ఫిర్యాదు చేయండి.',
    ];
  } else if (classification === 'SUSPICIOUS') {
    explanation = `Moderate risk signals (${riskScore}/100) detected in this ${language.label} message. It contains elements often used in social engineering (${indicators
      .slice(0, 3)
      .map((i) => i.label.toLowerCase())
      .join(', ')}), though stronger theft confirmation signals were not all present.`;
    explanationTelugu = `ఈ ${language.teluguLabel} సందేశంలో మధ్యస్థ ప్రమాద సంకేతాలు (${riskScore}/100) ఉన్నాయి. పూర్తి మోసం అని నిర్ధారించలేకపోయినా, అనుమానాస్పద పదాలు లేదా ఒత్తిడి కనిపిస్తున్నాయి.`;
    recommendation =
      'Treat this message with caution. Do not act on urgency—verify directly with the official organization through a trusted channel before replying or clicking.';
    recommendations = [
      'Pause and verify who sent the message using an official website or app (not links inside the message).',
      'Do not share personal details, OTPs, or make any advance payments until verified.',
      'Check for spelling errors, unofficial sender IDs, or shortened links.',
      'If it claims to be from a known contact asking for money, confirm via a voice call.',
    ];
    recommendationsTelugu = [
      'తక్షణమే స్పందించకుండా అధికారిక యాప్ లేదా వెబ్‌సైట్ ద్వారా స్వయంగా నిర్ధారించుకోండి.',
      'ధృవీకరించే వరకు OTP, వ్యక్తిగత వివరాలు లేదా డబ్బు పంపకండి.',
      'అక్షర దోషాలు, చిన్న లింక్‌లు లేదా అనుమానాస్పద నంబర్లను జాగ్రత్తగా పరిశీలించండి.',
      'తెలిసిన వారి పేరుతో డబ్బు అడిగితే నేరుగా ఫోన్ చేసి అడగండి.',
    ];
  } else {
    const benignNote =
      benignSignals.length > 0
        ? ' It also includes standard security-awareness or warning language advising users not to share credentials.'
        : '';
    explanation = `No strong scam indicators were detected (${riskScore}/100) by this rule-based baseline in this ${language.label} message.${benignNote} However, automated checks cannot guarantee a message is completely safe.`;
    explanationTelugu = `ఈ ${language.teluguLabel} సందేశంలో బలమైన మోస సంకేతాలు గుర్తించబడలేదు (${riskScore}/100). అయితే ఏ ఆటోమేటెడ్ సిస్టమ్ అయినా 100% సురక్షితమని హామీ ఇవ్వలేదు — ఎల్లప్పుడూ అప్రమత్తంగా ఉండండి.`;
    recommendation =
      'Low risk detected, not guaranteed safe. Always remain cautious before clicking unfamiliar links, sharing sensitive details, or transferring money.';
    recommendations = [
      'Continue following basic cyber hygiene: never share OTPs, PINs, or passwords with anyone.',
      'Double-check the sender identity if the message asks for money or account actions.',
      'When in doubt, confirm through an official channel before acting.',
    ];
    recommendationsTelugu = [
      'తక్కువ ప్రమాదం కనిపించినప్పటికీ, మీ OTP, PIN లేదా పాస్‌వర్డ్‌లను ఎవరితోనూ పంచుకోవద్దు.',
      'డబ్బు లేదా ఖాతా చర్యల గురించి అడిగితే పంపినవారిని మళ్లీ నిర్ధారించుకోండి.',
      'సందేహం ఉంటే అధికారిక మార్గాల ద్వారా మాత్రమే సంప్రదించండి.',
    ];
  }

  return {
    explanation,
    explanationTelugu,
    recommendation,
    recommendations,
    recommendationsTelugu,
  };
}

/**
 * 7. Full end-to-end message analysis pipeline.
 *
 * Future transformer integration point:
 *   Replace or blend `calculateRiskScore` with an API call to a FastAPI
 *   endpoint hosting a multilingual transformer (MuRIL / IndicBERT / XLM-R)
 *   while preserving this exact output schema.
 */
export function analyzeMessage(input) {
  const normalized = normalizeMessage(input);

  if (!normalized.cleaned) {
    return {
      riskScore: 0,
      classification: 'SAFE',
      riskLevel: 'LOW RISK',
      language: 'Unknown',
      languageDetails: detectLanguage(''),
      suspiciousPhrases: [],
      detectedIndicators: [],
      categories: [],
      primaryCategory: null,
      explanation: 'No message text was provided to analyze.',
      explanationTelugu: 'విశ్లేషించడానికి సందేశం అందించబడలేదు.',
      recommendation: 'Paste or type a message to scan it for scam indicators.',
      recommendations: ['Enter a suspicious SMS, WhatsApp, or email message to evaluate risk.'],
      recommendationsTelugu: ['విశ్లేషణ కోసం SMS, WhatsApp లేదా ఈమెయిల్ సందేశాన్ని నమోదు చేయండి.'],
      confidenceNote: 'Empty input — no analysis performed.',
      modelInfo: {
        name: APP_META.engineLabel,
        version: APP_META.engineVersion,
        isTrainedAI: false,
        thresholds: RISK_THRESHOLDS,
      },
      metadata: {
        analyzedAt: new Date().toISOString(),
        charCount: 0,
        urlCount: 0,
        benignSignalsCount: 0,
      },
    };
  }

  const languageDetails = detectLanguage(normalized);
  const extracted = extractScamIndicators(normalized);
  const riskScore = calculateRiskScore(extracted.indicators, {
    benignSignals: extracted.benignSignals,
    safeConversationSignals: extracted.safeConversationSignals,
    hasActionableRequest: extracted.hasActionableRequest,
    hasSuspiciousUrl: extracted.hasSuspiciousUrl,
    hasTrustedUrlOnly: extracted.hasTrustedUrlOnly,
  });

  const classification = classifyMessage(riskScore);
  const riskLevel = getRiskLevel(classification);

  // Rank categories by total weighted contribution
  const categoryScoreMap = new Map();
  for (const ind of extracted.indicators) {
    categoryScoreMap.set(
      ind.category,
      (categoryScoreMap.get(ind.category) || 0) + ind.weight
    );
  }
  const categories = [...categoryScoreMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);

  const primaryCategory =
    categories.find((c) => c !== 'urgency_threat' && c !== 'impersonation') ||
    categories[0] ||
    null;

  const {
    explanation,
    explanationTelugu,
    recommendation,
    recommendations,
    recommendationsTelugu,
  } = generateExplanation({
    riskScore,
    classification,
    language: languageDetails,
    indicators: extracted.indicators,
    categories,
    benignSignals: extracted.benignSignals,
  });

  return {
    riskScore,
    classification,
    riskLevel,
    language: languageDetails.code,
    languageDetails,
    suspiciousPhrases: extracted.suspiciousPhrases,
    detectedIndicators: extracted.indicators,
    categories,
    primaryCategory,
    explanation,
    explanationTelugu,
    recommendation,
    recommendations,
    recommendationsTelugu,
    urlFindings: extracted.urlFindings,
    benignSignals: extracted.benignSignals,
    confidenceNote:
      'Explainable hybrid rule-based baseline. Thresholds (0–29, 30–59, 60–100) are initial prototype values, not clinically or statistically validated boundaries. This is not a trained AI model.',
    modelInfo: {
      name: APP_META.engineLabel,
      version: APP_META.engineVersion,
      isTrainedAI: false,
      thresholds: RISK_THRESHOLDS,
    },
    metadata: {
      analyzedAt: new Date().toISOString(),
      charCount: normalized.cleaned.length,
      urlCount: normalized.urls.length,
      zeroWidthRemoved: normalized.zeroWidthRemoved,
      benignSignalsCount: extracted.benignSignals.length,
    },
  };
}
