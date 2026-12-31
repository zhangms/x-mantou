import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export const LOCALES = ['zh-CN', 'en-US'] as const;
export type Locale = (typeof LOCALES)[number];

const STORAGE_KEY = 'xsrv.game.locale';
const TITLES: Record<Locale, string> = {
  'zh-CN': '太阳系',
  'en-US': 'Solar System',
};

function normalizeLocale(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const lower = value.toLowerCase();
  if (lower.startsWith('en')) return 'en-US';
  if (lower.startsWith('zh')) return 'zh-CN';
  return null;
}

function detectLocale(): Locale {
  try {
    const stored = normalizeLocale(localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
  } catch {
  }
  if (typeof navigator !== 'undefined') {
    for (const candidate of navigator.languages ?? [navigator.language]) {
      const match = normalizeLocale(candidate);
      if (match) return match;
    }
  }
  return 'zh-CN';
}

const LocaleContext = createContext<Locale>('zh-CN');

export function SolarI18nProvider({ children }: { children: ReactNode }) {
  const [locale] = useState(detectLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = TITLES[locale];
  }, [locale]);

  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useSolarLocale(): Locale {
  return useContext(LocaleContext);
}
