import React, { useState } from 'react';
import {
  CheckCircle2,
  Gift,
  HelpCircle,
  KeyRound,
  Landmark,
  Link2Off,
  PhoneCall,
  SmartphoneNfc,
  XCircle,
} from 'lucide-react';
import { AWARENESS_RULES, MYTH_VS_FACT_QUIZ } from '../data/awarenessContent.js';
import { APP_META } from '../utils/constants.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const ICONS = {
  KeyRound,
  SmartphoneNfc,
  Landmark,
  Link2Off,
  Gift,
  PhoneCall,
};

export default function AwarenessPage() {
  const { t, lang, isTe } = useLanguage();
  const aw = t.awareness;
  const [contentView, setContentView] = useState('both'); // 'both' | 'en' | 'te'
  const [answers, setAnswers] = useState({});

  const selectOption = (qId, optId) => {
    setAnswers((prev) => ({ ...prev, [qId]: optId }));
  };

  return (
    <div className="space-y-6">
      {/* Header + Content Language Toggle */}
      <section className="nude-card flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className={`text-xl font-extrabold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {aw.title}
          </h2>
          <p className={`mt-1 text-sm text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {aw.subtitle}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-sand-300 bg-ivory-100 p-1">
          {[
            { id: 'both', label: aw.viewBoth },
            { id: 'en', label: aw.viewEn },
            { id: 'te', label: aw.viewTe },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setContentView(opt.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                contentView === opt.id
                  ? 'bg-espresso-900 text-ivory-50'
                  : 'text-espresso-700 hover:bg-ivory-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Beginner Quick Help Card */}
      <section className="nude-card-soft space-y-3 p-6">
        <div className="flex items-center gap-2 text-base font-bold text-espresso-950">
          <HelpCircle className="h-5 w-5 text-sand-600" aria-hidden="true" />
          <h3 className={isTe ? 'font-telugu' : ''}>{aw.howHelpTitle}</h3>
        </div>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {aw.howHelpSteps.map((step, i) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-xl border border-sand-200 bg-white p-4 text-sm text-espresso-800"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-espresso-900 font-mono text-xs font-bold text-ivory-50">
                {i + 1}
              </span>
              <span className={isTe ? 'font-telugu' : ''}>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Emergency Reporting Callout */}
      <section className="flex flex-col gap-4 rounded-2xl border-2 border-espresso-900 bg-espresso-900 p-6 text-ivory-50 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-sand-300">
            {aw.emergencyKicker}
          </p>
          <p className={`text-sm leading-relaxed text-ivory-100 ${isTe ? 'font-telugu' : ''}`}>
            {aw.emergencyBody}{' '}
            <strong className="font-mono text-xl font-extrabold text-white">
              {APP_META.helplineNumber}
            </strong>
          </p>
        </div>
        <a
          href={APP_META.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl bg-ivory-50 px-5 py-3 text-sm font-bold text-espresso-950 transition-colors hover:bg-sand-100"
        >
          {aw.emergencyBtn}
        </a>
      </section>

      {/* Bilingual Awareness Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {AWARENESS_RULES.map((rule) => {
          const Icon = ICONS[rule.icon] || KeyRound;
          const showEn = contentView === 'both' || contentView === 'en';
          const showTe = contentView === 'both' || contentView === 'te';

          return (
            <article key={rule.id} className="nude-card-hover flex flex-col justify-between space-y-4 p-6">
              <div className="space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-espresso-900 text-sand-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                {showEn && (
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-espresso-950">{rule.titleEn}</h3>
                    <p className="text-sm leading-relaxed text-espresso-700">{rule.bodyEn}</p>
                  </div>
                )}

                {showTe && (
                  <div className={`font-telugu space-y-1.5 ${showEn ? 'border-t border-sand-200 pt-3' : ''}`}>
                    <h3 className="text-sm font-bold text-sand-600">{rule.titleTe}</h3>
                    <p className="text-xs leading-relaxed text-espresso-700">{rule.bodyTe}</p>
                  </div>
                )}
              </div>

              <div className="space-y-1 rounded-xl border border-safe-border bg-safe-bg p-3 text-xs font-semibold text-safe-text">
                {showEn && <p>✓ {rule.doTipEn}</p>}
                {showTe && <p className="font-telugu">✓ {rule.doTipTe}</p>}
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Awareness Quick Quiz */}
      <section className="nude-card space-y-5 p-6">
        <div>
          <h3 className={`text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {aw.quizTitle}
          </h3>
          <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {aw.quizSub}
          </p>
        </div>

        <div className="space-y-4">
          {MYTH_VS_FACT_QUIZ.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctId;
            return (
              <div key={q.id} className="space-y-3 rounded-xl border border-sand-200 bg-ivory-50 p-4">
                <div>
                  <p className={`text-sm font-bold text-espresso-950 ${lang === 'te' ? 'font-telugu' : ''}`}>
                    {idx + 1}. {lang === 'te' ? q.questionTe : q.question}
                  </p>
                  <p className={`mt-1 text-xs text-espresso-600 ${lang === 'te' ? '' : 'font-telugu'}`}>
                    {lang === 'te' ? q.question : q.questionTe}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const selected = picked === opt.id;
                    const optIsRight = opt.id === q.correctId;
                    let cls =
                      'border-sand-300 bg-white text-espresso-900 hover:border-espresso-800 hover:bg-ivory-100';
                    if (picked) {
                      if (optIsRight) cls = 'border-safe-solid bg-safe-bg text-safe-text';
                      else if (selected && !optIsRight) cls = 'border-danger-solid bg-danger-bg text-danger-text';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => selectOption(q.id, opt.id)}
                        className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-all ${cls}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div
                    className={`flex items-start gap-2 rounded-lg p-3 text-xs font-medium ${
                      isCorrect ? 'bg-safe-bg text-safe-text' : 'bg-warn-bg text-warn-text'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
