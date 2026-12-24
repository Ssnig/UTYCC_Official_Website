import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

type Lang = 'my' | 'en';

interface LanguageCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, dict: Record<string, { my?: string; en?: string } | string>) => string;
}

const LanguageContext = createContext<LanguageCtx>({
  lang: 'en',
  setLang: () => {},
  t: (key, dict) => {
    const v = dict[key];
    if (typeof v === 'string') return v;
    return v?.en ?? key;
  },
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('language');
    return saved === 'my' ? 'my' : 'en';
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem('language', l);
    document.documentElement.lang = l === 'my' ? 'my' : 'en';
  }, []);

  const t = useCallback((key: string, dict: Record<string, { my?: string; en?: string } | string>) => {
    const v = dict[key];
    if (typeof v === 'string') return v;
    if (!v) return key;
    return (lang === 'my' ? v.my : v.en) ?? v.en ?? key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
