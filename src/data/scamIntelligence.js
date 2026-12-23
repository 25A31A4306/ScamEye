export const SCAM_CATEGORIES = [
  {
    id: 'otp_theft',
    name: 'OTP Scams',
    teluguName: 'OTP మోసాలు',
    severity: 'CRITICAL',
    icon: 'KeyRound',
    accent: 'rose',
    description:
      'Attackers pose as bank staff, delivery agents, or support executives to trick victims into sharing a One-Time Password (OTP) that authorizes logins or money transfers.',
    teluguDescription:
      'బ్యాంక్ సిబ్బంది, డెలివరీ ఏజెంట్ లేదా కస్టమర్ కేర్ పేరుతో నటిస్తూ మీ ఫోన్‌కు వచ్చే OTP నంబర్‌ను చెప్పమని మోసగాళ్లు అడుగుతారు.',
    warningSigns: [
      'Urgent requests like "OTP ventane pampandi" or "share code to cancel transaction".',
      'Threats that your bank account, card, or wallet will be blocked immediately.',
      'Calls or messages claiming you will receive money or cashback after sharing an OTP.',
    ],
    teluguSigns: [
      '“వెంటనే OTP పంపండి” లేదా “లావాదేవీ రద్దు చేయడానికి కోడ్ చెప్పండి” అని అడగడం.',
      'OTP చెప్పకపోతే ఖాతా బ్లాక్ అవుతుందని భయపెట్టడం.',
    ],
    sampleLure:
      'Sir mee SBI account verify avvali, meeku vachina OTP ventane pampandi lekapothe block chestham.',
    protectionTip:
      'No genuine bank, RBI, police, or support agent will ever ask you for an OTP.',
  },
  {
    id: 'upi_fraud',
    name: 'UPI Scams',
    teluguName: 'UPI మోసాలు',
    severity: 'CRITICAL',
    icon: 'SmartphoneNfc',
    accent: 'orange',
    description:
      'Fraudsters misuse UPI collect requests, fake QR codes, and cashback lures. Remember the golden rule: entering your UPI PIN always sends money out—never receives it.',
    teluguDescription:
      'నకిలీ QR కోడ్‌లు, కలెక్ట్ రిక్వెస్ట్‌లు మరియు క్యాష్‌బ్యాక్ ఆశ చూపి మీ ఖాతా నుండి డబ్బులు దొంగిలించే ప్రయత్నం చేస్తారు.',
    warningSigns: [
      'Claims that scanning a QR code or entering a UPI PIN will credit money to your account.',
      'Unexpected "collect requests" disguised as marketplace payments or refunds.',
      'Requests to pay an advance GST, processing, or release fee via UPI.',
    ],
    teluguSigns: [
      'డబ్బులు రావడానికి QR కోడ్ స్కాన్ చేయాలని లేదా UPI PIN ఎంటర్ చేయాలని చెప్పడం.',
      'తెలియని వ్యక్తులు పంపిన కలెక్ట్ రిక్వెస్ట్‌ను అప్రూవ్ చేయమని కోరడం.',
    ],
    sampleLure:
      'అభినందనలు! ₹5,000 క్యాష్‌బ్యాక్ రావడానికి ఈ QR కోడ్ స్కాన్ చేసి మీ UPI పిన్ నమోదు చేయండి.',
    protectionTip:
      'Never enter your UPI PIN or scan a QR code to receive money or refunds.',
  },
  {
    id: 'fake_bank_alert',
    name: 'Fake Banking Messages',
    teluguName: 'నకిలీ బ్యాంక్ హెచ్చరికలు',
    severity: 'HIGH',
    icon: 'Landmark',
    accent: 'amber',
    description:
      'Spoofed SMS or WhatsApp alerts pretend to come from major banks or electricity boards, warning of account freezing, unauthorized transactions, or service disconnection.',
    teluguDescription:
      'ప్రముఖ బ్యాంకులు లేదా విద్యుత్ శాఖ పేరుతో నకిలీ సందేశాలు పంపి ఖాతా బ్లాక్ లేదా కరెంట్ కట్ అవుతుందని భయపెడతారు.',
    warningSigns: [
      'Messages sent from ordinary 10-digit mobile numbers instead of official bank sender IDs.',
      'Extreme deadlines like "tonight at 9 PM" or "within 2 hours".',
      'Direct instructions to call an unknown mobile number or open an unofficial link.',
    ],
    teluguSigns: [
      'అధికారిక బ్యాంక్ ఐడీ బదులు సాధారణ మొబైల్ నంబర్ నుండి సందేశం రావడం.',
      '“ఈరోజు రాత్రిలోపు బ్లాక్ అవుతుంది” వంటి తక్షణ హెచ్చరికలు.',
    ],
    sampleLure:
      'మీ HDFC ఖాతా ఈరోజు రాత్రిలోపు నిలిపివేయబడుతుంది. వెంటనే మా అధికారికి కాల్ చేయండి.',
    protectionTip:
      'Verify any bank or utility alert only through the official app or printed bill helpline.',
  },
  {
    id: 'kyc_scam',
    name: 'KYC Update Fraud',
    teluguName: 'KYC అప్‌డేట్ మోసం',
    severity: 'HIGH',
    icon: 'FileBadge2',
    accent: 'yellow',
    description:
      'Scammers claim your bank, wallet, PAN, Aadhaar, or SIM KYC has expired and push you to a fake website or malicious app that steals your login credentials.',
    teluguDescription:
      'మీ బ్యాంక్, సిమ్, PAN లేదా ఆధార్ KYC గడువు ముగిసిందని నకిలీ వెబ్‌సైట్ లింక్‌లు పంపి వ్యక్తిగత వివరాలను దొంగిలిస్తారు.',
    warningSigns: [
      'Links containing misspelled bank names or suspicious TLDs (.xyz, .top, .click, .shop).',
      'Shortened links (bit.ly, tinyurl) asking you to update PAN/Aadhaar/KYC.',
      'Pressure to install a "KYC update" APK file sent over WhatsApp.',
    ],
    teluguSigns: [
      'అనధికారిక లేదా చిన్న లింక్‌ల ద్వారా KYC అప్‌డేట్ చేయమని ఒత్తిడి చేయడం.',
      'వాట్సాప్ ద్వారా APK ఫైల్ పంపి ఇన్‌స్టాల్ చేయమని చెప్పడం.',
    ],
    sampleLure:
      'Mee SBI account KYC expire ayindi. Link pai click chesi update cheyandi: https://sbi-update-kyc.xyz',
    protectionTip:
      'Complete KYC only via an official bank branch or verified banking application.',
  },
  {
    id: 'lottery_prize',
    name: 'Lottery & Prize Fraud',
    teluguName: 'లాటరీ & బహుమతి మోసాలు',
    severity: 'HIGH',
    icon: 'Gift',
    accent: 'purple',
    description:
      'Messages falsely congratulate you on winning a lucky draw, KBC prize, bumper jackpot, or free smartphone—then demand advance "processing" or "tax" fees.',
    teluguDescription:
      'మీరు పాల్గొనని లాటరీ, KBC లేదా లక్కీ డ్రాలో లక్షల రూపాయల బహుమతి గెలుచుకున్నారని చెప్పి ముందుగా ఫీజులు వసూలు చేస్తారు.',
    warningSigns: [
      'Winning a lottery or contest you never entered.',
      'Requests for registration, courier, GST, or clearance fees before releasing the prize.',
      'Voice messages or forwarded WhatsApp graphics featuring celebrity logos.',
    ],
    teluguSigns: [
      'మీరు పాల్గొనని పోటీలో పెద్ద నగదు బహుమతి గెలుచుకున్నారని చెప్పడం.',
      'బహుమతి విడుదల కోసం ముందస్తు ప్రాసెసింగ్ ఫీజు అడగడం.',
    ],
    sampleLure:
      'Meeru lucky draw lo 5 lakshalu geluchukunnaru! Mundu Rs.1999 registration fee pampandi.',
    protectionTip:
      'Never pay money to claim a prize. Genuine prizes never require advance fees.',
  },
  {
    id: 'phishing_url',
    name: 'Phishing URLs',
    teluguName: 'ఫిషింగ్ లింకులు',
    severity: 'CRITICAL',
    icon: 'Link2Off',
    accent: 'pink',
    description:
      'Deceptive web addresses imitate banks, government portals, courier firms, or reward pages to harvest passwords, card numbers, and OTPs—or install malware.',
    teluguDescription:
      'అసలు బ్యాంక్ లేదా ప్రభుత్వ వెబ్‌సైట్‌లా కనిపించే నకిలీ లింక్‌లను పంపి మీ లాగిన్ వివరాలు మరియు పాస్‌వర్డ్‌లను దొంగిలిస్తారు.',
    warningSigns: [
      'Brand names combined with hyphens and cheap domains (e.g., hdfc-verify-now.click).',
      'Raw IP addresses (http://192.x.x.x) or shortened URLs masking the true destination.',
      'Direct download links ending in .apk files.',
    ],
    teluguSigns: [
      'బ్యాంక్ పేరుతో అసాధారణమైన వెబ్ చిరునామాలు (.xyz, .top, .click) ఉండటం.',
      'లింక్ ఎక్కడికి వెళ్తుందో దాచే షార్ట్ లింకులు (bit.ly) ఉండటం.',
    ],
    sampleLure:
      'Last warning! మీ PAN card link చేయండి today only: https://pan-aadhaar-update.shop',
    protectionTip:
      'Type official bank or government URLs directly into your browser instead of clicking SMS links.',
  },
  {
    id: 'fake_job',
    name: 'Fake Job & Task Offers',
    teluguName: 'నకిలీ ఉద్యోగ ఆఫర్లు',
    severity: 'MEDIUM',
    icon: 'BriefcaseBusiness',
    accent: 'sky',
    description:
      'Fraudsters advertise unrealistic daily pay for liking YouTube videos, rating hotels, or completing Telegram/WhatsApp tasks—later locking victims into prepaid "investment" traps.',
    teluguDescription:
      'వీడియోలు లైక్ చేయడం లేదా సులభమైన ఆన్‌లైన్ పనుల ద్వారా రోజుకు వేలాది రూపాయలు సంపాదించవచ్చని ఆశ చూపి చివరికి పెద్ద మొత్తంలో డబ్బు లాగుతారు.',
    warningSigns: [
      'High daily earnings (₹2,000–₹5,000/day) with no experience or interview required.',
      'Immediate redirection to Telegram channels or unknown WhatsApp groups.',
      'Requests for a "joining fee", "security deposit", or prepaid task recharge.',
    ],
    teluguSigns: [
      'అనుభవం లేకుండా రోజుకు ₹3,000–₹5,000 సంపాదించవచ్చని ఆశ చూపడం.',
      'చేరడానికి రిజిస్ట్రేషన్ ఫీజు లేదా డిపాజిట్ చెల్లించాలని అడగడం.',
    ],
    sampleLure:
      'Intlo undi roju Rs.4000 sampadinchandi! Simple part-time job telegram task. WhatsApp cheyandi.',
    protectionTip:
      'Legitimate employers never ask candidates to pay money for tasks, registration, or offers.',
  },
  {
    id: 'identity_theft',
    name: 'Identity Theft & Remote Access',
    teluguName: 'గుర్తింపు చోరీ & రిమోట్ యాక్సెస్',
    severity: 'CRITICAL',
    icon: 'ShieldOff',
    accent: 'red',
    description:
      'Attackers request sensitive IDs (Aadhaar, PAN, card CVV) or trick victims into installing screen-sharing apps like AnyDesk/QuickSupport to watch OTPs and drain accounts live.',
    teluguDescription:
      'ఆధార్, PAN, CVV వివరాలు అడుగుతారు లేదా AnyDesk, QuickSupport వంటి స్క్రీన్-షేరింగ్ యాప్‌లను ఇన్‌స్టాల్ చేయించి మీ ఫోన్‌ను నియంత్రణలోకి తీసుకుంటారు.',
    warningSigns: [
      'Instructions to download AnyDesk, TeamViewer, QuickSupport, or RustDesk for "bank support".',
      'Requests to send photos of Aadhaar, PAN, debit card front/back, or CVV.',
      'Impersonation of police/CBI threatening "digital arrest" unless you stay on a video call.',
    ],
    teluguSigns: [
      'AnyDesk లేదా QuickSupport యాప్ డౌన్‌లోడ్ చేసి స్క్రీన్ షేర్ చేయమని అడగడం.',
      'ఆధార్, PAN, కార్డ్ నంబర్ మరియు CVV వివరాలు పంపమని కోరడం.',
    ],
    sampleLure:
      'సమస్య పరిష్కారం కోసం AnyDesk యాప్ డౌన్‌లోడ్ చేసి స్క్రీన్ షేర్ చేయండి మరియు మీ OTP చెప్పండి.',
    protectionTip:
      'Never install remote access apps on a stranger’s instruction and never share card CVV or ID copies over chat.',
  },
];
