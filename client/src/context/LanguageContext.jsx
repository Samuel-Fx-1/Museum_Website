import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dictionary } from '../i18n/dictionary';

const STORAGE_KEY = 'museum.language';
const SUPPORTED = ['en', 'rw'];

const LanguageContext = createContext(null);

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return SUPPORTED.includes(stored) ? stored : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readStoredLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Private mode or full storage: the toggle still works for this visit.
    }
    document.documentElement.lang = language;
    document.title =
      dictionary[language]['brand.documentTitle'] || dictionary.en['brand.documentTitle'];
  }, [language]);

  const t = useCallback(
    (key) => {
      const table = dictionary[language] || dictionary.en;
      return table[key] ?? dictionary.en[key] ?? key;
    },
    [language],
  );

  // Pick the text for the active language from a { en, rw } field.
  const pick = useCallback(
    (value) => {
      if (value === null || value === undefined) return '';
      if (typeof value === 'string') return value;
      return value[language] ?? value.en ?? value.rw ?? '';
    },
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, t, pick }),
    [language, t, pick],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return context;
}
