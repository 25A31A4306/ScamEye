export function formatDateTime(isoString, lang = 'en') {
  if (!isoString) return '—';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function formatRelativeTime(isoString, lang = 'en') {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return lang === 'te' ? 'ఇప్పుడే' : 'Just now';
  if (mins < 60) return lang === 'te' ? `${mins} ని. క్రితం` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return lang === 'te' ? `${hours} గం. క్రితం` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return lang === 'te' ? `${days} రో. క్రితం` : `${days}d ago`;
  return formatDateTime(isoString, lang);
}

export function truncateText(text, maxLength = 88) {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}…`;
}

export function getClassificationTheme(classification) {
  switch (classification) {
    case 'SCAM':
      return {
        label: 'SCAM',
        labelTe: 'మోసం',
        riskLabel: 'HIGH RISK',
        riskLabelTe: 'అధిక ప్రమాదం',
        color: '#B42318',
        text: 'text-danger-text',
        bg: 'bg-danger-bg',
        border: 'border-danger-border',
        badge: 'bg-danger-bg text-danger-text border-danger-border',
        bar: 'bg-danger-solid',
      };
    case 'SUSPICIOUS':
      return {
        label: 'SUSPICIOUS',
        labelTe: 'అనుమానాస్పదం',
        riskLabel: 'MEDIUM RISK',
        riskLabelTe: 'మధ్యస్థ ప్రమాదం',
        color: '#B4690E',
        text: 'text-warn-text',
        bg: 'bg-warn-bg',
        border: 'border-warn-border',
        badge: 'bg-warn-bg text-warn-text border-warn-border',
        bar: 'bg-warn-solid',
      };
    default:
      return {
        label: 'SAFE',
        labelTe: 'తక్కువ ప్రమాదం',
        riskLabel: 'LOW RISK',
        riskLabelTe: 'జాగ్రత్త అవసరం',
        color: '#157347',
        text: 'text-safe-text',
        bg: 'bg-safe-bg',
        border: 'border-safe-border',
        badge: 'bg-safe-bg text-safe-text border-safe-border',
        bar: 'bg-safe-solid',
      };
  }
}

export function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
