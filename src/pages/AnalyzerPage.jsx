import React, { useMemo, useState } from 'react';
import {
  ClipboardPaste,
  Eraser,
  Globe2,
  Loader2,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { detectLanguage } from '../engine/scamDetector.js';
import { SAMPLE_MESSAGES } from '../data/sampleMessages.js';
import ClassificationBadge from '../components/ClassificationBadge.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const GROUPS = ['All', 'Telugu', 'Roman Telugu', 'Telugu-English', 'English'];

export default function AnalyzerPage({
  onAnalyze,
  isAnalyzing = false,
  backendStatus,
  latestEntry,
  onViewLatest,
}) {
  const { t, isTe } = useLanguage();
  const a = t.analyzer;

  const [message, setMessage] = useState('');
  const [activeGroup, setActiveGroup] = useState('All');
  const [pasteNotice, setPasteNotice] = useState('');

  // Message language detection is strictly independent from the UI language toggle
  const liveLanguage = useMemo(() => {
    if (!message.trim()) return null;
    return detectLanguage(message);
  }, [message]);

  const filteredSamples = useMemo(() => {
    if (activeGroup === 'All') return SAMPLE_MESSAGES;
    return SAMPLE_MESSAGES.filter((item) => item.languageGroup === activeGroup);
  }, [activeGroup]);

  const handlePaste = async () => {
    setPasteNotice('');
    try {
      if (!navigator.clipboard?.readText) {
        setPasteNotice(a.pasteUnavailable);
        return;
      }
      const clipText = await navigator.clipboard.readText();
      if (clipText) {
        setMessage(clipText);
        setPasteNotice(a.pasteSuccess);
      } else {
        setPasteNotice(a.pasteEmpty);
      }
    } catch {
      setPasteNotice(a.pasteUnavailable);
    }
  };

  const handleClear = () => {
    setMessage('');
    setPasteNotice('');
  };

  const handleSubmit = (event) => {
    event?.preventDefault();
    if (!message.trim() || isAnalyzing) return;
    onAnalyze(message);
  };

  return (
    <div className="space-y-6">
      {/* Beginner Helper Banner */}
      <div className="flex flex-col gap-2 rounded-2xl border border-sand-300 bg-ivory-100 px-5 py-3.5 text-sm text-espresso-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <strong className={`text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>{a.howToTitle}</strong>{' '}
          <span className={isTe ? 'font-telugu' : ''}>{a.howToStep}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-sand-300 bg-white px-3 py-1 text-xs font-semibold text-espresso-700 sm:self-center">
          <span
            className={`h-2 w-2 rounded-full ${
              backendStatus?.modelAvailable ? 'bg-safe-solid' : 'bg-sand-500'
            }`}
            aria-hidden="true"
          />
          {backendStatus?.modelAvailable
            ? isTe
              ? 'హైబ్రిడ్ ML + నియమ వ్యవస్థ ఆన్‌లైన్'
              : 'Hybrid ML + Rule Engine Online'
            : isTe
              ? 'నియమ-ఆధారిత ఆఫ్‌లైన్ మోడ్ (ML మోడల్ లోడ్ కాలేదు)'
              : 'Rule-Based Fallback Mode (No ML Model Loaded)'}
        </span>
      </div>

      {/* Main Input Card */}
      <form onSubmit={handleSubmit} className="nude-card space-y-5 p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className={`text-xl font-extrabold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {a.title}
            </h2>
            <p className={`mt-1 text-sm text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
              {a.subtitle}
            </p>
          </div>
          {liveLanguage && (
            <div
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-sand-300 bg-ivory-100 px-3.5 py-1.5 text-xs font-bold text-espresso-900"
              aria-label={a.detectedHint}
            >
              <Globe2 className="h-4 w-4 text-sand-600" aria-hidden="true" />
              <span>{isTe ? liveLanguage.teluguLabel : liveLanguage.label}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="message-input" className="sr-only">
            {a.inputLabel}
          </label>
          <textarea
            id="message-input"
            rows={7}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={a.placeholder}
            className="nude-input font-telugu min-h-[190px] resize-y text-base leading-relaxed"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-espresso-600">
            <span className={isTe ? 'font-telugu' : ''}>
              {pasteNotice ? (
                <span className="font-semibold text-espresso-900">{pasteNotice}</span>
              ) : (
                a.helperDefault
              )}
            </span>
            <span className="font-mono font-semibold text-espresso-500">
              {message.length} {a.chars}
            </span>
          </div>
        </div>

        {/* Large Beginner-Friendly Action Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="submit"
            disabled={!message.trim() || isAnalyzing}
            className={`btn-primary min-h-[52px] flex-1 text-base sm:flex-none sm:min-w-[230px] ${
              isTe ? 'font-telugu' : ''
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                {a.checkingBtn}
              </>
            ) : (
              <>
                <ScanSearch className="h-5 w-5" aria-hidden="true" />
                {a.checkBtn}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePaste}
            className={`btn-secondary min-h-[52px] ${isTe ? 'font-telugu' : ''}`}
          >
            <ClipboardPaste className="h-5 w-5 text-sand-600" aria-hidden="true" />
            {a.pasteBtn}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={!message}
            className={`btn-secondary min-h-[52px] ${isTe ? 'font-telugu' : ''}`}
          >
            <Eraser className="h-5 w-5 text-espresso-500" aria-hidden="true" />
            {a.clearBtn}
          </button>
        </div>

        {/* Quick jump to last scan */}
        {latestEntry && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200 bg-ivory-100 px-4 py-3 text-xs">
            <div className="flex min-w-0 items-center gap-2.5">
              <ClassificationBadge classification={latestEntry.result.classification} />
              <span className="font-mono font-bold text-espresso-900">
                {a.lastScan}: {latestEntry.result.riskScore}/100
              </span>
              <span className="hidden text-sand-400 sm:inline">•</span>
              <span className="hidden truncate font-medium text-espresso-600 sm:inline">
                {latestEntry.result.language}
              </span>
            </div>
            <button
              type="button"
              onClick={onViewLatest}
              className={`font-bold text-espresso-900 underline decoration-sand-400 underline-offset-2 hover:text-sand-600 ${
                isTe ? 'font-telugu' : ''
              }`}
            >
              {a.openReport}
            </button>
          </div>
        )}
      </form>

      {/* Synthetic Test Message Selector */}
      <section className="nude-card space-y-4 p-5 sm:p-6">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-1 h-5 w-5 shrink-0 text-sand-600" aria-hidden="true" />
          <div>
            <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {a.samplesTitle} ({SAMPLE_MESSAGES.length})
            </h3>
            <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
              {a.samplesSub}
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setActiveGroup(group)}
              className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                activeGroup === group
                  ? 'bg-espresso-900 text-ivory-50'
                  : 'border border-sand-300 bg-ivory-50 text-espresso-700 hover:bg-ivory-200'
              }`}
            >
              {group === 'All' ? a.allFilter : group}
            </button>
          ))}
        </div>

        {/* Sample Cards */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredSamples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setMessage(sample.message);
                setPasteNotice(`${a.loadedSample}: "${sample.title}".`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group rounded-xl border border-sand-200 bg-ivory-50/70 p-4 text-left transition-all hover:border-espresso-700 hover:bg-white hover:shadow-soft-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-espresso-900 group-hover:text-sand-600">
                  {sample.title}
                </span>
                <span className="rounded-md border border-sand-200 bg-ivory-100 px-2 py-0.5 text-xs font-semibold text-espresso-600">
                  {sample.languageGroup} · {sample.category}
                </span>
              </div>
              <p className="font-telugu mt-2 line-clamp-2 text-xs leading-relaxed text-espresso-600">
                {sample.message}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
