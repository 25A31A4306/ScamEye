import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FlaskConical,
  History as HistoryIcon,
  Search,
  Trash2,
} from 'lucide-react';
import ClassificationBadge from '../components/ClassificationBadge.jsx';
import { downloadJson, formatDateTime, truncateText } from '../utils/formatters.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function HistoryPage({
  history,
  onSelectEntry,
  onDeleteEntry,
  onClearHistory,
  onRunDataset,
  onNavigate,
}) {
  const { t, lang, isTe } = useLanguage();
  const h = t.history;

  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((entry) => {
      if (classFilter !== 'ALL' && entry.result?.classification !== classFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.message.toLowerCase().includes(q) ||
        entry.result?.language?.toLowerCase().includes(q) ||
        entry.result?.classification?.toLowerCase().includes(q)
      );
    });
  }, [history, query, classFilter]);

  const handleExport = () => {
    downloadJson(history, `scameye-history-${Date.now()}.json`);
  };

  return (
    <div className="space-y-6">
      <section className="nude-card space-y-4 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className={`text-xl font-extrabold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
              {h.title} ({history.length})
            </h2>
            <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
              {h.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              disabled={history.length === 0}
              className={`btn-secondary !px-3.5 !py-2 !text-xs ${isTe ? 'font-telugu' : ''}`}
            >
              <Download className="h-4 w-4 text-sand-600" aria-hidden="true" />
              {h.exportBtn}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={history.length === 0}
              className={`btn-danger !px-3.5 !py-2 !text-xs ${isTe ? 'font-telugu' : ''}`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {h.clearBtn}
            </button>
          </div>
        </div>

        {confirmClear && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text">
            <span className="font-semibold">{h.confirmClear}</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[40px] rounded-lg bg-danger-solid px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-800"
              >
                {h.confirmYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[40px] rounded-lg border border-sand-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-espresso-900 hover:bg-ivory-100"
              >
                {h.cancel}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-500" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={h.searchPlaceholder}
              aria-label={h.searchPlaceholder}
              className="nude-input !py-2.5 !pl-10 !text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'SCAM', 'SUSPICIOUS', 'SAFE'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setClassFilter(status)}
                className={`min-h-[40px] rounded-full px-3.5 py-1 text-xs font-bold transition-all ${
                  classFilter === status
                    ? 'bg-espresso-900 text-ivory-50'
                    : 'border border-sand-300 bg-ivory-50 text-espresso-700 hover:bg-ivory-200'
                }`}
              >
                {status === 'ALL' ? h.allFilter : status}
              </button>
            ))}
          </div>
        </div>
      </section>

      {history.length === 0 ? (
        <div className="nude-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ivory-100 text-espresso-900 ring-1 ring-sand-300">
            <HistoryIcon className="h-7 w-7 text-sand-600" aria-hidden="true" />
          </div>
          <h3 className={`mt-4 text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {h.emptyTitle}
          </h3>
          <p className={`mx-auto mt-2 max-w-md text-sm text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {h.emptyDesc}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => onNavigate('analyzer')} className="btn-primary">
              {t.dashboard.ctaCheck}
            </button>
            <button type="button" onClick={onRunDataset} className="btn-secondary">
              <FlaskConical className="h-4 w-4 text-sand-600" aria-hidden="true" />
              {t.dashboard.ctaSample}
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="nude-card p-8 text-center text-sm text-espresso-600">
          {h.noFilterMatch}
        </div>
      ) : (
        <>
          <div className="nude-card hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand-200 bg-ivory-100 text-xs uppercase tracking-wider text-espresso-600">
                <tr>
                  <th className="px-5 py-3.5">{h.colMessage}</th>
                  <th className="px-4 py-3.5">{h.colResult}</th>
                  <th className="px-4 py-3.5">{h.colScore}</th>
                  <th className="px-4 py-3.5">{h.colLanguage}</th>
                  <th className="px-4 py-3.5">{h.colDate}</th>
                  <th className="px-5 py-3.5 text-right">{h.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="transition-colors hover:bg-ivory-50">
                    <td className="max-w-sm px-5 py-3.5">
                      <p className="font-telugu truncate text-sm font-medium text-espresso-900">
                        {truncateText(entry.message, 72)}
                      </p>
                      {entry.source === 'dataset' && (
                        <span className="mt-0.5 inline-block text-xs font-medium text-sand-600">
                          {h.testDataset}
                          {entry.sampleTitle ? ` · ${entry.sampleTitle}` : ''}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <ClassificationBadge classification={entry.result.classification} />
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-espresso-950">
                      {entry.result.riskScore}/100
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-espresso-700">
                      {entry.result.language}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-espresso-600">
                      {formatDateTime(entry.timestamp, lang)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectEntry(entry)}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-sand-300 bg-white text-espresso-900 hover:bg-ivory-100"
                          aria-label={`${h.inspect}: ${truncateText(entry.message, 30)}`}
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-sand-300 bg-white text-espresso-600 hover:border-danger-border hover:bg-danger-bg hover:text-danger-text"
                          aria-label={`${h.delete}: ${truncateText(entry.message, 30)}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {filtered.map((entry) => (
              <div key={entry.id} className="nude-card space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <ClassificationBadge classification={entry.result.classification} />
                  <span className="font-mono text-sm font-extrabold text-espresso-950">
                    {entry.result.riskScore}/100
                  </span>
                </div>
                <p className="font-telugu text-sm leading-relaxed text-espresso-900">
                  {truncateText(entry.message, 120)}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 pt-2.5 text-xs text-espresso-600">
                  <span>
                    {entry.result.language} • {formatDateTime(entry.timestamp, lang)}
                  </span>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectEntry(entry)}
                      className="min-h-[36px] font-bold text-espresso-900 underline"
                    >
                      {h.inspect}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      className="min-h-[36px] font-bold text-danger-text"
                    >
                      {h.delete}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
