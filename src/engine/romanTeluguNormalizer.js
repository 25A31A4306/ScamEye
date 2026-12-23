/**
 * WordFix — Conservative Roman Telugu & Informal SMS Normalizer.
 *
 * Principles:
 * - Preserves the user's original message untouched.
 * - Never blindly translates Telugu into English.
 * - Normalizes obfuscation (0tp, k.y.c, up1), elongated vowels (ventaneee),
 *   common Roman Telugu spelling variants (pmpndi -> pampandi, khta -> khata),
 *   and informal SMS abbreviations (acct -> account, blk -> block).
 * - Protects URLs so domains/paths are never corrupted.
 * - Returns { normalized, appliedChanges: [{ from, to }] } for ExplainX transparency.
 */

const URL_PROTECT_REGEX = /(?:https?:\/\/|www\.)[^\s<>()"']+|(?<![@\w])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|in|net|org|co|io|xyz|top|click|tk|ml|ga|cf|gq|vip|buzz|shop|online|icu|work|live|site|club|loan|win|bid|info|monster|cam|rest|ly|gl|gd|cc|gy|me|app|apk)(?:\/[^\s<>()"']*)?/gi;

const OBFUSCATION_RULES = [
  [/\b0tp\b/gi, 'otp'],
  [/\bo\.t\.p\b/gi, 'otp'],
  [/\bo-t-p\b/gi, 'otp'],
  [/\bk\.y\.c\b/gi, 'kyc'],
  [/\bk-y-c\b/gi, 'kyc'],
  [/\bu\.p\.i\b/gi, 'upi'],
  [/\bu-p-i\b/gi, 'upi'],
  [/\bup1\b/gi, 'upi'],
  [/\bp1n\b/gi, 'pin'],
  [/\bp\.i\.n\b/gi, 'pin'],
  [/\bb@nk\b/gi, 'bank'],
  [/\bb4nk\b/gi, 'bank'],
  [/\bl0ttery\b/gi, 'lottery'],
  [/\bp@ssw[o0]rd\b/gi, 'password'],
  [/\bc\/v\/v\b/gi, 'cvv'],
  [/\bc\.v\.v\b/gi, 'cvv'],
  [/\baadh[a@4]+r\b/gi, 'aadhaar'],
];

// Conservative word-level map: Roman Telugu variants + informal SMS abbreviations
const WORD_NORMALIZATION_MAP = {
  // Roman Telugu pronouns & helpers
  miku: 'meeku',
  miru: 'meeru',
  mi: 'mee',
  evvariki: 'evariki',
  // Roman Telugu action verbs
  cheyndi: 'cheyandi',
  chyandi: 'cheyandi',
  cheyyandi: 'cheyandi',
  cheyyi: 'cheyandi',
  cheyakandi: 'cheyakandi',
  cheyyakandi: 'cheyakandi',
  pmpndi: 'pampandi',
  pampndi: 'pampandi',
  pampichandi: 'pampinchandi',
  pampinchaali: 'pampandi',
  chepandi: 'cheppandi',
  cheppndi: 'cheppandi',
  chppandi: 'cheppandi',
  cheppnd: 'cheppandi',
  ivandi: 'ivvandi',
  ivvndi: 'ivvandi',
  ivvnd: 'ivvandi',
  kottndi: 'kottandi',
  pettndi: 'pettandi',
  tesukondi: 'theesukondi',
  teesukondi: 'theesukondi',
  // Roman Telugu urgency / state / nouns
  ventne: 'ventane',
  vntne: 'ventane',
  vntane: 'ventane',
  tvrga: 'tvaraga',
  thvaraga: 'tvaraga',
  thwaraga: 'tvaraga',
  twaraga: 'tvaraga',
  epude: 'ippude',
  ippde: 'ippude',
  khta: 'khata',
  kaata: 'khata',
  khaata: 'khata',
  dbbulu: 'dabbulu',
  dabulu: 'dabbulu',
  dablu: 'dabbulu',
  avtundi: 'avuthundi',
  avthundi: 'avuthundi',
  avutundi: 'avuthundi',
  avuthundhi: 'avuthundi',
  ayyindi: 'ayindi',
  aindi: 'ayindi',
  ayindhi: 'ayindi',
  aindhi: 'ayindi',
  lkapothe: 'lekapothe',
  lekapote: 'lekapothe',
  lekapothey: 'lekapothe',
  gelichru: 'gelicharu',
  geluchukunaru: 'geluchukunnaru',
  gelchukunaru: 'geluchukunnaru',
  gelucharo: 'gelicharu',
  bahumanam: 'bahumati',
  gntallo: 'gantallo',
  eroju: 'ee roju',
  // Informal English SMS abbreviations (never modifies Telugu Unicode)
  acct: 'account',
  acnt: 'account',
  accnt: 'account',
  blk: 'block',
  blck: 'block',
  blkd: 'blocked',
  suspnd: 'suspend',
  suspndd: 'suspended',
  vrfy: 'verify',
  verfy: 'verify',
  updt: 'update',
  updte: 'update',
  urgnt: 'urgent',
  urgntly: 'urgently',
  immdtly: 'immediately',
  immdly: 'immediately',
  imm: 'immediately',
  plz: 'please',
  pls: 'please',
  plzz: 'please',
  clck: 'click',
  clk: 'click',
  lnk: 'link',
  msg: 'message',
  snd: 'send',
  shr: 'share',
  ur: 'your',
  yr: 'your',
  amt: 'amount',
  num: 'number',
  nbr: 'number',
  fr: 'for',
  exprd: 'expired',
  expir: 'expire',
};

/**
 * Collapses repeated Latin letters (3+ identical letters -> 1, or 2 for common vowel endings).
 * Never touches numbers or Telugu Unicode codepoints.
 */
function collapseElongation(token) {
  if (!/^[a-z]+$/.test(token) || token.length < 4) return token;
  if (!/(.)\1\1/.test(token)) return token;
  return token.replace(/([a-z])\1{2,}/g, '$1');
}

export function normalizeRomanTeluguText(lowercaseText) {
  if (!lowercaseText) {
    return { normalized: '', appliedChanges: [] };
  }

  // 1. Protect URLs with placeholders so WordFix never alters domains/paths
  const urlPlaceholders = [];
  let working = lowercaseText.replace(URL_PROTECT_REGEX, (url) => {
    const token = `__url_${urlPlaceholders.length}__`;
    urlPlaceholders.push(url);
    return token;
  });

  const changesMap = new Map();
  const recordChange = (from, to) => {
    const f = from.toLowerCase();
    const t = to.toLowerCase();
    if (f !== t && !changesMap.has(f)) {
      changesMap.set(f, { from: f, to: t });
    }
  };

  // 2. Apply obfuscation & leetspeak rules
  for (const [pattern, replacement] of OBFUSCATION_RULES) {
    working = working.replace(pattern, (matched) => {
      recordChange(matched, replacement);
      return replacement;
    });
  }

  // 3. Apply conservative token-level elongation & Roman Telugu / SMS normalization
  working = working.replace(/\b[a-z]+\b/g, (word) => {
    if (word.startsWith('__url_')) return word;
    const collapsed = collapseElongation(word);
    const mapped = WORD_NORMALIZATION_MAP[collapsed] || WORD_NORMALIZATION_MAP[word] || collapsed;
    if (mapped !== word) {
      recordChange(word, mapped);
    }
    return mapped;
  });

  // 4. Restore protected URLs verbatim
  working = working.replace(/__url_(\d+)__/g, (_, idx) => urlPlaceholders[Number(idx)] || '');

  return {
    normalized: working,
    appliedChanges: [...changesMap.values()].slice(0, 12),
  };
}
