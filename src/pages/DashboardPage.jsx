import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  FlaskConical,
  Globe2,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import StatCard from '../components/StatCard.jsx';
import ClassificationBadge from '../components/ClassificationBadge.jsx';
import { DistributionDonutChart, HorizontalBarList } from '../components/Charts.jsx';
import { SUPPORTED_LANGUAGES } from '../utils/constants.js';
import { formatRelativeTime, truncateText } from '../utils/formatters.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function DashboardPage({
  stats,
  onNavigate,
  onSelectHistoryItem,
  onRunDataset,
}) {
  const { t, lang, isTe } = useLanguage();
  const d = t.dashboard;
  const hasData = stats.total > 0;

  return (
    <div className="space-y-6">
      {/* Hero / Welcome Banner */}
      <section className="nude-card relative overflow-hidden bg-gradient-to-br from-white via-ivory-50 to-ivory-100 p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sand-300/30 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-sand-300 bg-ivory-100 px-3.5 py-1 text-xs font-semibold text-espresso-700">
              <span>{d.heroBadge}</span>
            </div>

            <div className="hidden sm:block">
              <Logo />
            </div>

            <h2 className={`text-2xl font-extrabold tracking-tight text-espresso-950 sm:text-3xl ${isTe ? 'font-telugu' : ''}`}>
              {d.heroTitle}
            </h2>
            <p className={`text-sm leading-relaxed text-espresso-600 sm:text-base ${isTe ? 'font-telugu' : ''}`}>
              {d.heroDesc}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:min-w-[250px] lg:flex-col">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className={`btn-primary w-full text-base ${isTe ? 'font-telugu' : ''}`}
            >
              <ScanSearch className="h-5 w-5" aria-hidden="true" />
              {d.ctaCheck}
            </button>
            <button
              type="button"
              onClick={onRunDataset}
              className={`btn-secondary w-full ${isTe ? 'font-telugu' : ''}`}
            >
              <FlaskConical className="h-4 w-4 text-sand-600" aria-hidden="true" />
              {d.ctaSample}
            </button>
          </div>
        </div>

        {/* Beginner 3-Step Strip */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 border-t border-sand-200 pt-5 sm:grid-cols-3">
          {[
            { title: d.step1Title, desc: d.step1Desc },
            { title: d.step2Title, desc: d.step2Desc },
            { title: d.step3Title, desc: d.step3Desc },
          ].map((step) => (
            <div key={step.title} className="rounded-xl border border-sand-200 bg-white/80 px-4 py-3">
              <p className={`text-sm font-bold text-espresso-900 ${isTe ? 'font-telugu' : ''}`}>
                {step.title}
              </p>
              <p className={`mt-0.5 text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* KPI Metrics (Actual computed local data only) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={d.kpiTotal}
          value={stats.total}
          sublabel={hasData ? `${d.kpiTotalAvg}: ${stats.avgRiskScore}/100` : d.kpiTotalEmpty}
          icon={Activity}
          accent="espresso"
          onClick={() => onNavigate('history')}
        />
        <StatCard
          label={d.kpiScam}
          value={stats.scams}
          sublabel={
            hasData
              ? `${Math.round((stats.scams / stats.total) * 100)}% ${d.ofChecked}`
              : d.kpiScamEmpty
          }
          icon={ShieldAlert}
          accent="rose"
        />
        <StatCard
          label={d.kpiSuspicious}
          value={stats.suspicious}
          sublabel={
            hasData
              ? `${Math.round((stats.suspicious / stats.total) * 100)}% ${d.needCaution}`
              : d.kpiSuspiciousEmpty
          }
          icon={ShieldQuestion}
          accent="amber"
        />
        <StatCard
          label={d.kpiSafe}
          value={stats.safe}
          sublabel={d.kpiSafeSub}
          icon={ShieldCheck}
          accent="emerald"
        />
      </section>

      {/* Analytics Grid */}
      {hasData ? (
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="nude-card p-6 xl:col-span-2">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
                  {d.distTitle}
                </h3>
                <p className={`text-xs text-espresso-500 ${isTe ? 'font-telugu' : ''}`}>
                  {d.distSub}
                </p>
              </div>
              <span className="rounded-lg border border-sand-200 bg-ivory-100 px-2.5 py-1 text-xs font-semibold text-espresso-700">
                {d.realDataBadge}
              </span>
            </div>
            <DistributionDonutChart
              scams={stats.scams}
              suspicious={stats.suspicious}
              safe={stats.safe}
            />
          </div>

          <div className="nude-card p-6">
            <div className="mb-4">
              <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
                {d.langTitle}
              </h3>
              <p className={`text-xs text-espresso-500 ${isTe ? 'font-telugu' : ''}`}>
                {d.langSub}
              </p>
            </div>
            <HorizontalBarList items={stats.languageDistribution} type="language" />
          </div>
        </section>
      ) : (
        <section className="nude-card border-dashed border-sand-400 bg-ivory-100/60 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-espresso-900 shadow-soft-card ring-1 ring-sand-300">
            <AlertTriangle className="h-7 w-7 text-sand-600" aria-hidden="true" />
          </div>
          <h3 className={`mt-4 text-lg font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
            {d.emptyTitle}
          </h3>
          <p className={`mx-auto mt-2 max-w-lg text-sm text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {d.emptyDesc}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => onNavigate('analyzer')} className="btn-primary">
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
              {d.ctaCheck}
            </button>
            <button type="button" onClick={onRunDataset} className="btn-secondary">
              <FlaskConical className="h-4 w-4 text-sand-600" aria-hidden="true" />
              {d.ctaSample}
            </button>
          </div>
        </section>
      )}

      {/* Bottom Split: Category Chart + Recent History */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="nude-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
                {d.catTitle}
              </h3>
              <p className={`text-xs text-espresso-500 ${isTe ? 'font-telugu' : ''}`}>
                {d.catSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('intelligence')}
              className="text-xs font-bold text-espresso-900 underline decoration-sand-400 underline-offset-2 hover:text-sand-600"
            >
              {d.viewGuide}
            </button>
          </div>
          {stats.categoryDistribution.length > 0 ? (
            <HorizontalBarList items={stats.categoryDistribution} type="category" />
          ) : (
            <p className={`py-10 text-center text-sm text-espresso-500 ${isTe ? 'font-telugu' : ''}`}>
              {d.catEmpty}
            </p>
          )}
        </div>

        <div className="nude-card p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-base font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
                {d.recentTitle}
              </h3>
              <p className={`text-xs text-espresso-500 ${isTe ? 'font-telugu' : ''}`}>
                {d.recentSub}
              </p>
            </div>
            {hasData && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="inline-flex items-center gap-1 text-xs font-bold text-espresso-900 hover:text-sand-600"
              >
                {d.viewAll} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {stats.recent.length > 0 ? (
            <div className="divide-y divide-sand-200">
              {stats.recent.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelectHistoryItem(entry)}
                  className="-mx-2 flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-ivory-100"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-telugu truncate text-sm font-semibold text-espresso-900">
                      {truncateText(entry.message, 74)}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-espresso-500">
                      <span>{entry.result.language}</span>
                      <span>•</span>
                      <span className="font-mono font-semibold text-espresso-700">
                        {entry.result.riskScore}/100
                      </span>
                      <span>•</span>
                      <span>{formatRelativeTime(entry.timestamp, lang)}</span>
                    </p>
                  </div>
                  <div className="shrink-0">
                    <ClassificationBadge classification={entry.result.classification} />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className={`text-sm text-espresso-500 ${isTe ? 'font-telugu' : ''}`}>
                {d.recentEmpty}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="mt-3 text-sm font-bold text-espresso-900 underline decoration-sand-400 underline-offset-4 hover:text-sand-600"
              >
                {d.startFirst}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Supported Languages */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-espresso-900">
          <Globe2 className="h-4 w-4 text-sand-600" aria-hidden="true" />
          <h3 className={isTe ? 'font-telugu' : ''}>{d.supportedTitle}</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SUPPORTED_LANGUAGES.map((item) => (
            <div key={item.code} className="nude-card-hover p-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className={`text-sm font-bold text-espresso-950 ${isTe ? 'font-telugu' : ''}`}>
                  {isTe ? item.nameTe : item.nameEn}
                </h4>
                <span className="font-telugu rounded-lg border border-sand-200 bg-ivory-100 px-2.5 py-0.5 text-xs font-semibold text-espresso-700">
                  {item.native}
                </span>
              </div>
              <p className={`mt-2 text-xs leading-relaxed text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
                {isTe ? item.descTe : item.descEn}
              </p>
              <p className="font-telugu mt-3 truncate rounded-lg bg-ivory-100 px-3 py-2 text-xs text-espresso-800">
                “{item.sampleHint}”
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
