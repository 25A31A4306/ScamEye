import React, { useMemo, useState } from 'react';
import {
  BriefcaseBusiness,
  FileBadge2,
  Gift,
  KeyRound,
  Landmark,
  Link2Off,
  Search,
  ShieldCheck,
  ShieldOff,
  SmartphoneNfc,
} from 'lucide-react';
import { SCAM_CATEGORIES } from '../data/scamIntelligence.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const ICONS = {
  KeyRound,
  SmartphoneNfc,
  Landmark,
  FileBadge2,
  Gift,
  Link2Off,
  BriefcaseBusiness,
  ShieldOff,
};

export default function IntelligencePage({ onTestSample }) {
  const { t, isTe } = useLanguage();
  const s = t.intelligence;
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SCAM_CATEGORIES;
    return SCAM_CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.teluguName.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.warningSigns.some((w) => w.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <div className="space-y-6">
      <section className="nude-card flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className={`text-xl font-extrabold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {s.title}
          </h2>
          <p className={`mt-1 text-sm text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {s.subtitle}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-500" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={s.searchPlaceholder}
            aria-label={s.searchPlaceholder}
            className="nude-input !py-2.5 !pl-10 !text-sm"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filtered.map((cat) => {
          const Icon = ICONS[cat.icon] || ShieldOff;
          const sevBadge =
            cat.severity === 'CRITICAL'
              ? 'bg-danger-bg text-danger-text border-danger-border'
              : cat.severity === 'HIGH'
                ? 'bg-warn-bg text-warn-text border-warn-border'
                : 'bg-ivory-200 text-espresso-800 border-sand-300';

          return (
            <article key={cat.id} className="nude-card-hover flex flex-col justify-between space-y-4 p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-espresso-900 text-sand-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`truncate text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
                        {isTe ? cat.teluguName : cat.name}
                      </h3>
                      <p className={`truncate text-xs font-medium text-espresso-500 ${isTe ? '' : 'font-telugu'}`}>
                        {isTe ? cat.name : cat.teluguName}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide ${sevBadge}`}>
                    {cat.severity}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <p className={`leading-relaxed text-espresso-800 ${isTe ? 'font-telugu' : ''}`}>
                    {isTe ? cat.teluguDescription : cat.description}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-sand-200 bg-ivory-50 p-4">
                  <p className={`text-xs font-bold uppercase tracking-wider text-warn-text ${isTe ? 'font-telugu' : ''}`}>
                    {s.warningSigns}
                  </p>
                  <ul className="space-y-1.5 text-xs text-espresso-800">
                    {(isTe ? cat.teluguSigns : cat.warningSigns).map((sign) => (
                      <li key={sign} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warn-solid" aria-hidden="true" />
                        <span className={isTe ? 'font-telugu' : ''}>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-danger-border bg-danger-bg p-3.5">
                  <p className={`text-xs font-bold uppercase tracking-wider text-danger-text ${isTe ? 'font-telugu' : ''}`}>
                    {s.exampleLure}
                  </p>
                  <p className="font-telugu mt-1 text-xs font-medium text-espresso-900">
                    “{cat.sampleLure}”
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-sand-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-xs font-semibold text-safe-text">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{cat.protectionTip}</span>
                </p>
                <button
                  type="button"
                  onClick={() => onTestSample(cat.sampleLure)}
                  className={`btn-secondary shrink-0 !px-3.5 !py-2 !text-xs ${isTe ? 'font-telugu' : ''}`}
                >
                  {s.testBtn}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="nude-card p-10 text-center text-sm text-espresso-600">
          {s.noMatch} “{query}”.
        </div>
      )}
    </div>
  );
}
