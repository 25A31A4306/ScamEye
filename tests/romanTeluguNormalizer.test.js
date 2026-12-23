import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeRomanTeluguText } from '../src/engine/romanTeluguNormalizer.js';
import { analyzeMessage } from '../src/engine/scamDetector.js';

test('WordFix normalizes Roman Telugu spelling variants and tracks changes', () => {
  const { normalized, appliedChanges } = normalizeRomanTeluguText(
    'mi 0tp vntne pmpndi lkapothe acct blk avtundi'
  );
  assert.ok(normalized.includes('mee'));
  assert.ok(normalized.includes('otp'));
  assert.ok(normalized.includes('ventane'));
  assert.ok(normalized.includes('pampandi'));
  assert.ok(normalized.includes('lekapothe'));
  assert.ok(normalized.includes('account'));
  assert.ok(normalized.includes('block'));
  assert.ok(normalized.includes('avuthundi'));
  assert.ok(appliedChanges.length >= 6);
});

test('WordFix collapses elongated characters without altering URLs or Telugu script', () => {
  const { normalized } = normalizeRomanTeluguText(
    'plzzzz ventaneee click https://sbi-kyc-update.xyz/verifyyyy ఓటీపీ పంపండి'
  );
  assert.ok(normalized.includes('https://sbi-kyc-update.xyz/verifyyyy'), 'URL must remain untouched');
  assert.ok(normalized.includes('ఓటీపీ పంపండి'), 'Telugu Unicode must remain untouched');
  assert.ok(normalized.includes('please'));
  assert.ok(normalized.includes('ventane'));
});

test('analyzeMessage catches unseen informal Roman Telugu & SMS scam spellings', () => {
  const unseenScams = [
    'mi 0tp vntne pmpndi lkapothe ur sbi acct blk avtundi',
    'plzzz ur k.y.c updt cheyndi imm at http://hdfc-updte.xyz',
    'miku 5 lakhs lottery geluchukunaru! dbbulu ravali ante p1n kottndi',
    'sir b@nk vrfy kosam ur c/v/v & aadh4r num snd cheyndi',
  ];
  for (const msg of unseenScams) {
    const res = analyzeMessage(msg);
    assert.ok(
      res.classification === 'SCAM' || res.classification === 'SUSPICIOUS',
      `Missed unseen informal scam: "${msg}" -> ${res.classification} (${res.riskScore})`
    );
    assert.ok(res.appliedNormalizations.length > 0, 'Expected WordFix audit entries');
  }
});

test('analyzeMessage does not over-flag genuine informal Roman Telugu / English chats', () => {
  const unseenSafe = [
    'anna nenu intiki vachanu, repu morning college ki kaluddam',
    'plzz send exam syllabus notes msg fr tomorrow class',
    '482910 is ur otp. never shr otp with anyone',
    'భద్రతా సూచన: మీ OTP ఎవరికీ చెప్పకండి మరియు లింక్ క్లిక్ చేయకండి.',
  ];
  for (const msg of unseenSafe) {
    const res = analyzeMessage(msg);
    assert.equal(
      res.classification,
      'SAFE',
      `False positive on unseen safe message: "${msg}" -> ${res.classification} (${res.riskScore})`
    );
  }
});
