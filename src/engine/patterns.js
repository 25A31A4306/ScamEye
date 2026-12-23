/**
 * Multilingual scam detection patterns for Telugu Unicode, Roman Telugu,
 * Telugu-English code-mixed text, and English.
 *
 * NOTE: These rules form an explainable hybrid rule-based baseline.
 * They are designed for transparency and future replacement/augmentation
 * by a multilingual transformer model (e.g., MuRIL / XLM-RoBERTa / IndicBERT).
 */

export const ROMAN_TELUGU_MARKERS = [
  'mee', 'meeku', 'meeru', 'mee account', 'mi account', 'mi otp', 'meekosam',
  'nundi', 'ninchi', 'dwara', 'kosam', 'gurinchi', 'lo', 'loni', 'lona',
  'cheyandi', 'chesukondi', 'cheyali', 'chestham', 'chesthunnam', 'chesaru',
  'cheyakandi', 'cheppandi', 'cheppakandi', 'pampandi', 'pampinchandi',
  'pampinchaali', 'ivvandi', 'ivvakandi', 'nokkandi', 'kottandi', 'chudandi',
  'ventane', 'tvaraga', 'thvaraga', 'ee roju', 'eroju', 'ippude', 'ayindi',
  'ayyindi', 'avuthundi', 'avutundi', 'avvadu', 'untundi', 'unnaru', 'ledu',
  'kavali', 'kaavali', 'kaledu', 'chala', 'bagunnara', 'bagunna', 'namaskaram',
  'namaste', 'dhanyavadalu', 'dabbulu', 'dabbu', 'khata', 'geluchukunnaru',
  'gelicharu', 'bahumati', 'bahumanam', 'mosam', 'jagratha',
  'bandh', 'aagipothundi', 'raddu', 'nijayithi', 'vachindi', 'vastundi',
  'matladali', 'vinnara', 'raavali', 'vellali', 'pettu', 'pettandi',
  'theesukondi', 'tesukondi', 'kattandi', 'kattali', 'bharinchandi',
  'sarigga', 'nijanga', 'intiki', 'office ki', 'amma', 'nanna', 'anna',
  'akka', 'tammudu', 'mava', 'bava', 'dosth', 'sari', 'lekapothe', 'lekapote',
  'evvariki', 'evariki', 'taruvata', 'tarvata', 'mundu', 'panchukovaddu',
];

export const TRUSTED_DOMAINS = [
  'gov.in',
  'nic.in',
  'uidai.gov.in',
  'cybercrime.gov.in',
  'rbi.org.in',
  'npci.org.in',
  'sbi.co.in',
  'onlinesbi.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'pnbindia.in',
  'bankofbaroda.in',
  'canarabank.com',
  'unionbankofindia.co.in',
  'incometax.gov.in',
  'epfindia.gov.in',
  'irctc.co.in',
  'indiapost.gov.in',
];

export const SHORTENER_DOMAINS = [
  'bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'cutt.ly', 'rb.gy', 'goo.gl',
  'shorturl.at', 'tiny.cc', 'ow.ly', 'rebrand.ly', 'buff.ly', 't.ly',
  'surl.li', 'v.gd', 'bl.ink', 'clk.sh', 'short.gy',
];

export const SUSPICIOUS_TLDS = [
  'xyz', 'top', 'click', 'tk', 'ml', 'ga', 'cf', 'gq', 'vip', 'buzz',
  'shop', 'online', 'icu', 'work', 'live', 'site', 'club', 'loan', 'win',
  'bid', 'info', 'monster', 'cam', 'rest', 'support', 'update', 'verify',
];

export const BRAND_KEYWORDS_IN_DOMAIN = [
  'sbi', 'yono', 'hdfc', 'icici', 'axis', 'kotak', 'pnb', 'bob', 'canara',
  'kyc', 'upi', 'paytm', 'phonepe', 'gpay', 'bhim', 'npci', 'rbi', 'aadhar',
  'aadhaar', 'pan', 'uidai', 'kbc', 'lottery', 'reward', 'cashback', 'refund',
  'claim', 'verify', 'update', 'login', 'secure', 'bonus', 'prize', 'epfo',
  'electricity', 'bescom', 'tsspdcl', 'apspdcl', 'tspdcl', 'challan',
];

/**
 * Weighted multilingual indicator rules.
 * Each rule has:
 *  - id, category, weight (base risk contribution), severity ('high' | 'medium' | 'low')
 *  - label (EN), description (EN), descriptionTe (TE)
 *  - patterns: array of RegExp (case-insensitive, applied on normalized / deobfuscated text)
 *  - isActionableRequest?: true if it actively asks user to act/share/pay
 */
