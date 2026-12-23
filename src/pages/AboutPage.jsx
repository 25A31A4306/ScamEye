import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  Rocket,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

const ARCHITECTURE_STEPS = [
  {
    step: '01',
    title: 'Input Normalization',
    detail: 'Unicode NFC, zero-width stripping, de-obfuscation (0tp, k.y.c, up1), URL extraction.',
  },
  {
    step: '02',
    title: 'Language Detection',
    detail: 'Telugu Unicode ratio, Roman Telugu vocabulary markers & code-mix analysis.',
  },
  {
    step: '03',
    title: 'Indicator Extraction',
    detail: 'Weighted multilingual rules, URL heuristics, APK checks & benign-context signals.',
  },
  {
    step: '04',
    title: 'Contextual Scoring',
    detail: 'Diminishing category returns + synergy bonuses + careful advisory dampening (0–100).',
  },
  {
    step: '05',
    title: 'Explainable Output',
    detail: 'Classification, highlighted phrases, EN/TE explanations & safety actions.',
  },
];

const TECH_STACK = [
  { name: 'React 18 + Vite', role: 'Fast component-driven SPA & optimized production build' },
  { name: 'Tailwind CSS', role: 'Warm light & nude palette with high-contrast espresso accents' },
  { name: 'Lucide React', role: 'Consistent accessible vector iconography' },
  { name: 'Modular JS Engine', role: 'Client-side zero-latency explainable scam detector' },
  { name: 'LocalStorage + PWA', role: 'Private history, language preference & installable app' },
  { name: 'Node Test Runner', role: 'Automated validation on 36 multilingual synthetic cases' },
  { name: 'Firebase Hosting', role: 'Static global CDN deployment without localhost dependency' },
];

const LIMITATIONS = [
  'Current detector is an explainable hybrid rule-based baseline—it does NOT contain a trained ML/AI model or validated real-world accuracy metrics.',
  'Risk thresholds (0–29 Safe, 30–59 Suspicious, 60–100 Scam) are initial prototype values, not statistically validated boundaries.',
  'Novel phishing phrasings, heavily misspelled slang, images/screenshots (OCR), and voice notes are not yet covered.',
  'URL inspection uses static heuristics (shorteners, TLDs, brand lookalikes) without live threat-intelligence lookups.',
  'Analysis history and UI language preference are stored locally in the browser and are not synced across devices.',
];

const ROADMAP = [
  {
    phase: 'Phase 1 (Current)',
    title: 'ScamEYE Accessible Baseline',
    desc: 'Bilingual (EN/TE) light-theme web app with Telugu/Roman Telugu/code-mixed rule engine and 36-case automated test suite.',
    status: 'Completed',
  },
  {
    phase: 'Phase 2',
    title: 'FastAPI + Multilingual Transformer',
    desc: 'Connect a Python FastAPI service running fine-tuned MuRIL / IndicBERT / XLM-RoBERTa models behind the existing output schema.',
    status: 'Planned',
  },
  {
    phase: 'Phase 3',
    title: 'OCR & Voice Scam Detection',
    desc: 'Support screenshot scanning (Telugu OCR) and voice-note transcription for WhatsApp audio scams.',
    status: 'Planned',
  },
  {
    phase: 'Phase 4',
    title: 'Community Threat Evaluation',
    desc: 'Collect consented anonymized scam reports to build a real benchmark dataset and calibrate thresholds with precision/recall curves.',
    status: 'Future',
  },
];

export default function AboutPage() {
  const { t, isTe } = useLanguage();
  const ab = t.about;

  return (
    <div className="space-y-6">
      <section className="nude-card space-y-4 bg-gradient-to-br from-white to-ivory-100 p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sand-300 bg-ivory-100 px-3.5 py-1 text-xs font-bold text-espresso-800">
          <Target className="h-4 w-4 text-sand-600" aria-hidden="true" />
          <span>{ab.badge}</span>
        </div>
        <h2 className={`text-2xl font-extrabold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
          {ab.title}
        </h2>
        <p className={`max-w-3xl text-sm leading-relaxed text-espresso-700 sm:text-base ${isTe ? 'font-telugu' : ''}`}>
          {ab.description}
        </p>
        <p className={`text-sm font-semibold text-sand-600 ${isTe ? 'font-telugu' : ''}`}>
          {ab.goalNote}
        </p>
      </section>

      <section className="nude-card space-y-5 p-6">
        <div className="flex items-center gap-2.5">
          <Layers className="h-5 w-5 text-sand-600" aria-hidden="true" />
          <div>
            <h3 className={`text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {ab.archTitle}
            </h3>
            <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
              {ab.archSub}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          {ARCHITECTURE_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className="relative space-y-1.5 rounded-xl border border-sand-200 bg-ivory-50 p-4"
            >
              <span className="font-mono text-xs font-extrabold text-sand-600">
                STEP {item.step}
              </span>
              <h4 className="text-sm font-bold text-espresso-950">{item.title}</h4>
              <p className="text-xs leading-relaxed text-espresso-600">{item.detail}</p>
              {idx < ARCHITECTURE_STEPS.length - 1 && (
                <ArrowRight
                  className="absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full border border-sand-200 bg-white p-0.5 text-espresso-900 md:block"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="nude-card space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-sand-600" aria-hidden="true" />
            <h3 className={`text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {ab.stackTitle}
            </h3>
          </div>
          <ul className="divide-y divide-sand-200">
            {TECH_STACK.map((item) => (
              <li
                key={item.name}
                className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span className="font-mono text-xs font-bold text-espresso-950">{item.name}</span>
                <span className="text-xs text-espresso-600 sm:text-right">{item.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="nude-card border-warn-border bg-warn-bg/40 space-y-4 p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warn-text" aria-hidden="true" />
            <h3 className={`text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {ab.limitTitle}
            </h3>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-espresso-800">
            {LIMITATIONS.map((lim) => (
              <li key={lim} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-warn-solid" aria-hidden="true" />
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="nude-card space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Rocket className="h-5 w-5 text-sand-600" aria-hidden="true" />
          <h3 className={`text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {ab.roadmapTitle}
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {ROADMAP.map((stage) => (
            <div key={stage.phase} className="space-y-2 rounded-xl border border-sand-200 bg-ivory-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sand-600">{stage.phase}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    stage.status === 'Completed'
                      ? 'bg-safe-bg text-safe-text'
                      : 'bg-ivory-200 text-espresso-700'
                  }`}
                >
                  {stage.status}
                </span>
              </div>
              <h4 className="text-sm font-bold text-espresso-950">{stage.title}</h4>
              <p className="text-xs leading-relaxed text-espresso-600">{stage.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center gap-3 rounded-2xl border border-safe-border bg-safe-bg px-5 py-4 text-sm text-safe-text">
        <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className={isTe ? 'font-telugu' : ''}>
          <strong>{ab.privacyTitle}</strong> {ab.privacyBody}
        </span>
      </section>
    </div>
  );
}
