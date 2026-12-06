import { createContext, useContext, useEffect, useState } from 'react';

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('ouvrier-language') === 'mg' ? 'mg' : 'fr';
    } catch {
      return 'fr';
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ouvrier-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('ouvrier-theme', theme); } catch {}
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('ouvrier-language', language); } catch {}
  }, [language]);

  const toggleTheme = () => setTheme(current => current === 'dark' ? 'light' : 'dark');

  return (
    <PreferencesContext.Provider value={{ language, setLanguage, theme, toggleTheme }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences doit être utilisé dans PreferencesProvider');
  return context;
}
