import { analyzeMessage as analyzeLocalRule } from '../engine/scamDetector.js';

const DEFAULT_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS) || 8000;

/**
 * Resolves the configured FastAPI backend base URL.
 *
 * Production safety:
 * - Never falls back to localhost in a production build so Firebase Hosting
 *   never breaks waiting on a user's unreachable localhost:8000.
 * - Set VITE_API_BASE_URL (HTTPS Cloud Run URL) to enable the live backend.
 */
export function getApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  return null;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth() {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return {
      configured: false,
      reachable: false,
      modelAvailable: false,
      decisionMode: 'rule-based-fallback',
      backendVersion: null,
      modelVersion: 'v1.0-baseline',
      reason: 'No backend URL configured — running local rule-based baseline.',
    };
  }

  try {
    const res = await fetchWithTimeout(`${baseUrl}/health`, { method: 'GET' }, 4500);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    return {
      configured: true,
      reachable: true,
      modelAvailable: Boolean(data.modelAvailable),
      decisionMode: data.decisionMode || 'rule-based-fallback',
      backendVersion: data.backendVersion || null,
      modelVersion: data.modelVersion || null,
      reason: data.modelStatusReason || '',
    };
  } catch (err) {
    return {
      configured: true,
      reachable: false,
      modelAvailable: false,
      decisionMode: 'rule-based-fallback',
      backendVersion: null,
      modelVersion: null,
      reason: err?.name === 'AbortError' ? 'Health check timed out.' : 'Backend unreachable.',
    };
  }
}

/**
 * Analyzes a message via the FastAPI hybrid ML + rule backend when configured,
 * and falls back cleanly & transparently to the local JS rule engine otherwise.
 * Never invents ML predictions.
 */
export async function analyzeMessageHybrid(messageText) {
  const baseUrl = getApiBaseUrl();

  if (baseUrl) {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ message: messageText }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.detail || `Backend returned HTTP ${res.status}`);
      }

      const data = await res.json();
      return {
        ...data,
        apiError: null,
        usedFallback: false,
      };
    } catch (err) {
      const local = analyzeLocalRule(messageText);
      return {
        ...local,
        mlPrediction: null,
        rulePrediction: {
          classification: local.classification,
          riskScore: local.riskScore,
          indicatorCount: local.detectedIndicators?.length || 0,
        },
        decisionSource: 'rule-based-fallback',
        isModelAvailable: false,
        modelVersion: local.modelInfo?.version || 'v1.0-baseline',
        backendVersion: null,
        usedFallback: true,
        apiError:
          err?.name === 'AbortError'
            ? 'Backend request timed out — used local rule-based fallback.'
            : `${err?.message || 'Backend unavailable'} — used local rule-based fallback.`,
      };
    }
  }

  // Pure static / offline client-side baseline
  const local = analyzeLocalRule(messageText);
  return {
    ...local,
    mlPrediction: null,
    rulePrediction: {
      classification: local.classification,
      riskScore: local.riskScore,
      indicatorCount: local.detectedIndicators?.length || 0,
    },
    decisionSource: 'rule-based-fallback',
    isModelAvailable: false,
    modelVersion: local.modelInfo?.version || 'v1.0-baseline',
    backendVersion: null,
    usedFallback: false,
    apiError: null,
  };
}
