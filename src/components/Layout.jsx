import React, { useState } from 'react';
import {
  Database,
  Globe,
  History,
  Info,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  PhoneCall,
  ScanSearch,
  ShieldAlert,
  X,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { APP_META, NAV_ITEMS } from '../utils/constants.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const ICONS = {
  LayoutDashboard,
  ScanSearch,
  ShieldAlert,
  Database,
  History,
  LifeBuoy,
  Info,
};

function LanguageSwitch({ compact = false }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      className={`inline-flex shrink-0 items-center rounded-xl border border-sand-300 bg-ivory-100 p-1 ${
        compact ? 'text-xs' : 'text-xs'
      }`}
      role="group"
      aria-label={t.switchLabel}
    >
      <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-espresso-600 sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`min-h-[34px] rounded-lg px-2.5 py-1 font-bold transition-all ${
          lang === 'en'
            ? 'bg-espresso-900 text-ivory-50 shadow-sm'
            : 'text-espresso-700 hover:bg-ivory-200'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('te')}
        aria-pressed={lang === 'te'}
        className={`font-telugu min-h-[34px] rounded-lg px-2.5 py-1 font-bold leading-none transition-all ${
          lang === 'te'
            ? 'bg-espresso-900 text-ivory-50 shadow-sm'
            : 'text-espresso-700 hover:bg-ivory-200'
        }`}
      >
        తెలుగు
      </button>
    </div>
  );
}

export default function Layout({
  activePage,
  onNavigate,
  historyCount,
  hasActiveResult,
  backendStatus,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, isTe } = useLanguage();

  const handleNavClick = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = ICONS[item.icon] || LayoutDashboard;
        const isActive = activePage === item.id;
        const label = isTe ? item.labelTe : item.labelEn;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`group flex min-h-[46px] w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all ${
              isActive
                ? 'bg-espresso-900 text-ivory-50 shadow-soft-card'
                : 'text-espresso-700 hover:bg-ivory-200/80 hover:text-espresso-950'
            }`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-sand-300' : 'text-espresso-500 group-hover:text-espresso-900'
                }`}
                aria-hidden="true"
              />
              <span className={`truncate ${isTe ? 'font-telugu' : ''}`}>{label}</span>
            </span>
            {item.id === 'history' && historyCount > 0 && (
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-xs font-bold ${
                  isActive
                    ? 'bg-sand-300/25 text-ivory-50'
                    : 'bg-ivory-200 text-espresso-800'
                }`}
              >
                {historyCount}
              </span>
            )}
            {item.id === 'results' && hasActiveResult && (
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  isActive ? 'bg-sand-300' : 'bg-espresso-900'
                }`}
                aria-label="Active result ready"
              />
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-ivory-50 text-espresso-900">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col border-r border-sand-200 bg-white lg:flex lg:w-[272px]">
        <div className="flex h-16 items-center border-b border-sand-200 px-4">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="text-left"
            aria-label="Go to ScamEYE Dashboard"
          >
            <Logo />
          </button>
        </div>

        {renderNavLinks()}

        {/* Emergency Helpline Card */}
        <div className="m-3 rounded-2xl border border-sand-300 bg-ivory-100 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-espresso-900">
            <PhoneCall className="h-4 w-4 text-sand-600" aria-hidden="true" />
            <span className={isTe ? 'font-telugu' : ''}>{t.helplineTitle}</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-espresso-950">
            {APP_META.helplineNumber}
          </p>
          <p className={`text-xs text-espresso-600 ${isTe ? 'font-telugu' : ''}`}>
            {t.helplineSub}
          </p>
          <a
            href={APP_META.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs font-bold text-espresso-900 underline decoration-sand-400 underline-offset-2 hover:text-sand-600"
          >
            cybercrime.gov.in ↗
          </a>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-espresso-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-r border-sand-300 bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-sand-200 px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-espresso-700 hover:bg-ivory-200"
                aria-label={t.closeMenu}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-sand-200 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-espresso-600">
                {t.switchLabel}
              </span>
              <LanguageSwitch compact />
            </div>
            {renderNavLinks()}
            <div className="m-3 rounded-xl border border-sand-300 bg-ivory-100 p-3.5 text-xs">
              <span className="font-bold text-espresso-900">{t.helplineTitle}: </span>
              <span className="font-mono text-sm font-extrabold text-espresso-950">1930</span>
              <span className="mx-1.5 text-sand-400">•</span>
              <a
                href={APP_META.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-espresso-900 underline"
              >
                cybercrime.gov.in
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex min-h-[68px] flex-wrap items-center justify-between gap-2 border-b border-sand-200 bg-ivory-50/95 px-4 py-2 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-sand-300 bg-white text-espresso-900 hover:bg-ivory-100 lg:hidden"
              aria-label={t.openMenu}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className={`truncate text-base font-extrabold text-espresso-950 sm:text-lg ${isTe ? 'font-telugu' : ''}`}>
                {isTe ? currentNav.labelTe : currentNav.labelEn}
              </h1>
              <p className="hidden truncate text-xs font-medium text-espresso-500 sm:block">
                ScamEYE · {APP_META.event} ({APP_META.problemStatement})
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {backendStatus && (
              <span
                title={backendStatus.reason || ''}
                className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold xl:inline-flex ${
                  backendStatus.modelAvailable
                    ? 'border-safe-border bg-safe-bg text-safe-text'
                    : 'border-sand-300 bg-ivory-100 text-espresso-700'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendStatus.modelAvailable ? 'bg-safe-solid' : 'bg-sand-500'
                  }`}
                  aria-hidden="true"
                />
                {backendStatus.modelAvailable
                  ? isTe
                    ? 'హైబ్రిడ్ ML + నియమాలు'
                    : 'Hybrid ML + Rules'
                  : isTe
                    ? 'నియమ ఫాల్‌బ్యాక్'
                    : 'Rule-Based Fallback'}
              </span>
            )}
            <LanguageSwitch />

            {activePage !== 'awareness' && (
              <button
                type="button"
                onClick={() => onNavigate('awareness')}
                className="btn-secondary hidden !px-3.5 !py-2 !text-xs sm:inline-flex"
              >
                <LifeBuoy className="h-4 w-4 text-sand-600" aria-hidden="true" />
                <span className={isTe ? 'font-telugu' : ''}>{t.needHelp}</span>
              </button>
            )}

            {activePage !== 'analyzer' && (
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="btn-primary !px-3.5 !py-2 !text-xs sm:!px-4 sm:!text-sm"
              >
                <ScanSearch className="h-4 w-4" aria-hidden="true" />
                <span className={`hidden sm:inline ${isTe ? 'font-telugu' : ''}`}>
                  {t.quickCheck}
                </span>
                <span className="sm:hidden">{isTe ? 'తనిఖీ' : 'Check'}</span>
              </button>
            )}
          </div>
        </header>

        {/* Page View */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-sand-200 bg-ivory-100/70 px-4 py-4 text-center text-xs text-espresso-600 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <p>
              <strong className="text-espresso-900">ScamEYE</strong> — {APP_META.event} ({APP_META.problemStatement})
            </p>
            <p className={isTe ? 'font-telugu' : ''}>{t.footerRight}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
