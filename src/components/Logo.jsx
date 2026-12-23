import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function Logo({ compact = false }) {
  const { t } = useLanguage();

  return (
    <div className="flex min-w-0 select-none items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-espresso-900 shadow-soft-card">
        <svg viewBox="0 0 64 64" className="h-8 w-8" fill="none" aria-hidden="true">
          <path
            d="M32 8L14 15.5V31c0 11.4 7.5 20.5 18 24 10.5-3.5 18-12.6 18-24V15.5L32 8z"
            fill="#2C241E"
            stroke="#D4B596"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M19.5 31.5C22.8 25.8 27 23 32 23s9.2 2.8 12.5 8.5c-3.3 5.7-7.5 8.5-12.5 8.5s-9.2-2.8-12.5-8.5z"
            fill="#FAF6F1"
          />
          <circle cx="32" cy="31.5" r="4.8" fill="#1F1B18" />
          <circle cx="33.8" cy="29.7" r="1.5" fill="#D4B596" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="truncate text-base font-extrabold tracking-tight text-espresso-900">
            Scam<span className="text-sand-600">EYE</span>
          </div>
          <div className="truncate text-xs font-medium text-espresso-500">
            {t.brandSubtitle}
          </div>
        </div>
      )}
    </div>
  );
}