export const INDICATOR_RULES = [
  // === 1. OTP THEFT ===
  {
    id: 'otp_request_en',
    category: 'otp_theft',
    weight: 42,
    severity: 'high',
    isActionableRequest: true,
    label: 'OTP Sharing Request',
    description: 'Explicitly asks you to share, send, tell, or enter a One-Time Password (OTP).',
    descriptionTe: 'మీ OTP (వన్-టైమ్ పాస్‌వర్డ్) ను పంపమని లేదా చెప్పమని కోరుతోంది.',
    patterns: [
      /\b(share|send|give|tell|forward|provide|verify|enter|submit|read|reply(?:\s+with)?)\b.{0,32}\b(otp|one[\s-]?time[\s-]?password|verification\s*code|security\s*code|passcode|6[\s-]?digit\s*code|4[\s-]?digit\s*code)\b/i,
      /\b(otp|verification\s*code|one[\s-]?time[\s-]?password)\b.{0,28}\b(share|send|give|tell|forward|provide|reply|submit|needed|required|now|immediately|fast|urgent)\b/i,
    ],
  },
  {
    id: 'otp_request_roman_te',
    category: 'otp_theft',
    weight: 44,
    severity: 'high',
    isActionableRequest: true,
    label: 'OTP Request (Roman Telugu)',
    description: 'Asks for your OTP in Roman Telugu (e.g., "OTP pampandi", "OTP cheppandi").',
    descriptionTe: 'రోమన్ తెలుగులో మీ OTP పంపమని లేదా చెప్పమని అడుగుతోంది.',
    patterns: [
      /\b(otp|code|pin|password)\b.{0,30}\b(pampandi|pampinchandi|pampali|cheppandi|cheppali|ivvandi|ivvali|send\s*cheyandi|share\s*cheyandi|tell\s*cheyandi|forward\s*cheyandi|petti|pettandi|kottandi)\b/i,
      /\b(meeku|mee|mi)\b.{0,20}\b(vachina|ochina)\b.{0,20}\b(otp|code|number|pin)\b.{0,25}\b(pamp|chepp|ivv|send|share|enter)\b/i,
      /\b(pampandi|cheppandi|ivvandi)\b.{0,22}\b(otp|code|verification)\b/i,
    ],
  },
  {
    id: 'otp_request_te',
    category: 'otp_theft',
    weight: 44,
    severity: 'high',
    isActionableRequest: true,
    label: 'OTP Request (Telugu Script)',
    description: 'Requests your OTP or verification code in Telugu script.',
    descriptionTe: 'తెలుగు లిపిలో మీ OTP లేదా ధృవీకరణ కోడ్‌ను చెప్పమని/పంపమని కోరుతోంది.',
    patterns: [
      /(?:ఓటీపీ|ఓటిపి|OTP|కోడ్|పాస్‌?వర్డ్).{0,35}(?:పంపండి|పంపించండి|చెప్పండి|ఇవ్వండి|షేర్\s*చేయండి|నమోదు\s*చేయండి|ఎంటర్\s*చేయండి|తెలపండి|వెంటనే\s*పంప|ఫార్వర్డ్\s*చేయండి)/i,
      /(?:మీకు\s*వచ్చిన|మీ\s*ఫోన్‌?కు\s*వచ్చిన).{0,25}(?:ఓటీపీ|ఓటిపి|OTP|కోడ్)/i,
      /(?:పంపండి|చెప్పండి|ఇవ్వండి|షేర్\s*చేయండి).{0,20}(?:ఓటీపీ|ఓటిపి|OTP|కోడ్)/i,
    ],
  },

  // === 2. UPI / PAYMENT FRAUD ===
  {
    id: 'upi_pin_request',
    category: 'upi_fraud',
    weight: 46,
    severity: 'high',
    isActionableRequest: true,
    label: 'UPI PIN / MPIN Request',
    description: 'Asks for your UPI PIN or MPIN. Remember: you NEVER need a PIN to receive money.',
    descriptionTe: 'UPI PIN లేదా MPIN అడుగుతోంది. డబ్బులు అందుకోవడానికి పిన్ ఎప్పుడూ అవసరం లేదు.',
    patterns: [
      /\b(upi\s*pin|m[\s-]?pin|atm\s*pin|cvv|card\s*pin|t[\s-]?pin|netbanking\s*password)\b.{0,32}\b(enter|share|send|tell|type|submit|verify|confirm|cheppandi|pampandi|ivvandi|kottandi|pettandi|dalen|dalo)\b/i,
      /\b(enter|share|send|tell|submit|confirm|verify|kottandi|pettandi|cheppandi|pampandi)\b.{0,28}\b(upi\s*pin|m[\s-]?pin|atm\s*pin|cvv|debit\s*card\s*(?:no|number|details)|credit\s*card\s*(?:no|number|details))\b/i,
      /(?:UPI\s*పిన్|యూపీఐ\s*పిన్|MPIN|ఏటీఎం\s*పిన్|ATM\s*పిన్|CVV|సివివి|పిన్\s*నంబర్).{0,35}(?:నమోదు|ఎంటర్|చెప్పండి|పంపండి|ఇవ్వండి|షేర్|కొట్టండి|పెట్టండి)/i,
    ],
  },
  {
    id: 'upi_collect_lure',
    category: 'upi_fraud',
    weight: 34,
    severity: 'high',
    isActionableRequest: true,
    label: 'UPI Receive-Money / Collect Trick',
    description: 'Claims you must approve a request, scan a QR code, or enter a PIN to receive money or cashback.',
    descriptionTe: 'డబ్బులు లేదా క్యాష్‌బ్యాక్ పొందడానికి QR స్కాన్ చేయాలని లేదా పిన్ ఎంటర్ చేయాలని నమ్మిస్తోంది.',
    patterns: [
      /\b(receive|get|claim|accept|credit)\b.{0,32}\b(money|cashback|refund|reward|payment|amount)\b.{0,35}\b(pin|qr|scan|approve|collect\s*request|link|click)\b/i,
      /\b(scan|approve)\b.{0,22}\b(qr|collect\s*request|upi\s*request|payment\s*request)\b.{0,30}\b(receive|get|cashback|refund|prize|money|dabbulu|ponda)\b/i,
      /\b(cashback|refund|dabbulu|amount)\b.{0,32}\b(ravali|raavali|raavadaniki|kavali|padali|pondadaniki)\b.{0,28}\b(pin|qr|scan|approve|accept|click|link|cheyandi|kottandi)\b/i,
      /(?:డబ్బులు|క్యాష్‌?\s*బ్యాక్|రిఫండ్|రీఫండ్|బహుమతి).{0,35}(?:రావడానికి|పొందడానికి|తీసుకోవడానికి|అందుకోవడానికి).{0,35}(?:పిన్|PIN|QR|క్యూఆర్|స్కాన్|అప్రూవ్|ఆమోదించండి|క్లిక్|లింక్)/i,
      /(?:QR\s*కోడ్|క్యూఆర్\s*కోడ్).{0,25}(?:స్కాన్|scan).{0,25}(?:చేయండి|cheyandi)/i,
    ],
  },
  {
    id: 'advance_payment_request',
    category: 'upi_fraud',
    weight: 32,
    severity: 'medium',
    isActionableRequest: true,
    label: 'Fee / Money Transfer Request',
    description: 'Requests paying a processing fee, registration fee, tax, or transferring money urgently.',
    descriptionTe: 'ప్రాసెసింగ్ ఫీజు, రిజిస్ట్రేషన్ ఫీజు, పన్ను లేదా తక్షణ డబ్బు బదిలీ చేయాలని కోరుతోంది.',
    patterns: [
      /\b(pay|send|transfer|deposit)\b.{0,25}\b(processing|registration|release|gst|tax|delivery|customs|activation|verification|security|joining)\s*(fee|fees|charge|charges|amount|deposit)\b/i,
      /\b(processing|registration|tax|gst|verification|release|activation|customs)\s*(fee|charge|charges|amount)\b.{0,25}\b(pay|send|transfer|cheyandi|kattandi|pampandi|required|mundu)\b/i,
      /\b(?:rs\.?|inr|₹)\s*\d[\d,]*.{0,25}\b(pampandi|pampinchandi|transfer\s*cheyandi|kattandi|pay\s*cheyandi|send\s*cheyandi)\b/i,
      /(?:ప్రాసెసింగ్|రిజిస్ట్రేషన్|ధృవీకరణ|ట్యాక్స్|జీఎస్టీ|GST|కస్టమ్స్|డెలివరీ|యాక్టివేషన్)\s*(?:ఫీజు|ఛార్జ్|చార్జీ|డబ్బు|మొత్తం).{0,30}(?:చెల్లించండి|కట్టండి|పంపండి|పంపించండి|ట్రాన్స్‌?ఫర్)/i,
      /(?:రూ\.?|₹|Rs\.?)\s*[\d,]+.{0,25}(?:చెల్లించండి|పంపండి|కట్టండి|బదిలీ|ట్రాన్స్‌?ఫర్)/i,
    ],
  },

  // === 3. FAKE BANK ALERT ===
  {
    id: 'account_block_threat_en',
    category: 'fake_bank_alert',
    weight: 30,
    severity: 'high',
    label: 'Account Block / Suspension Threat',
    description: 'Warns that your bank account, SIM, card, or UPI service will be blocked, frozen, or suspended.',
    descriptionTe: 'మీ బ్యాంక్ ఖాతా, సిమ్, కార్డ్ లేదా UPI బ్లాక్/సస్పెండ్ అవుతుందని హెచ్చరిస్తోంది.',
    patterns: [
      /\b(account|a\/c|card|sim|wallet|upi|netbanking|electricity|power|service)\b.{0,30}\b(will be|is going to be|has been|is|got|gets)\s*(blocked|suspended|frozen|deactivated|closed|locked|disconnected|terminated|on\s*hold)\b/i,
      /\b(block|suspend|freeze|deactivate|disconnect|close|lock)\b.{0,22}\b(your\s+)?(bank\s*)?(account|a\/c|sim|card|upi|power|electricity)\b/i,
    ],
  },
  {
    id: 'account_block_threat_roman_te',
    category: 'fake_bank_alert',
    weight: 32,
    severity: 'high',
    label: 'Account Block Threat (Roman Telugu)',
    description: 'Threatens account/SIM/card blocking or power disconnection in Roman Telugu.',
    descriptionTe: 'రోమన్ తెలుగులో ఖాతా, సిమ్ లేదా కరెంట్ కనెక్షన్ బ్లాక్ అవుతుందని భయపెడుతోంది.',
    patterns: [
      /\b(account|khata|a\/c|bank\s*account|sim|card|upi|current|power)\b.{0,30}\b(block|bandh|band|suspend|freeze|close|stop|deactivate|cut)\b.{0,20}\b(avuthundi|avutundi|ayindi|ayyindi|chesth|chesaru|chestham|avvabothundi|cheyabaduthundi|pothundi|chestharu)?\b/i,
      /\b(mee|mi)\s+(bank|sbi|hdfc|icici|axis|paytm|phonepe|gpay|khata|account)\b.{0,28}\b(block|bandh|raddu|aagipothundi|suspend|close|disconnect)\b/i,
    ],
  },
  {
    id: 'account_block_threat_te',
    category: 'fake_bank_alert',
    weight: 32,
    severity: 'high',
    label: 'Account Block Threat (Telugu Script)',
    description: 'Warns of account, card, SIM, or electricity disconnection in Telugu script.',
    descriptionTe: 'తెలుగు లిపిలో మీ బ్యాంక్ ఖాతా/కార్డ్/సిమ్/విద్యుత్ బ్లాక్ లేదా నిలిపివేయబడుతుందని భయపెడుతోంది.',
    patterns: [
      /(?:ఖాతా|అకౌంట్|కార్డ్|సిమ్|SIM|UPI|యూపీఐ|విద్యుత్|కరెంట్|నెట్\s*బ్యాంకింగ్).{0,35}(?:బ్లాక్|నిలిపివేయ|రద్దు|సస్పెండ్|బంద్|ఫ్రీజ్|డీయాక్టివేట్|కట్\s*చేయ|ముగియ|మూసివేయ)/i,
      /(?:బ్లాక్|నిలిపివేయ|రద్దు|సస్పెండ్|బంద్|ఫ్రీజ్).{0,20}(?:చేయబడుతుంది|అవుతుంది|అయ్యింది|చేస్తాము|చేస్తారు|అవ్వబోతోంది)/i,
    ],
  },

  // === 4. KYC UPDATE FRAUD ===
  {
    id: 'kyc_urgency_en',
    category: 'kyc_scam',
    weight: 28,
    severity: 'medium',
    label: 'Urgent KYC Update Demand',
    description: 'Claims your KYC or PAN/Aadhaar verification expired and demands immediate update.',
    descriptionTe: 'మీ KYC లేదా PAN/ఆధార్ గడువు ముగిసిందని తక్షణమే అప్‌డేట్ చేయాలని కోరుతోంది.',
    patterns: [
      /\b(kyc|re[\s-]?kyc|e[\s-]?kyc|pan\s*card|aadhaar?|aadhar)\b.{0,30}\b(expir|pending|incomplete|suspend|update|verify|link|block|mandatory|urgent|last\s*day|today)\b/i,
      /\b(update|verify|complete|submit|link)\b.{0,22}\b(your\s+)?(kyc|re[\s-]?kyc|e[\s-]?kyc|pan|aadhaar?|aadhar)\b.{0,25}\b(now|today|immediately|urgent|within|hours|link|here)?\b/i,
    ],
  },
  {
    id: 'kyc_urgency_roman_te',
    category: 'kyc_scam',
    weight: 30,
    severity: 'medium',
    label: 'KYC Update Demand (Roman Telugu)',
    description: 'Prompts urgent KYC, PAN, or Aadhaar update in Roman Telugu.',
    descriptionTe: 'రోమన్ తెలుగులో KYC, PAN లేదా ఆధార్ వెంటనే అప్‌డేట్ చేయాలని చెబుతోంది.',
    patterns: [
      /\b(kyc|pan|aadhar|aadhaar)\b.{0,30}\b(update\s*cheyandi|complete\s*cheyandi|verify\s*cheyandi|expire\s*ayindi|pending\s*undi|link\s*cheyandi|chesukondi|cheyakapothe|cheyyandi|cheyali|urgent)\b/i,
      /\b(kyc|pan|aadhar|aadhaar)\b.{0,25}\b(ventane|tvaraga|thvaraga|ippude|ee\s*roju|eroju|lekapothe|lekapote)\b/i,
    ],
  },
  {
    id: 'kyc_urgency_te',
    category: 'kyc_scam',
    weight: 30,
    severity: 'medium',
    label: 'KYC Update Demand (Telugu Script)',
    description: 'Mentions expired or pending KYC/PAN/Aadhaar requiring action in Telugu script.',
    descriptionTe: 'తెలుగు లిపిలో KYC/PAN/ఆధార్ పెండింగ్ లేదా గడువు ముగిసిందని అప్‌డేట్ చేయాలని అడుగుతోంది.',
    patterns: [
      /(?:కేవైసీ|కెవైసి|KYC|పాన్\s*కార్డ్|PAN|ఆధార్).{0,35}(?:అప్‌?\s*డేట్|పూర్తి\s*చేయండి|ధృవీకరించండి|వెరిఫై|గడువు\s*ముగిసింది|పెండింగ్|లింక్\s*చేయండి|తప్పనిసరి|చేయకపోతే|రద్దు)/i,
    ],
  },

  // === 5. LOTTERY & PRIZE FRAUD ===
  {
    id: 'lottery_prize_en',
    category: 'lottery_prize',
    weight: 34,
    severity: 'high',
    label: 'Lottery / Prize Winner Claim',
    description: 'Announces an unexpected lottery win, jackpot, lucky draw, or large cash prize.',
    descriptionTe: 'మీరు ఊహించని లాటరీ, లక్కీ డ్రా లేదా పెద్ద నగదు బహుమతి గెలుచుకున్నారని చెబుతోంది.',
    patterns: [
      /\b(congratulations|congrats|winner|won|selected)\b.{0,38}\b(lottery|lucky\s*draw|jackpot|prize|kbc|crore|lakh|lakhs|cash\s*prize|reward|bumper|iphone|car|gift\s*voucher|rs\.?\s*\d[\d,]*|₹\s*\d[\d,]*)\b/i,
      /\b(claim|collect)\b.{0,22}\b(your\s+)?(prize|lottery|reward|jackpot|winning|bonus|cashback|gift)\b/i,
      /\b(kbc|whatsapp\s*lottery|international\s*lottery|bumper\s*draw|lucky\s*winner)\b/i,
    ],
  },
  {
    id: 'lottery_prize_roman_te',
    category: 'lottery_prize',
    weight: 36,
    severity: 'high',
    label: 'Lottery / Prize Claim (Roman Telugu)',
    description: 'Claims you won a prize, lottery, or large cash reward in Roman Telugu.',
    descriptionTe: 'రోమన్ తెలుగులో మీరు బహుమతి, లాటరీ లేదా పెద్ద నగదు గెలుచుకున్నారని చెబుతోంది.',
    patterns: [
      /\b(geluchukunnaru|gelicharu|gelucharu|win\s*ayyaru|win\s*ayaru|select\s*ayyaru|vachindi)\b.{0,35}\b(lottery|prize|bahumati|bahumanam|lakh|lakshalu|crore|kotlu|cashback|reward|gift|bonus|iphone|car|rs\.?|₹|\d{4,})\b/i,
      /\b(lottery|lucky\s*draw|bahumati|bahumanam|cashback|jackpot|kbc|lakshalu|kotlu|prize)\b.{0,30}\b(geluchukunnaru|gelicharu|win\s*ayyaru|claim\s*cheyandi|teesukondi|theesukondi|pondandi)\b/i,
    ],
  },
  {
    id: 'lottery_prize_te',
    category: 'lottery_prize',
    weight: 36,
    severity: 'high',
    label: 'Lottery / Prize Claim (Telugu Script)',
    description: 'Announces a lottery, lucky draw, or cash prize win in Telugu script.',
    descriptionTe: 'తెలుగు లిపిలో మీరు లాటరీ, లక్కీ డ్రా లేదా నగదు బహుమతి గెలుచుకున్నారని పేర్కొంది.',
    patterns: [
      /(?:అభినందనలు|మీరు\s*గెలుచుకున్నారు|గెలిచారు|ఎంపికయ్యారు).{0,40}(?:లాటరీ|లక్కీ\s*డ్రా|బహుమతి|నగదు|లక్ష|లక్షల|కోటి|కోట్ల|క్యాష్‌?\s*బ్యాక్|రివార్డ్|బంపర్|కేబీసీ|KBC|ఐఫోన్|కారు)/i,
      /(?:లాటరీ|లక్కీ\s*డ్రా|బహుమతి|జాక్‌?పాట్|క్యాష్‌?\s*బ్యాక్|కేబీసీ|KBC).{0,35}(?:గెలుచుకున్నారు|గెలిచారు|క్లెయిమ్|పొందండి|తీసుకోండి)/i,
    ],
  },

  // === 6. FAKE JOB / TASK SCAM ===
  {
    id: 'fake_job_offer',
    category: 'fake_job',
    weight: 30,
    severity: 'medium',
    label: 'Unrealistic Work-From-Home / Job Offer',
    description: 'Promises high daily income for simple online tasks (liking videos, Telegram/WhatsApp tasks).',
    descriptionTe: 'సులభమైన ఆన్‌లైన్ పనుల ద్వారా రోజుకు అధిక ఆదాయం వస్తుందని ఆశ చూపుతోంది.',
    patterns: [
      /\b(earn|make|income|salary)\b.{0,22}\b(?:rs\.?|inr|₹)?\s*\d[\d,]*\s*(?:k|000)?\s*(?:\/|\s*per\s*|\s*a\s*)?(?:day|daily|hour|hourly|week)\b.{0,35}\b(work\s*from\s*home|part[\s-]?time|simple\s*task|youtube|telegram|whatsapp|like|review|rating|no\s*experience|ghar\s*baithe|intlo\s*undi)?\b/i,
      /\b(part[\s-]?time\s*job|online\s*job|work\s*from\s*home|telegram\s*task|daily\s*income|like\s*and\s*earn|typing\s*job|guaranteed\s*job)\b.{0,40}\b(whatsapp|telegram|earn|daily|rs\.?|₹|register|join|investment|pay|fee|sampadinchandi|intlo)\b/i,
      /\b(roju|rojuvari|prathi\s*roju|daily)\b.{0,25}\b(?:rs\.?|₹)?\s*\d[\d,]*.{0,25}\b(sampadinchandi|sampadinchavachu|income|earn|part[\s-]?time|intlo\s*undi)\b/i,
      /(?:ఇంట్లో\s*నుండే|ఇంట్లో\s*ఉండి|పార్ట్‌?\s*టైమ్\s*ఉద్యోగం|ఆన్‌?\s*లైన్\s*జాబ్|రోజుకు\s*₹?\s*[\d,]+|రోజువారీ\s*ఆదాయం).{0,40}(?:సంపాదించండి|సంపాదించవచ్చు|ఉద్యోగం|టెలిగ్రామ్|వాట్సాప్|సబ్‌?\s*స్క్రైబ్|లైక్|ఫీజు|పెట్టుబడి)/i,
    ],
  },

  // === 7. IDENTITY THEFT & REMOTE ACCESS ===
  {
    id: 'remote_access_app',
    category: 'identity_theft',
    weight: 45,
    severity: 'high',
    isActionableRequest: true,
    label: 'Remote Access App Installation Request',
    description: 'Requests installing screen-sharing/remote access apps (AnyDesk, TeamViewer, QuickSupport, RustDesk).',
    descriptionTe: 'AnyDesk, TeamViewer, QuickSupport వంటి రిమోట్ యాక్సెస్ యాప్‌లను ఇన్‌స్టాల్ చేయమని అడుగుతోంది.',
    patterns: [
      /\b(anydesk|any\s*desk|teamviewer|team\s*viewer|quicksupport|quick\s*support|rustdesk|airdroid|screenshare|screen\s*share)\b/i,
      /\b(download|install)\b.{0,25}\b(this\s+app|support\s+app|apk|verification\s+app|kyc\s+app)\b/i,
      /(?:ఎనీడెస్క్|AnyDesk|టీమ్‌?\s*వ్యూయర్|క్విక్\s*సపోర్ట్|యాప్\s*డౌన్‌?\s*లోడ్|యాప్\s*ఇన్‌?\s*స్టాల్|APK|స్క్రీన్\s*షేర్)/i,
    ],
  },
  {
    id: 'credential_theft',
    category: 'identity_theft',
    weight: 38,
    severity: 'high',
    isActionableRequest: true,
    label: 'Sensitive Credentials / ID Request',
    description: 'Asks for passwords, Aadhaar number, PAN number, bank details, or card details.',
    descriptionTe: 'పాస్‌వర్డ్, ఆధార్ నంబర్, PAN నంబర్, బ్యాంక్ ఖాతా లేదా కార్డ్ వివరాలు పంపమని కోరుతోంది.',
    patterns: [
      /\b(send|share|enter|provide|submit|reply|pampandi|cheppandi|ivvandi)\b.{0,30}\b(password|passcode|aadhaar?\s*(?:no|number)?|pan\s*(?:no|number)?|card\s*(?:number|details)|expiry\s*date|cvv|account\s*number|bank\s*details|ifsc|login\s*details)\b/i,
      /(?:ఆధార్|పాన్|PAN|పాస్‌?\s*వర్డ్|కార్డ్\s*నంబర్|కార్డ్\s*వివరాలు|బ్యాంక్\s*వివరాలు|ఖాతా\s*నంబర్|CVV|ఎక్స్‌?\s*పైరీ\s*డేట్).{0,35}(?:పంపండి|పంపించండి|చెప్పండి|ఇవ్వండి|నమోదు\s*చేయండి|షేర్\s*చేయండి|ఎంటర్\s*చేయండి)/i,
    ],
  },

  // === 8. URGENCY / FEAR TACTICS ===
  {
    id: 'urgency_en',
    category: 'urgency_threat',
    weight: 16,
    severity: 'medium',
    label: 'High-Pressure Urgency',
    description: 'Uses countdowns, deadlines, or urgent commands to rush you into acting without thinking.',
    descriptionTe: 'ఆలోచించకుండా వెంటనే చర్య తీసుకునేలా తక్షణ గడువు లేదా అత్యవసర ఒత్తిడి పెడుతోంది.',
    patterns: [
      /\b(immediately|urgently|right\s*now|act\s*now|final\s*warning|last\s*chance|final\s*notice|within\s*\d+\s*(?:min|mins|minute|minutes|hour|hours|hr|hrs)|today\s*(?:only|at\s*\d)|tonight|expires?\s*(?:today|soon|in\s*\d))\b/i,
      /\b(do\s*not\s*ignore|failure\s*to\s*(?:comply|verify|update)|legal\s*action|police\s*case|arrest\s*warrant|digital\s*arrest|penalty)\b/i,
    ],
  },
  {
    id: 'urgency_roman_te',
    category: 'urgency_threat',
    weight: 17,
    severity: 'medium',
    label: 'Urgency / Pressure (Roman Telugu)',
    description: 'Pressures immediate action using urgent Telugu expressions.',
    descriptionTe: 'రోమన్ తెలుగులో "వెంటనే", "త్వరగా", "ఇప్పుడే" వంటి పదాలతో ఒత్తిడి పెడుతోంది.',
    patterns: [
      /\b(ventane|tvaraga|thvaraga|ippude|ee\s*roju\s*ratre|ee\s*rojullo|lekapothe|lekapote|chivari\s*hecharika|chivari\s*avakasam|last\s*warning|24\s*gantallo|10\s*nimishallo|gantallo|police\s*case)\b/i,
    ],
  },
  {
    id: 'urgency_te',
    category: 'urgency_threat',
    weight: 17,
    severity: 'medium',
    label: 'Urgency / Pressure (Telugu Script)',
    description: 'Uses urgent warnings or deadlines in Telugu script.',
    descriptionTe: 'తెలుగు లిపిలో తక్షణ హెచ్చరిక లేదా గడువు ఒత్తిడిని ఉపయోగిస్తోంది.',
    patterns: [
      /(?:వెంటనే|తక్షణమే|త్వరగా|ఇప్పుడే|ఈరోజు\s*రాత్రిలోపు|ఈరోజే|గంటల్లో|చివరి\s*హెచ్చరిక|చివరి\s*అవకాశం|లేకపోతే|చట్టపరమైన\s*చర్య|పోలీసు\s*కేసు|డిజిటల్\s*అరెస్ట్|అరెస్ట్\s*వారెంట్|జరిమానా)/i,
    ],
  },

  // === 9. IMPERSONATION ===
  {
    id: 'authority_impersonation',
    category: 'impersonation',
    weight: 14,
    severity: 'low',
    label: 'Bank / Government / Telecom Mention',
    description: 'References a major bank, government agency, police/CBI, or telecom provider to appear official.',
    descriptionTe: 'నమ్మకం కలిగించడానికి బ్యాంక్, ప్రభుత్వ సంస్థ, పోలీసు లేదా టెలికాం సంస్థ పేరును ఉపయోగిస్తోంది.',
    patterns: [
      /\b(rbi|reserve\s*bank|sbi|state\s*bank|hdfc|icici|axis\s*bank|pnb|income\s*tax|customs|cbi|police|cyber\s*cell|trai|jio|airtel|vi|bsnl|uidai|epfo|npci|electricity\s*board|apspdcl|tsspdcl|tspdcl|paytm|phonepe|google\s*pay|gpay|amazon|flipkart)\b/i,
      /(?:ఆర్‌?బీఐ|ఎస్‌?బీఐ|SBI|హెచ్‌?డీఎఫ్‌?సీ|ఐసీఐసీఐ|ఆదాయపు\s*పన్ను|పోలీసు|సీబీఐ|ట్రాయ్|ఆధార్|విద్యుత్\s*శాఖ|బ్యాంక్\s*అధికారి|కస్టమర్\s*కేర్|ఫోన్‌?\s*పే|పేటీఎం|గూగుల్\s*పే)/i,
    ],
  },

  // === 10. CLICK / CALL BAIT ===
  {
    id: 'click_or_call_action',
    category: 'phishing_url',
    weight: 16,
    severity: 'medium',
    isActionableRequest: true,
    label: 'Prompt to Click Link / Contact Number',
    description: 'Directs you to click a link or call/WhatsApp an unknown number to resolve an issue.',
    descriptionTe: 'సమస్య పరిష్కారానికి లింక్‌పై క్లిక్ చేయమని లేదా తెలియని నంబర్‌కు కాల్/వాట్సాప్ చేయమని చెబుతోంది.',
    patterns: [
      /\b(click\s*(?:here|this\s*link|the\s*link|below|now)|tap\s*here|open\s*(?:this|the)\s*link|call\s*(?:now|immediately|this\s*number|helpline)|contact\s*on\s*whatsapp|message\s*on\s*whatsapp)\b/i,
      /\b(link\s*(?:click|pai\s*click|meeda\s*click|open)\s*cheyandi|ee\s*link|call\s*cheyandi|contact\s*cheyandi|whatsapp\s*cheyandi|number\s*ki\s*call)\b/i,
      /(?:లింక్‌?\s*(?:పై|మీద)?\s*క్లిక్\s*చేయండి|ఈ\s*లింక్|కింది\s*లింక్|క్లిక్\s*చేయండి|కాల్\s*చేయండి|వాట్సాప్\s*చేయండి|సంప్రదించండి)/i,
    ],
  },
];

