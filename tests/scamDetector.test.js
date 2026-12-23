import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeMessage,
  detectLanguage,
  extractScamIndicators,
  calculateRiskScore,
  classifyMessage,
  generateExplanation,
  analyzeMessage,
} from '../src/engine/scamDetector.js';
import { SAMPLE_MESSAGES } from '../src/data/sampleMessages.js';

test('dataset meets minimum size and language diversity requirements', () => {
  assert.ok(SAMPLE_MESSAGES.length >= 30, 'Dataset must contain at least 30 messages');
  const teCount = SAMPLE_MESSAGES.filter((m) => m.languageGroup === 'Telugu').length;
  const rtCount = SAMPLE_MESSAGES.filter((m) => m.languageGroup === 'Roman Telugu').length;
  const cmCount = SAMPLE_MESSAGES.filter((m) => m.languageGroup === 'Telugu-English').length;
  const safeCount = SAMPLE_MESSAGES.filter((m) => m.expectedClassification === 'SAFE').length;

  assert.ok(teCount >= 10, `Expected >= 10 Telugu samples, got ${teCount}`);
  assert.ok(rtCount >= 10, `Expected >= 10 Roman Telugu samples, got ${rtCount}`);
  assert.ok(cmCount >= 5, `Expected >= 5 code-mixed samples, got ${cmCount}`);
  assert.ok(safeCount >= 5, `Expected >= 5 safe samples, got ${safeCount}`);
});

test('normalizeMessage strips zero-width characters and extracts URLs', () => {
  const obfuscated = 'Urgent!\u200B\u200C Your O\u200BTP verify at http://sbi-kyc.xyz.';
  const norm = normalizeMessage(obfuscated);
  assert.equal(norm.zeroWidthRemoved, 3);
  assert.ok(!norm.cleaned.includes('\u200B'));
  assert.deepEqual(norm.urls, ['http://sbi-kyc.xyz']);
});

test('detectLanguage identifies Telugu, Roman Telugu, Code-Mixed, and English', () => {
  assert.equal(detectLanguage('నమస్కారం రాము, రేపు కాలేజీలో కలుద్దాం').code, 'Telugu');
  assert.equal(detectLanguage('Mee OTP ventane pampandi lekapothe account block').code, 'Roman Telugu');
  assert.equal(
    detectLanguage('Dear customer, మీ SBI account నుండి transaction జరిగింది, share OTP').code,
    'Telugu-English'
  );
  assert.equal(
    detectLanguage('Your meeting is scheduled tomorrow at 10 AM in room 204.').code,
    'English'
  );
});

test('classifyMessage enforces prototype thresholds accurately', () => {
  assert.equal(classifyMessage(0), 'SAFE');
  assert.equal(classifyMessage(29), 'SAFE');
  assert.equal(classifyMessage(30), 'SUSPICIOUS');
  assert.equal(classifyMessage(59), 'SUSPICIOUS');
  assert.equal(classifyMessage(60), 'SCAM');
  assert.equal(classifyMessage(100), 'SCAM');
});

test('analyzeMessage returns required schema and honest non-AI disclosure', () => {
  const result = analyzeMessage('Share your OTP immediately to avoid account block: https://bit.ly/fake');
  assert.equal(typeof result.riskScore, 'number');
  assert.ok(result.riskScore >= 0 && result.riskScore <= 100);
  assert.ok(['SAFE', 'SUSPICIOUS', 'SCAM'].includes(result.classification));
  assert.equal(typeof result.language, 'string');
  assert.ok(Array.isArray(result.detectedIndicators));
  assert.equal(typeof result.explanation, 'string');
  assert.equal(typeof result.recommendation, 'string');
  assert.equal(result.modelInfo.isTrainedAI, false);
});

test('empty input is handled safely without errors', () => {
  const result = analyzeMessage('   ');
  assert.equal(result.riskScore, 0);
  assert.equal(result.classification, 'SAFE');
  assert.equal(result.language, 'Unknown');
});

test('obfuscated keywords (0tp, k.y.c, up1) and zero-width tricks are caught', () => {
  const result = analyzeMessage(
    'Your k.y.c\u200B\u200C expired. Share 0tp and up1 p1n now at http://sbi-update.xyz'
  );
  assert.equal(result.classification, 'SCAM');
  assert.ok(result.riskScore >= 60, `Expected high risk score, got ${result.riskScore}`);
});

test('all synthetic legitimate messages are classified SAFE (no false positives)', () => {
  const safeSamples = SAMPLE_MESSAGES.filter((m) => m.expectedClassification === 'SAFE');
  for (const sample of safeSamples) {
    const res = analyzeMessage(sample.message);
    assert.equal(
      res.classification,
      'SAFE',
      `False positive on ${sample.id} (${sample.title}): got ${res.classification} (${res.riskScore}) — indicators: ${res.detectedIndicators.map((i) => i.id).join(', ')}`
    );
  }
});

test('all synthetic scam messages are flagged as SCAM or SUSPICIOUS (zero missed threats)', () => {
  const threatSamples = SAMPLE_MESSAGES.filter((m) => m.expectedClassification !== 'SAFE');
  for (const sample of threatSamples) {
    const res = analyzeMessage(sample.message);
    assert.ok(
      res.classification === 'SCAM' || res.classification === 'SUSPICIOUS',
      `Missed threat on ${sample.id} (${sample.title}): got ${res.classification} (${res.riskScore})`
    );
    if (sample.expectedClassification === 'SCAM') {
      assert.equal(
        res.classification,
        'SCAM',
        `Under-scored SCAM on ${sample.id} (${sample.title}): got ${res.classification} (${res.riskScore}) — indicators: ${res.detectedIndicators.map((i) => i.id).join(', ')}`
      );
    }
  }
});

test('solo benign mentions do not falsely inflate risk score', () => {
  const norm = normalizeMessage('I went to SBI branch today to update my address.');
  const extracted = extractScamIndicators(norm);
  const score = calculateRiskScore(extracted.indicators, extracted);
  assert.ok(score < 30, `Expected low risk for harmless mention, got ${score}`);
});

test('generateExplanation avoids claiming absolute safety', () => {
  const { explanation, recommendation } = generateExplanation({
    riskScore: 0,
    classification: 'SAFE',
    language: { label: 'English', teluguLabel: 'ఇంగ్లీష్' },
    indicators: [],
    categories: [],
    benignSignals: [],
  });
  assert.match(explanation, /cannot guarantee/i);
  assert.match(recommendation, /not guaranteed safe/i);
});
