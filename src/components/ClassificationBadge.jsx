import React from 'react';
import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { getClassificationTheme } from '../utils/formatters.js';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function ClassificationBadge({
  classification,
  showRiskLevel = false,
  size = 'sm',
}) {
  const { isTe } = useLanguage();
  const theme = getClassificationTheme(classification);
  const Icon =
    classification === 'SCAM'
      ? ShieldAlert
      : classification === 'SUSPICIOUS'
        ? ShieldQuestion
        : ShieldCheck;

  const sizeClass =
    size === 'lg'
      ? 'px-4 py-1.5 text-sm gap-2'
      : 'px-3 py-1 text-xs gap-1.5';

  const labelText = isTe ? theme.labelTe : theme.label;
  const riskText = isTe ? theme.riskLabelTe : theme.riskLabel;

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border font-bold tracking-wide ${theme.badge} ${sizeClass}`}
    >
      <Icon className={size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'} aria-hidden="true" />
      <span>{showRiskLevel ? `${labelText} · ${riskText}` : labelText}</span>
    </span>
  );
}
