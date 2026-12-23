import { useCallback, useEffect, useMemo, useState } from 'react';
import { HISTORY_STORAGE_KEY } from '../utils/constants.js';
import { analyzeMessage } from '../engine/scamDetector.js';
import { SAMPLE_MESSAGES } from '../data/sampleMessages.js';

function loadInitialHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useAnalysisHistory() {
  const [history, setHistory] = useState(loadInitialHistory);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }, [history]);

  const addEntry = useCallback((message, result, source = 'manual') => {
    const entry = {
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      message,
      source,
      timestamp: result?.metadata?.analyzedAt || new Date().toISOString(),
      result,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 200));
    return entry;
  }, []);

  const removeEntry = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  /**
   * Runs the REAL detection engine on all synthetic sample messages and records
   * the actual computed outputs (no fabricated/invented dashboard numbers).
   */
  const runDatasetEvaluation = useCallback(() => {
    const evaluated = SAMPLE_MESSAGES.map((sample, index) => {
      const result = analyzeMessage(sample.message);
      const offsetMs = index * 1000;
      const timestamp = new Date(Date.now() - offsetMs).toISOString();
      return {
        id: `sample-${sample.id}-${Date.now()}`,
        message: sample.message,
        source: 'dataset',
        sampleTitle: sample.title,
        expectedClassification: sample.expectedClassification,
        timestamp,
        result: {
          ...result,
          metadata: {
            ...result.metadata,
            analyzedAt: timestamp,
          },
        },
      };
    });

    setHistory((prev) => {
      // Avoid duplicating an already loaded dataset batch by keeping manual entries
      const manualOnly = prev.filter((item) => item.source !== 'dataset');
      return [...manualOnly, ...evaluated].slice(0, 200);
    });

    return evaluated;
  }, []);

  const stats = useMemo(() => {
    const total = history.length;
    let scams = 0;
    let suspicious = 0;
    let safe = 0;
    let totalScore = 0;

    const languageMap = {};
    const categoryMap = {};

    for (const entry of history) {
      const res = entry.result;
      if (!res) continue;

      totalScore += res.riskScore || 0;
      if (res.classification === 'SCAM') scams += 1;
      else if (res.classification === 'SUSPICIOUS') suspicious += 1;
      else safe += 1;

      const lang = res.language || 'Unknown';
      languageMap[lang] = (languageMap[lang] || 0) + 1;

      if (res.classification !== 'SAFE' && res.primaryCategory) {
        categoryMap[res.primaryCategory] = (categoryMap[res.primaryCategory] || 0) + 1;
      }
    }

    const avgRiskScore = total > 0 ? Math.round(totalScore / total) : 0;

    const languageDistribution = Object.entries(languageMap)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    const categoryDistribution = Object.entries(categoryMap)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return {
      total,
      scams,
      suspicious,
      safe,
      avgRiskScore,
      languageDistribution,
      categoryDistribution,
      recent: history.slice(0, 6),
    };
  }, [history]);

  return {
    history,
    stats,
    addEntry,
    removeEntry,
    clearHistory,
    runDatasetEvaluation,
  };
}
