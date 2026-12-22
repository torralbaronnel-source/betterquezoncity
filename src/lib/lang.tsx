/**
 * Lightweight EN/TL toggle for the site chrome (navigation, footer, common
 * labels). LGU-published content stays in its source language and is labeled
 * as such; this only translates the portal's own interface strings.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'tl';

interface LangValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Pick between an English and a Tagalog string. */
  t: (en: string, tl: string) => string;
}

const LangContext = createContext<LangValue | null>(null);
const STORAGE_KEY = 'bqc-lang';

/**
 * Tagalog is incomplete (page-by-page translation in progress), so it is
 * switched off for now: English is the only active language. Flip this to
 * true to re-enable the TL button - nothing else needs to change.
 */
export const TL_ENABLED = false;

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (!TL_ENABLED) return 'en';
    try {
      return localStorage.getItem(STORAGE_KEY) === 'tl' ? 'tl' : 'en';
    } catch {
      return 'en';
    }
  });
  const setLang = useCallback(
    (next: Lang) => {
      if (next === 'tl' && !TL_ENABLED) return;
      setLangState(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage unavailable (private mode): the choice lasts for this visit.
      }
    },
    [],
  );
  const value = useMemo<LangValue>(
    () => ({ lang, setLang, t: (en, tl) => (lang === 'tl' ? tl : en) }),
    [lang, setLang],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}

/** Top-level navigation labels (the menus themselves stay in English). */
export const NAV_LABELS_TL: Record<string, string> = {
  Home: 'Home',
  Services: 'Mga Serbisyo',
  Government: 'Pamahalaan',
  Budget: 'Budget',
  Statistics: 'Estadistika',
  News: 'Balita',
  Contact: 'Kontak',
  Search: 'Maghanap',
};
