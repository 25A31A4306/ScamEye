/**
 * Curated synthetic multilingual dataset for testing and demo evaluation.
 * All phone numbers, URLs, and names are strictly fictional / non-functional.
 *
 * Breakdown:
 * - 10 Telugu Unicode messages (scam / suspicious)
 * - 10 Roman Telugu messages (scam / suspicious)
 * - 6 Telugu-English code-mixed messages (scam / suspicious)
 * - 10 Legitimate / harmless edge-case messages across languages
 * Total: 36 synthetic messages
 */

export const SAMPLE_MESSAGES = [
  // ================= 10 TELUGU UNICODE =================
  {
    id: 'te-01',
    title: 'SBI OTP Theft Alert',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'OTP Scam',
    message:
      'అత్యవసర హెచ్చరిక: మీ SBI బ్యాంక్ ఖాతా ఈరోజు రాత్రిలోపు బ్లాక్ చేయబడుతుంది. వెంటనే మీకు వచ్చిన ఓటీపీ నంబర్‌ను మాకు పంపండి లేదా http://sbi-kyc-verify.xyz లో అప్‌డేట్ చేయండి.',
  },
  {
    id: 'te-02',
    title: 'UPI Cashback QR Trick',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'UPI Fraud',
    message:
      'అభినందనలు! మీకు ₹5,000 క్యాష్‌బ్యాక్ వచ్చింది. డబ్బులు మీ ఖాతాలో రావడానికి వెంటనే ఈ QR కోడ్ స్కాన్ చేసి మీ UPI పిన్ నమోదు చేయండి.',
  },
  {
    id: 'te-03',
    title: 'KYC Expiry Threat',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'KYC Scam',
    message:
      'మీ కేవైసీ (KYC) గడువు ముగిసింది. 24 గంటల్లో అప్‌డేట్ చేయకపోతే మీ అకౌంట్ నిలిపివేయబడుతుంది. ఇప్పుడే ఈ లింక్‌పై క్లిక్ చేయండి: https://bit.ly/3fakekyc',
  },
  {
    id: 'te-04',
    title: 'KBC Lottery Prize Scam',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'Lottery Scam',
    message:
      'అభినందనలు! మీరు కేబీసీ లక్కీ డ్రా ద్వారా ₹25 లక్షల బహుమతి గెలుచుకున్నారు. బహుమతి పొందడానికి ₹2,500 ప్రాసెసింగ్ ఫీజు చెల్లించండి. వెంటనే వాట్సాప్ చేయండి.',
  },
  {
    id: 'te-05',
    title: 'Electricity Power Cut Alert',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'Fake Bank Alert',
    message:
      'ప్రియమైన వినియోగదారుడా, గత నెల బిల్లు అప్‌డేట్ కానందున ఈరోజు రాత్రిలోపు మీ విద్యుత్ కనెక్షన్ కట్ చేయబడుతుంది. తక్షణమే మా అధికారికి కాల్ చేయండి.',
  },
  {
    id: 'te-06',
    title: 'AnyDesk Support Scam',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'Identity Theft',
    message:
      'మీ బ్యాంక్ ఖాతా సురక్షితం కాదు. సమస్య పరిష్కారం కోసం వెంటనే AnyDesk యాప్ డౌన్‌లోడ్ చేసి స్క్రీన్ షేర్ చేయండి మరియు మీ OTP చెప్పండి.',
  },
  {
    id: 'te-07',
    title: 'Aadhaar & PAN Harvest',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'Identity Theft',
    message:
      'మీ ఆధార్ మరియు పాన్ కార్డ్ నంబర్ వివరాలు వెంటనే ఈ నంబర్‌కు పంపండి. లేకపోతే మీ ఖాతా రద్దు చేయబడుతుంది.',
  },
  {
    id: 'te-08',
    title: 'Work From Home Task Scam',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'Fake Job Offer',
    message:
      'ఇంట్లో ఉండి రోజుకు ₹3,000 సంపాదించండి! యూట్యూబ్ వీడియోలు లైక్ చేసి సంపాదించవచ్చు. చేరడానికి ఇప్పుడే వాట్సాప్ చేయండి మరియు రిజిస్ట్రేషన్ ఫీజు చెల్లించండి.',
  },
  {
    id: 'te-09',
    title: 'Police Digital Arrest Threat',
    languageGroup: 'Telugu',
    expectedClassification: 'SUSPICIOUS',
    category: 'Impersonation / Threat',
    message:
      'సీబీఐ మరియు పోలీసు శాఖ నుండి చివరి హెచ్చరిక: మీ పేరుపై పార్సిల్ కేసు నమోదైంది. డిజిటల్ అరెస్ట్ తప్పించుకోవడానికి వెంటనే సంప్రదించండి.',
  },
  {
    id: 'te-10',
    title: 'Fake SIM Block Warning',
    languageGroup: 'Telugu',
    expectedClassification: 'SCAM',
    category: 'KYC Scam',
    message:
      'మీ సిమ్ కార్డ్ ఈరోజే బ్లాక్ అవుతుంది. ఆధార్ ద్వారా కేవైసీ పూర్తి చేయండి మరియు వెంటనే లింక్‌పై క్లిక్ చేయండి: http://airtel-sim-kyc.top',
  },

  // ================= 10 ROMAN TELUGU =================
  {
    id: 'rt-01',
    title: 'OTP Demand in Roman Telugu',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'OTP Scam',
    message:
      'Sir mee bank account verify avvali, meeku vachina OTP ventane pampandi lekapothe account block chestham.',
  },
  {
    id: 'rt-02',
    title: 'UPI PIN Cashback Trick',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'UPI Fraud',
    message:
      'Meeku Rs.2500 cashback vachindi! Dabbulu bank lo ravadaniki PhonePe QR code scan chesi mee UPI PIN enter cheyandi.',
  },
  {
    id: 'rt-03',
    title: 'KYC Block Threat',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'KYC Scam',
    message:
      'Mee SBI account KYC expire ayindi. Ee roju ratre block avuthundi. Ventane link pai click chesi update cheyandi: https://sbi-update-kyc.xyz',
  },
  {
    id: 'rt-04',
    title: 'Lottery Win Roman Telugu',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'Lottery Scam',
    message:
      'Meeru lucky draw lo 5 lakshalu geluchukunnaru! Bahumati teesukodaniki mundu Rs.1999 registration fee pampandi.',
  },
  {
    id: 'rt-05',
    title: 'Remote App Call Scam',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'Identity Theft',
    message:
      'Mee refund problem solve cheyali ante ventane QuickSupport leda AnyDesk app install chesi mee code cheppandi.',
  },
  {
    id: 'rt-06',
    title: 'Part-Time Job Roman Telugu',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'Fake Job Offer',
    message:
      'Intlo undi roju Rs.4000 sampadinchandi! Simple part-time job telegram task. Joining kosam WhatsApp cheyandi https://bit.ly/joboffer99',
  },
  {
    id: 'rt-07',
    title: 'Fake Account Freeze Notice',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'Fake Bank Alert',
    message:
      'Mee HDFC khata bandh chesthunnam. Tvaraga PAN card number mariyu OTP details pampinchandi.',
  },
  {
    id: 'rt-08',
    title: 'Fake Current Disconnection',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SUSPICIOUS',
    category: 'Fake Bank Alert',
    message:
      'Mee intlo current bill kattaledu. Ee roju night 9 gantallo power cut chestham. Ventane ee number ki call cheyandi.',
  },
  {
    id: 'rt-09',
    title: 'UPI Money Request Lure',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'UPI Fraud',
    message:
      'Meeku Rs.15000 reward vastundi. Dabbulu pondadaniki aa collect request approve cheyandi mariyu PIN kottandi.',
  },
  {
    id: 'rt-10',
    title: 'Card Details Phishing',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SCAM',
    category: 'Identity Theft',
    message:
      'Mee debit card block kakunda undali ante card number, expiry date mariyu CVV ventane reply cheyandi.',
  },

  // ================= 6 TELUGU-ENGLISH CODE-MIXED =================
  {
    id: 'cm-01',
    title: 'Mixed Script Bank KYC Phish',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SCAM',
    category: 'KYC Scam',
    message:
      'మీ HDFC account KYC pending lo undi. Immediate గా update cheyakapothe account block అవుతుంది. Click here: https://hdfc-verify-now.click',
  },
  {
    id: 'cm-02',
    title: 'Mixed OTP Bank Impersonation',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SCAM',
    category: 'OTP Scam',
    message:
      'Dear customer, మీ SBI account నుండి suspicious transaction జరిగింది. Cancel చేయడానికి your OTP share cheyandi right now.',
  },
  {
    id: 'cm-03',
    title: 'Mixed Prize Cashback Scam',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SCAM',
    category: 'Lottery Scam',
    message:
      'Congratulations! Meeru Rs.50,000 Paytm cashback win ayyaru. Claim చేయడానికి processing fee Rs.999 send cheyandi: https://tinyurl.com/fakewin',
  },
  {
    id: 'cm-04',
    title: 'Mixed APK Download Attack',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SCAM',
    category: 'Identity Theft',
    message:
      'Your PM Kisan subsidy ready గా ఉంది. Download KisanRewards.apk file మరియు submit your bank details & OTP immediately.',
  },
  {
    id: 'cm-05',
    title: 'Mixed Job Offer Lure',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SUSPICIOUS',
    category: 'Fake Job Offer',
    message:
      'Urgent part-time job! Work from home చేసి daily Rs.2,500 earn cheyandi. No experience needed. Contact on WhatsApp now.',
  },
  {
    id: 'cm-06',
    title: 'Mixed Shortened Link Warning',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SCAM',
    category: 'Phishing URL',
    message:
      'Last warning! మీ PAN card link చేయండి today only లేకపోతే ₹10,000 penalty paduthundi. Open this link: https://pan-aadhaar-update.shop',
  },

  // ================= 10 LEGITIMATE / EDGE CASES =================
  {
    id: 'safe-01',
    title: 'Standard Bank OTP Advisory (EN)',
    languageGroup: 'English',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      '482910 is your OTP for login to your SBI account. Valid for 5 minutes. Never share this OTP with anyone including bank staff.',
  },
  {
    id: 'safe-02',
    title: 'Normal Credit Alert (EN)',
    languageGroup: 'English',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Your A/c XX4321 has been credited with INR 12,500.00 on 22-Dec-26. Available balance is INR 24,810.40. Visit https://www.sbi.co.in for statement.',
  },
  {
    id: 'safe-03',
    title: 'Friendly Telugu Conversation',
    languageGroup: 'Telugu',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'నమస్కారం రాము! రేపు ఉదయం కాలేజీలో కలుద్దాం. నిన్న చెప్పిన డేటా స్ట్రక్చర్స్ నోట్స్ నాకు తీసుకురా. ధన్యవాదాలు.',
  },
  {
    id: 'safe-04',
    title: 'Telugu Security Awareness Tip',
    languageGroup: 'Telugu',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'భద్రతా సూచన: మీ బ్యాంక్ OTP లేదా UPI పిన్ నంబర్‌ను ఎవరికీ చెప్పకండి. తెలియని లింక్‌లను క్లిక్ చేయకండి.',
  },
  {
    id: 'safe-05',
    title: 'Roman Telugu Casual Chat',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Anna, nenu intiki vachanu. Repu morning class ki kaluddam, evening lunch tarvata notes pampu sare na.',
  },
  {
    id: 'safe-06',
    title: 'Harmless "Scam" Word Warning',
    languageGroup: 'Roman Telugu',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Jagrathaga undandi friends, aa lottery message fake message. Evvariki OTP share cheyakandi, link click cheyakandi.',
  },
  {
    id: 'safe-07',
    title: 'Legitimate Class Meeting Link',
    languageGroup: 'English',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Hello team, tomorrow hackathon project review meeting is at 10:30 AM. Please bring the architecture slides and test report.',
  },
  {
    id: 'safe-08',
    title: 'Harmless "Bank" Mention',
    languageGroup: 'Telugu-English',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Nenu ee roju evening bank ki velli passbook print cheyinchukunna. Tarvata coffee shop lo kaluddam.',
  },
  {
    id: 'safe-09',
    title: 'Official Gov Helpline Reminder',
    languageGroup: 'English',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Cyber Safety Advisory: Do not share OTP or PIN with unknown callers. Report online financial fraud promptly at https://cybercrime.gov.in or call 1930.',
  },
  {
    id: 'safe-10',
    title: 'Harmless Job Discussion',
    languageGroup: 'English',
    expectedClassification: 'SAFE',
    category: 'Legitimate',
    message:
      'Congrats on finishing your semester exams! Let us discuss the summer internship syllabus and resume preparation tomorrow.',
  },
];