/**
 * Benign / security-advisory context patterns that indicate a message may be
 * warning users *against* scams or sharing a normal informational alert.
 * Used carefully so genuine scams cannot bypass detection just by adding "never share".
 */
export const BENIGN_CONTEXT_PATTERNS = [
  /\b(never|do\s*not|don't|dont|please\s*do\s*not|avoid)\s+(share|disclose|give|tell|forward|click|reveal|enter)\b.{0,30}\b(otp|pin|cvv|password|details|code|link|anyone|callers?)\b/i,
  /\b(beware\s*of\s*scam|scam\s*alert|fraud\s*alert|fake\s*message|this\s*is\s*a\s*scam|stay\s*safe|don't\s*fall\s*for)\b/i,
  /\b(if\s*you\s*did\s*not\s*(?:request|make|initiate)|valid\s*for\s*\d+\s*minutes?)\b/i,
  /\b(evvariki|evariki)\s+(share\s*cheyakandi|cheppakandi|ivvakandi|pampavaddu|pampakandi)\b/i,
  /\b(click\s*cheyakandi|nammakandi|mosam\s*message|fake\s*message|jagrathaga\s*undandi)\b/i,
  /(?:ఎవరికీ\s*(?:చెప్పకండి|పంపకండి|ఇవ్వకండి|షేర్\s*చేయకండి|పంచుకోవద్దు)|పంచుకోవద్దు|క్లిక్\s*చేయకండి|నమ్మకండి|మోసం\s*సందేశం|నకిలీ\s*సందేశం|జాగ్రత్తగా\s*ఉండండి|మీరు\s*అడగకపోతే)/i,
];

/**
 * Everyday harmless phrases that often appear in legitimate personal/work messages
 * containing words like "bank", "UPI", "link", "lottery", "job", or "OTP".
 */
export const SAFE_CONVERSATION_PATTERNS = [
  /\b(credited\s*to|debited\s*from|available\s*balance|avl\.?\s*bal|statement\s*is\s*ready|emi\s*reminder|bill\s*generated|order\s*delivered|shipped|meeting\s*(?:link|at|tomorrow)|zoom\s*link|google\s*meet|class\s*link|exam\s*notes|pdf|assignment)\b/i,
  /\b(lecture|notes|syllabus|college|hostel|lunch|dinner|birthday|party|ticket\s*booked|pnr|train\s*status|thank\s*you|happy\s*birthday|see\s*you|reach\s*home|good\s*morning|good\s*night)\b/i,
  /\b(vachanu|vastunna|vellanu|tinna|tinnava|kaluddam|class\s*ki|notes\s*pampu|photos\s*pampu|repu\s*kaluddam|intiki\s*vachanu|bagunnava|bagunnara|exam\s*ela\s*rasav)\b/i,
  /(?:శుభోదయం|శుభరాత్రి|భోజనం|కలుద్దాం|వస్తున్నా|వచ్చాను|నోట్స్|తరగతి|పరీక్ష|పుట్టినరోజు|శుభాకాంక్షలు|ధన్యవాదాలు|బాగున్నారా|కాలేజీ|ఆఫీస్|మీటింగ్|అవైలబుల్\s*బ్యాలెన్స్|క్రెడిట్\s*అయింది|డెబిట్\s*అయింది)/i,
];
