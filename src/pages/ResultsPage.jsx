import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Globe2,
  Info,
  LifeBuoy,
  Link2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import RiskGauge from '../components/RiskGauge.jsx';
import ClassificationBadge from '../components/ClassificationBadge.jsx';
import HighlightedMessage from '../components/HighlightedMessage.jsx';
import { CATEGORY_LABELS } from '../utils/constants.js';
import { formatDateTime, getClassificationTheme } from '../utils/formatters.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const FEEDBACK_KEY = 'scameye_feedback_v1';

export default function ResultsPage({ entry, onNavigate, onRetry, isRetrying = false }) {
  const { t, lang, isTe } = useLanguage();
  const r = t.results;
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!entry?.id) {
      setFeedback(null);
      return;
    }
    try {
      const store = JSON.parse(window.localStorage.getItem(FEEDBACK_KEY) || '{}');
      setFeedback(store[entry.id]?.vote || null);
    } catch {
      setFeedback(null);
    }
  }, [entry?.id]);

  const handleFeedback = (vote) => {
    if (!entry?.id) return;
    setFeedback(vote);
    try {
      const store = JSON.parse(window.localStorage.getItem(FEEDBACK_KEY) || '{}');
      store[entry.id] = {
        vote,
        classification: entry.result?.classification,
        language: entry.result?.language,
        at: new Date().toISOString(),
      };
      window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage errors gracefully
    }
  };

  if (!entry || !entry.result) {
    return (
      <div className="nude-card mx-auto max-w-xl p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ivory-100 text-espresso-900 ring-1 ring-sand-300">
          <ShieldQuestion className="h-7 w-7 text-sand-600" aria-hidden="true" />
        </div>
        <h2 className={`mt-4 text-xl font-extrabold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
          {r.emptyTitle}
        </h2>
        <p className={`mt-2 text-sm text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
          {r.emptyDesc}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => onNavigate('analyzer')} className="btn-primary">
            {r.goCheck}
          </button>
          <button type="button" onClick={() => onNavigate('history')} className="btn-secondary">
            {r.goHistory}
          </button>
        </div>
      </div>
    );
  }

  const { message, result, timestamp } = entry;
  const theme = getClassificationTheme(result.classification);
  const StatusIcon =
    result.classification === 'SCAM'
      ? ShieldAlert
      : result.classification === 'SUSPICIOUS'
        ? ShieldQuestion
        : ShieldCheck;

  const headline =
    result.classification === 'SCAM'
      ? r.scamHeadline
      : result.classification === 'SUSPICIOUS'
        ? r.suspiciousHeadline
        : r.safeHeadline;

  return (
    <div className="space-y-6">
      {/* Top Result Hero */}
      <section className={`nude-card border-2 ${theme.border} p-6 sm:p-7`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <ClassificationBadge
                classification={result.classification}
                showRiskLevel
                size="lg"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-ivory-100 px-3 py-1 text-xs font-bold text-espresso-800">
                <Globe2 className="h-3.5 w-3.5 text-sand-600" aria-hidden="true" />
                {isTe
                  ? result.languageDetails?.teluguLabel || result.language
                  : result.languageDetails?.label || result.language}
              </span>
            </div>

            <div className="flex items-start gap-3">
              <div className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${theme.bg} ${theme.border} ${theme.text}`}>
                <StatusIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className={`text-xl font-extrabold text-espresso-950 sm:text-2xl ${isTe ? 'font-telugu' : ''}`}>
                  {headline}
                </h2>
                <p className="text-xs font-medium text-espresso-500">
                  {r.checkedOn}: {formatDateTime(timestamp, lang)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {result.categories?.length > 0 ? (
                result.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-lg border border-sand-300 bg-ivory-100 px-3 py-1 text-xs font-bold text-espresso-900"
                  >
                    {isTe ? CATEGORY_LABELS[cat]?.telugu || cat : CATEGORY_LABELS[cat]?.label || cat}
                  </span>
                ))
              ) : (
                <span className="rounded-lg border border-safe-border bg-safe-bg px-3 py-1 text-xs font-bold text-safe-text">
                  {r.noCategory}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className={`btn-primary min-h-[50px] text-base ${isTe ? 'font-telugu' : ''}`}
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                {r.checkAnother}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('awareness')}
                className={`btn-secondary min-h-[50px] ${isTe ? 'font-telugu' : ''}`}
              >
                <LifeBuoy className="h-5 w-5 text-sand-600" aria-hidden="true" />
                {r.safetyHelpBtn}
              </button>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl border border-sand-200 bg-ivory-50 px-6 py-5">
            <RiskGauge score={result.riskScore} classification={result.classification} />
          </div>
        </div>
      </section>

      {/* Decision Source & API Fallback Notice */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-300 bg-ivory-100 px-4 py-3 text-xs text-espresso-800">
          <div className="flex items-center gap-2 font-semibold">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                result.decisionSource === 'hybrid' || result.decisionSource === 'muril-ml'
                  ? 'bg-safe-solid'
                  : 'bg-sand-500'
              }`}
              aria-hidden="true"
            />
            <span>
              {result.decisionSource === 'muril-ml'
                ? isTe
                  ? 'మూలం: MuRIL ML మోడల్'
                  : 'Decision Source: MuRIL ML Model (muril-ml)'
                : result.decisionSource === 'hybrid'
                  ? isTe
                    ? 'మూలం: హైబ్రిడ్ ML (MuRIL) + నియమ వ్యవస్థ'
                    : 'Decision Source: Hybrid ML (MuRIL) + Rule Engine (hybrid)'
                  : isTe
                    ? 'మూలం: నియమ-ఆధారిత ఫాల్‌బ్యాక్ (ML అంచనా కాదు)'
                    : 'Decision Source: Rule-Based Fallback (Not an ML Prediction)'}
            </span>
          </div>
          {result.mlPrediction?.available && (
            <span className="font-mono font-bold text-espresso-900">
              ML P(SCAM): {Math.round((result.mlPrediction.scamProbability || 0) * 100)}%
            </span>
          )}
        </div>

        {result.apiError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warn-border bg-warn-bg px-4 py-3 text-xs text-warn-text">
            <span className="font-semibold">{result.apiError}</span>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                disabled={isRetrying}
                className="min-h-[36px] rounded-lg border border-warn-solid bg-white px-3 py-1 font-bold text-espresso-900 hover:bg-ivory-100 disabled:opacity-50"
              >
                {isRetrying ? (isTe ? 'ప్రయత్నిస్తోంది…' : 'Retrying…') : isTe ? 'మళ్లీ ప్రయత్నించండి' : 'Retry API'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Honest Baseline Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-sand-300 bg-ivory-100 px-4 py-3.5 text-xs leading-relaxed text-espresso-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-espresso-900" aria-hidden="true" />
        <div>
          <strong className="text-espresso-950">{r.disclosureTitle} </strong>
          {result.confidenceNote}{' '}
          {result.classification === 'SAFE' && (
            <strong className={`text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {r.safeReminder}
            </strong>
          )}
        </div>
      </div>

      {/* Analyzed Message + Explanation */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="nude-card space-y-4 p-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {r.messageBoxTitle}
            </h3>
            <span className="font-mono text-xs font-bold text-espresso-600">
              {result.suspiciousPhrases?.length || 0} {r.phrasesLabel}
            </span>
          </div>

          <div className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
            <HighlightedMessage
              text={message}
              phrases={result.suspiciousPhrases}
              classification={result.classification}
            />
          </div>

          {result.suspiciousPhrases?.length > 0 && (
            <div className="space-y-2">
              <p className={`text-xs font-bold uppercase tracking-wider text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
                {r.matchedPhrases}
              </p>
              <div className="flex flex-wrap gap-2">
                {result.suspiciousPhrases.map((phrase) => (
                  <span
                    key={phrase}
                    className={`font-telugu break-all rounded-lg border px-2.5 py-1 text-xs font-semibold ${theme.bg} ${theme.border} ${theme.text}`}
                  >
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.appliedNormalizations?.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-espresso-600">
                {isTe ? 'WordFix: సరిచేసిన పదాలు (అసలు సందేశం మారదు)' : 'WordFix: Spelling Variants Normalized (Original Preserved)'}
              </p>
              <div className="flex flex-wrap gap-2">
                {result.appliedNormalizations.map((ch) => (
                  <span
                    key={`${ch.from}-${ch.to}`}
                    className="rounded-lg border border-sand-300 bg-ivory-100 px-2.5 py-1 font-mono text-xs text-espresso-800"
                  >
                    <span className="line-through opacity-70">{ch.from}</span> → <strong>{ch.to}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.urlFindings?.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-espresso-600">
                <Link2 className="h-4 w-4 text-sand-600" aria-hidden="true" />
                {r.urlTitle}
              </p>
              <div className="space-y-2">
                {result.urlFindings.map((u) => (
                  <div
                    key={u.url}
                    className={`rounded-xl border p-3.5 text-xs ${
                      u.isSuspicious
                        ? 'border-danger-border bg-danger-bg'
                        : 'border-safe-border bg-safe-bg'
                    }`}
                  >
                    <p className="font-mono break-all font-bold text-espresso-950">{u.url}</p>
                    <p className={`mt-1 font-medium ${u.isSuspicious ? 'text-danger-text' : 'text-safe-text'}`}>
                      {u.isTrusted ? r.urlTrusted : u.reasons.join(' • ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="nude-card space-y-3 p-6">
            <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {r.whyTitle}
            </h3>
            <p className={`text-sm leading-relaxed text-espresso-800 ${isTe ? 'font-telugu' : ''}`}>
              {isTe ? result.explanationTelugu : result.explanation}
            </p>
            <p className={`rounded-xl border border-sand-200 bg-ivory-50 p-3.5 text-sm text-espresso-700 ${isTe ? '' : 'font-telugu'}`}>
              {isTe ? result.explanation : result.explanationTelugu}
            </p>
          </div>

          <div className={`nude-card border-2 ${theme.border} space-y-3 p-6`}>
            <h3 className={`flex items-center gap-2 text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {result.classification === 'SAFE' ? (
                <CheckCircle2 className="h-5 w-5 text-safe-solid" aria-hidden="true" />
              ) : (
                <AlertTriangle className={`h-5 w-5 ${theme.text}`} aria-hidden="true" />
              )}
              {r.actionTitle}
            </h3>
            <p className={`text-sm font-semibold text-espresso-900 ${isTe ? 'font-telugu' : ''}`}>
              {isTe ? (result.recommendationsTelugu || [])[0] || result.recommendation : result.recommendation}
            </p>
            <ul className="space-y-2 pt-1 text-sm text-espresso-800">
              {(isTe ? result.recommendationsTelugu : result.recommendations || []).map((rec) => (
                <li key={rec} className="flex items-start gap-2.5">
                  <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${theme.bar}`} aria-hidden="true" />
                  <span className={isTe ? 'font-telugu' : ''}>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Detailed Indicator Breakdown */}
      <section className="nude-card space-y-4 p-6">
        <div>
          <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {r.indicatorsTitle} ({result.detectedIndicators?.length || 0})
          </h3>
          <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {r.indicatorsSub}
          </p>
        </div>

        {result.detectedIndicators?.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {result.detectedIndicators.map((ind) => {
              const sevColor =
                ind.severity === 'high'
                  ? 'border-danger-border bg-danger-bg text-danger-text'
                  : ind.severity === 'medium'
                    ? 'border-warn-border bg-warn-bg text-warn-text'
                    : 'border-sand-300 bg-ivory-100 text-espresso-800';

              return (
                <div
                  key={ind.id}
                  className="space-y-2 rounded-xl border border-sand-200 bg-ivory-50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-espresso-950">{ind.label}</h4>
                      <span className="text-xs font-medium text-espresso-500">
                        {isTe ? CATEGORY_LABELS[ind.category]?.telugu || ind.categoryLabel : ind.categoryLabel}
                      </span>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${sevColor}`}>
                      +{ind.weight} {r.weightSuffix}
                    </span>
                  </div>
                  <p className={`text-xs text-espresso-800 ${isTe ? 'font-telugu' : ''}`}>
                    {isTe ? ind.descriptionTe : ind.description}
                  </p>
                  <p className={`text-xs text-espresso-600 ${isTe ? '' : 'font-telugu'}`}>
                    {isTe ? ind.description : ind.descriptionTe}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={`rounded-xl border border-safe-border bg-safe-bg p-6 text-center text-sm font-medium text-safe-text ${isTe ? 'font-telugu' : ''}`}>
            {r.noIndicators}
          </div>
        )}
      </section>

      {/* LearnLoop — Privacy-Safe Local User Feedback */}
      <section className="nude-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={`text-sm font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {isTe ? 'ఈ ఫలితం మీకు సహాయపడిందా? (LearnLoop)' : 'Was this result helpful? (LearnLoop)'}
          </p>
          <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {isTe
              ? 'మీ అభిప్రాయం ఈ పరికరంలో మాత్రమే సేవ్ అవుతుంది — ఏ మోడల్‌కూ స్వయంగా శిక్షణ ఇవ్వదు.'
              : 'Saved privately on this device only — never auto-retrains any production model.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleFeedback('helpful')}
            aria-pressed={feedback === 'helpful'}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
              feedback === 'helpful'
                ? 'border-safe-solid bg-safe-bg text-safe-text'
                : 'border-sand-300 bg-white text-espresso-800 hover:bg-ivory-100'
            }`}
          >
            <ThumbsUp className="h-4 w-4" aria-hidden="true" />
            {isTe ? 'సహాయపడింది' : 'Helpful'}
          </button>
          <button
            type="button"
            onClick={() => handleFeedback('wrong')}
            aria-pressed={feedback === 'wrong'}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
              feedback === 'wrong'
                ? 'border-danger-solid bg-danger-bg text-danger-text'
                : 'border-sand-300 bg-white text-espresso-800 hover:bg-ivory-100'
            }`}
          >
            <ThumbsDown className="h-4 w-4" aria-hidden="true" />
            {isTe ? 'తప్పు ఫలితం' : 'Wrong Result'}
          </button>
        </div>
      </section>
    </div>
  );
}
