import React from 'react';
import { CATEGORY_LABELS } from '../utils/constants.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export function DistributionDonutChart({ scams = 0, suspicious = 0, safe = 0 }) {
  const { isTe } = useLanguage();
  const total = scams + suspicious + safe;
  const segments = [
    { label: isTe ? 'మోసం (అధిక ప్రమాదం)' : 'SCAM (High Risk)', value: scams, color: '#B42318' },
    { label: isTe ? 'అనుమానాస్పదం' : 'SUSPICIOUS (Medium)', value: suspicious, color: '#B4690E' },
    { label: isTe ? 'సురక్షితం (తక్కువ)' : 'SAFE (Low Risk)', value: safe, color: '#157347' },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-around">
      <div className="relative h-44 w-44 shrink-0">
        <svg
          viewBox="0 0 140 140"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Scan distribution chart: ${scams} scams, ${suspicious} suspicious, ${safe} safe`}
        >
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#ECE1D3" strokeWidth="16" />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value === 0) return null;
              const pct = seg.value / total;
              const dashLength = pct * circumference;
              const dashOffset = -cumulativePercent * circumference;
              cumulativePercent += pct;
              return (
                <circle
                  key={seg.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="16"
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                >
                  <title>{`${seg.label}: ${seg.value} (${Math.round(pct * 100)}%)`}</title>
                </circle>
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-extrabold text-espresso-900">{total}</span>
          <span className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
            {isTe ? 'తనిఖీలు' : 'Checks'}
          </span>
        </div>
      </div>

      <div className="w-full space-y-3.5 sm:max-w-[240px]">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={seg.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-espresso-800">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  {seg.label}
                </span>
                <span className="font-mono text-espresso-900">
                  {seg.value} <span className="text-espresso-500">({pct}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-ivory-200">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: seg.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({ items = [], type = 'language' }) {
  const { isTe } = useLanguage();

  if (!items.length) {
    return (
      <p className="py-8 text-center text-sm text-espresso-500">
        {isTe ? 'ఇంకా విశ్లేషణ డేటా లేదు.' : 'No analysis data recorded yet.'}
      </p>
    );
  }

  const maxCount = Math.max(...items.map((item) => item.count), 1);
  const langColors = {
    Telugu: '#1F1B18',
    'Roman Telugu': '#856041',
    'Telugu-English': '#5B4E44',
    English: '#157347',
    Unknown: '#7A7067',
  };

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const key = type === 'category' ? item.category : item.label;
        const displayLabel =
          type === 'category'
            ? isTe
              ? CATEGORY_LABELS[item.category]?.telugu || item.category
              : CATEGORY_LABELS[item.category]?.label || item.category
            : item.label;
        const barColor =
          type === 'category'
            ? CATEGORY_LABELS[item.category]?.color || '#2C241E'
            : langColors[item.label] || '#2C241E';
        const widthPct = Math.max(6, Math.round((item.count / maxCount) * 100));

        return (
          <div key={key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="truncate text-espresso-900">{displayLabel}</span>
              <span className="shrink-0 font-mono text-espresso-600">
                {item.count} {isTe ? 'సందేశాలు' : item.count === 1 ? 'msg' : 'msgs'}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory-200">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${widthPct}%`, backgroundColor: barColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
