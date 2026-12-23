import React from 'react';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Safely renders a message string with high-contrast inline highlights
 * without ever injecting raw HTML (prevents XSS from pasted scam messages).
 */
export default function HighlightedMessage({ text = '', phrases = [], classification = 'SAFE' }) {
  if (!text) return null;

  const validPhrases = [...new Set(phrases)]
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter((p) => p.length >= 2 && !p.includes('hidden characters'))
    .sort((a, b) => b.length - a.length);

  if (!validPhrases.length) {
    return (
      <p className="font-telugu whitespace-pre-wrap break-words text-base leading-relaxed text-espresso-900">
        {text}
      </p>
    );
  }

  const pattern = new RegExp(`(${validPhrases.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  const highlightClass =
    classification === 'SCAM'
      ? 'bg-danger-bg text-danger-text border-b-2 border-danger-solid'
      : 'bg-warn-bg text-warn-text border-b-2 border-warn-solid';

  return (
    <p className="font-telugu whitespace-pre-wrap break-words text-base leading-relaxed text-espresso-900">
      {parts.map((part, idx) => {
        const isMatch = validPhrases.some(
          (p) => p.toLowerCase() === part.toLowerCase()
        );
        if (!isMatch) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        return (
          <mark
            key={idx}
            className={`rounded px-1 py-0.5 font-semibold ${highlightClass}`}
          >
            {part}
          </mark>
        );
      })}
    </p>
  );
}
