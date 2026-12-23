import React from 'react';

export default function StatCard({ label, value, sublabel, icon: Icon, accent = 'espresso', onClick }) {
  const accentMap = {
    espresso: {
      iconBg: 'bg-ivory-100 text-espresso-900 border-sand-300',
      valueText: 'text-espresso-900',
      ring: 'hover:border-espresso-700',
    },
    rose: {
      iconBg: 'bg-danger-bg text-danger-text border-danger-border',
      valueText: 'text-danger-text',
      ring: 'hover:border-danger-solid',
    },
    amber: {
      iconBg: 'bg-warn-bg text-warn-text border-warn-border',
      valueText: 'text-warn-text',
      ring: 'hover:border-warn-solid',
    },
    emerald: {
      iconBg: 'bg-safe-bg text-safe-text border-safe-border',
      valueText: 'text-safe-text',
      ring: 'hover:border-safe-solid',
    },
  };

  const styles = accentMap[accent] || accentMap.espresso;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`nude-card w-full min-w-0 p-5 text-left transition-all duration-200 ${styles.ring} ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-soft-hover' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
            {label}
          </p>
          <p className={`mt-2 font-mono text-3xl font-extrabold tracking-tight ${styles.valueText}`}>
            {value}
          </p>
          {sublabel && (
            <p className="mt-1.5 text-xs font-medium text-espresso-600">{sublabel}</p>
          )}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${styles.iconBg}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
