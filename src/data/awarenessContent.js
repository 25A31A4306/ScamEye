export const AWARENESS_RULES = [
  {
    id: 'otp',
    icon: 'KeyRound',
    titleEn: 'Never Share OTPs',
    titleTe: 'ఎప్పుడూ OTP లను పంచుకోవద్దు',
    bodyEn:
      'A One-Time Password (OTP) is your personal digital key. Even real bank employees, police officers, or delivery agents never need your OTP to verify or cancel a transaction.',
    bodyTe:
      'OTP అనేది మీ వ్యక్తిగత డిజిటల్ తాళం. బ్యాంక్ అధికారులు, పోలీసు లేదా కస్టమర్ కేర్ సిబ్బంది ఎప్పటికీ మీ OTP ను అడగరు.',
    doTipEn: 'If someone asks for an OTP over call/chat, disconnect immediately.',
    doTipTe: 'ఎవరైనా ఫోన్ లేదా మెసేజ్‌లో OTP అడిగితే వెంటనే కాల్ కట్ చేయండి.',
  },
  {
    id: 'upi-pin',
    icon: 'SmartphoneNfc',
    titleEn: 'Never Disclose UPI PINs',
    titleTe: 'UPI PIN ను ఎవరికీ చెప్పకండి',
    bodyEn:
      'You ONLY enter a UPI PIN when money leaves your account. Receiving cashback, refunds, salary, or lottery money never requires entering your PIN or scanning a QR code.',
    bodyTe:
      'మీ ఖాతా నుండి డబ్బు పంపేటప్పుడు మాత్రమే UPI PIN అవసరం. డబ్బు అందుకోవడానికి, రిఫండ్ లేదా క్యాష్‌బ్యాక్ రావడానికి పిన్ ఎప్పుడూ అవసరం లేదు.',
    doTipEn: 'Decline unknown UPI collect requests right away.',
    doTipTe: 'తెలియని వ్యక్తులు పంపే UPI కలెక్ట్ రిక్వెస్ట్‌లను వెంటనే తిరస్కరించండి.',
  },
  {
    id: 'verify-bank',
    icon: 'Landmark',
    titleEn: 'Verify Bank Messages Independently',
    titleTe: 'బ్యాంక్ సందేశాలను స్వయంగా నిర్ధారించుకోండి',
    bodyEn:
      'Scammers create panic about account blocking or electricity disconnection. Do not call phone numbers inside the SMS—check your official banking app or call the helpline printed on your card.',
    bodyTe:
      'ఖాతా బ్లాక్ అవుతుందని లేదా కరెంట్ కట్ అవుతుందని వచ్చే సందేశాలను నమ్మకండి. మీ బ్యాంక్ అధికారిక యాప్ ద్వారా లేదా కార్డ్ వెనుక ఉన్న నంబర్‌కు కాల్ చేసి నిర్ధారించుకోండి.',
    doTipEn: 'Never trust urgency deadlines like "within 10 minutes".',
    doTipTe: '“10 నిమిషాల్లో” లేదా “ఈరోజు రాత్రిలోపు” అనే ఒత్తిడి సందేశాలతో ఆత్రుత పడకండి.',
  },
  {
    id: 'unknown-links',
    icon: 'Link2Off',
    titleEn: 'Avoid Unknown Links & APKs',
    titleTe: 'తెలియని లింకులు & APK ఫైళ్లను తెరవకండి',
    bodyEn:
      'Phishing URLs mimic official brands using shortened links or cheap domains (.xyz, .top, .click). Malicious APK files shared on WhatsApp can silently read your SMS and OTPs.',
    bodyTe:
      'చిన్న లింకులు లేదా .xyz, .top వంటి నకిలీ వెబ్ చిరునామాలపై క్లిక్ చేయకండి. వాట్సాప్‌లో వచ్చే APK ఫైళ్లు మీ SMS మరియు OTP లను రహస్యంగా దొంగిలించగలవు.',
    doTipEn: 'Type official domains directly (e.g., sbi.co.in, cybercrime.gov.in).',
    doTipTe: 'అధికారిక వెబ్‌సైట్లను నేరుగా బ్రౌజర్‌లో టైప్ చేసి మాత్రమే తెరవండి.',
  },
  {
    id: 'advance-fees',
    icon: 'Gift',
    titleEn: 'Never Pay Advance Fees for Prizes',
    titleTe: 'బహుమతుల కోసం ముందస్తు ఫీజు చెల్లించకండి',
    bodyEn:
      'If a message says you won a lottery, KBC prize, or high-paying task job—and asks for a registration, tax, or processing fee first—it is almost certainly a fraud.',
    bodyTe:
      'మీరు లాటరీ, లక్కీ డ్రా లేదా ఉద్యోగం గెలుచుకున్నారని చెప్పి ముందుగా రిజిస్ట్రేషన్, ట్యాక్స్ లేదా ప్రాసెసింగ్ ఫీజు అడిగితే అది ఖచ్చితంగా మోసమే.',
    doTipEn: 'Pause and ask: "Did I even enter this lottery?"',
    doTipTe: '“నేను అసలు ఈ లాటరీలో పాల్గొన్నానా?” అని ఒకసారి ఆలోచించండి.',
  },
  {
    id: 'report',
    icon: 'PhoneCall',
    titleEn: 'Report Suspicious Communication',
    titleTe: 'అనుమానాస్పద సందేశాలను ఫిర్యాదు చేయండి',
    bodyEn:
      'Acting fast helps freeze stolen funds. Call the National Cyber Crime Helpline 1930 or file a complaint at cybercrime.gov.in. You can also report spam SMS/calls on Chakshu (sancharsaathi.gov.in).',
    bodyTe:
      'మోసం జరిగితే ఆలస్యం చేయకుండా జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కు కాల్ చేయండి లేదా cybercrime.gov.in లో ఫిర్యాదు చేయండి. అనుమానాస్పద నంబర్లను సంచార్ సాథీ (Chakshu) పోర్టల్‌లో నివేదించండి.',
    doTipEn: 'Save screenshots, sender numbers, and transaction IDs as evidence.',
    doTipTe: 'స్క్రీన్‌షాట్‌లు, పంపినవారి నంబర్లు మరియు లావాదేవీ ఐడీలను భద్రపరుచుకోండి.',
  },
];

