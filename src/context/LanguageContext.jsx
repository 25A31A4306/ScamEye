import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UI_LANG_STORAGE_KEY } from '../utils/constants.js';
import { TRANSLATIONS } from '../data/translations.js';

const LanguageContext = createContext(null);

function loadStoredLanguage() {
  try {
    const saved = window.localStorage.getItem(UI_LANG_STORAGE_KEY);
    return saved === 'te' ? 'te' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(loadStoredLanguage);

  const setLang = useCallback((nextLang) => {
    const safeLang = nextLang === 'te' ? 'te' : 'en';
    setLangState(safeLang);
    try {
      window.localStorage.setItem(UI_LANG_STORAGE_KEY, safeLang);
    } catch {
      // Ignore storage errors gracefully
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'te' : 'en');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang === 'te' ? 'te' : 'en';
  }, [lang]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, isTe: lang === 'te' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
