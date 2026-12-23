import React, { useCallback, useEffect, useState } from 'react';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AnalyzerPage from './pages/AnalyzerPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import IntelligencePage from './pages/IntelligencePage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import AwarenessPage from './pages/AwarenessPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import { analyzeMessageHybrid, checkBackendHealth } from './services/scamApi.js';
import { useAnalysisHistory } from './hooks/useAnalysisHistory.js';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [activeEntry, setActiveEntry] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    configured: false,
    reachable: false,
    modelAvailable: false,
    decisionMode: 'rule-based-fallback',
    reason: 'Checking backend availability…',
  });

  const { history, stats, addEntry, removeEntry, clearHistory, runDatasetEvaluation } =
    useAnalysisHistory();

  useEffect(() => {
    let mounted = true;
    checkBackendHealth().then((status) => {
      if (mounted) setBackendStatus(status);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAnalyze = useCallback(
    async (messageText) => {
      if (!messageText?.trim()) return;
      setIsAnalyzing(true);
      try {
        const result = await analyzeMessageHybrid(messageText);
        const savedEntry = addEntry(messageText, result, 'manual');
        setActiveEntry(savedEntry);
        setActivePage('results');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } finally {
        setIsAnalyzing(false);
      }
    },
    [addEntry]
  );

  const handleRetryAnalyze = useCallback(() => {
    if (activeEntry?.message) {
      handleAnalyze(activeEntry.message);
    }
  }, [activeEntry, handleAnalyze]);

  const handleSelectEntry = useCallback((entry) => {
    setActiveEntry(entry);
    setActivePage('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRunDataset = useCallback(() => {
    const evaluated = runDatasetEvaluation();
    if (evaluated.length > 0) {
      setActiveEntry(evaluated[0]);
    }
  }, [runDatasetEvaluation]);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setActiveEntry(null);
  }, [clearHistory]);

  const handleDeleteEntry = useCallback(
    (id) => {
      removeEntry(id);
      if (activeEntry?.id === id) {
        setActiveEntry(null);
      }
    },
    [removeEntry, activeEntry]
  );

  return (
    <Layout
      activePage={activePage}
      onNavigate={handleNavigate}
      historyCount={history.length}
      hasActiveResult={Boolean(activeEntry)}
      backendStatus={backendStatus}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          stats={stats}
          onNavigate={handleNavigate}
          onSelectHistoryItem={handleSelectEntry}
          onRunDataset={handleRunDataset}
        />
      )}

      {activePage === 'analyzer' && (
        <AnalyzerPage
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
          backendStatus={backendStatus}
          latestEntry={activeEntry}
          onViewLatest={() => handleNavigate('results')}
        />
      )}

      {activePage === 'results' && (
        <ResultsPage
          entry={activeEntry}
          onNavigate={handleNavigate}
          onRetry={handleRetryAnalyze}
          isRetrying={isAnalyzing}
        />
      )}

      {activePage === 'intelligence' && (
        <IntelligencePage onTestSample={handleAnalyze} />
      )}

      {activePage === 'history' && (
        <HistoryPage
          history={history}
          onSelectEntry={handleSelectEntry}
          onDeleteEntry={handleDeleteEntry}
          onClearHistory={handleClearHistory}
          onRunDataset={handleRunDataset}
          onNavigate={handleNavigate}
        />
      )}

      {activePage === 'awareness' && <AwarenessPage />}

      {activePage === 'about' && <AboutPage />}
    </Layout>
  );
}