export const MYTH_VS_FACT_QUIZ = [
  {
    id: 'q1',
    question: 'Someone sends a QR code to pay you for an old laptop and asks you to enter your UPI PIN to receive the money. What should you do?',
    questionTe: 'మీ పాత ల్యాప్‌టాప్ కొన్నందుకు డబ్బు పంపడానికి ఒకరు QR కోడ్ పంపి, UPI PIN ఎంటర్ చేయమన్నారు. మీరు ఏం చేయాలి?',
    options: [
      { id: 'a', label: 'Enter your UPI PIN quickly so the money credits.' },
      { id: 'b', label: 'Refuse — UPI PIN is only for sending money, never receiving.' },
    ],
    correctId: 'b',
    explanation: 'Entering a UPI PIN always debits money from your account. You never scan a QR code or enter a PIN to receive funds.',
  },
  {
    id: 'q2',
    question: 'An SMS in Telugu says your bank account will be blocked tonight and gives a "bit.ly" link to update KYC. What is the safest action?',
    questionTe: 'ఈరోజు రాత్రి మీ బ్యాంక్ ఖాతా బ్లాక్ అవుతుందని తెలుగు SMS వచ్చి, KYC కోసం bit.ly లింక్ ఇచ్చింది. సురక్షితమైన చర్య ఏమిటి?',
    options: [
      { id: 'a', label: 'Open the link immediately to avoid account blocking.' },
      { id: 'b', label: 'Ignore the link and verify via your official banking app or branch.' },
    ],
    correctId: 'b',
    explanation: 'Shortened URLs and panic deadlines are classic phishing tactics. Always verify independently through an official app or branch.',
  },
  {
    id: 'q3',
    question: 'Our prototype detector gives a message a risk score of 10/100 (LOW RISK). Does that guarantee the message is 100% safe?',
    questionTe: 'ఈ టూల్ ఒక సందేశానికి 10/100 (LOW RISK) స్కోర్ ఇచ్చింది. అంటే ఆ సందేశం 100% సురక్షితం అని ఖచ్చితంగా చెప్పవచ్చా?',
    options: [
      { id: 'a', label: 'No — automated checks can miss new scams; always stay cautious.' },
      { id: 'b', label: 'Yes — 10/100 means it is completely verified and safe.' },
    ],
    correctId: 'a',
    explanation: 'No automated tool—especially a rule-based baseline—can guarantee safety. Attackers constantly invent new wording and social engineering tricks.',
  },
];
