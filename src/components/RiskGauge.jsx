import React from 'react';
import { getClassificationTheme } from '../utils/formatters.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function RiskGauge({ score = 0, classification = 'SAFE' }) {
  const { t } = useLanguage();
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const theme = getClassificationTheme(classification);

  const radius = 84;
  const strokeWidth = 14;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-56 max-w-full">
        <svg
          viewBox="0 0 210 120"
          className="h-full w-full overflow-visible"
          role="img"
          aria-label={`Risk score ${clamped} out of 100`}
        >
          {/* Warm nude background arc */}
          <path
            d="M 21 102 A 84 84 0 0 1 189 102"
            fill="none"
            stroke="#E3D5C3"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Active score arc */}
          <path
            d="M 21 102 A 84 84 0 0 1 189 102"
            fill="none"
            stroke={theme.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />

          <text x="18" y="118" fill="#554B43" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            0
          </text>
          <text x="105" y="12" fill="#554B43" fontSize="12" fontWeight="600" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
            50
          </text>
          <text x="192" y="118" fill="#554B43" fontSize="12" fontWeight="600" textAnchor="end" fontFamily="JetBrains Mono, monospace">
            100
          </text>
        </svg>

        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex flex-col items-center">
          <span className={`font-mono text-4xl font-extrabold leading-none ${theme.text}`}>
            {clamped}
          </span>
          <span className="mt-1 text-xs font-semibold text-espresso-600">
            {t.results.scoreLabel}
          </span>
        </div>
      </div>

      {/* Prototype Threshold Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-espresso-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-safe-solid" aria-hidden="true" />
          {t.results.legendSafe}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-warn-solid" aria-hidden="true" />
          {t.results.legendSuspicious}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-danger-solid" aria-hidden="true" />
          {t.results.legendScam}
        </span>
      </div>
    </div>
  );
}
