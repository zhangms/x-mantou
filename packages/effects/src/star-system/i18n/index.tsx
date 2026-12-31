import {
  createContext,
  useContext,
  type ReactNode,
} from 'react';
import en from './en-US.json';
import zh from './zh-CN.json';

export const STAR_SYSTEM_LOCALES = ['zh-CN', 'en-US'] as const;

export type StarSystemLocale = (typeof STAR_SYSTEM_LOCALES)[number];
export type MessageKey = string;
export type MessageParams = Record<string, string | number>;

const CATALOGS: Record<StarSystemLocale, Record<string, string>> = {
  'zh-CN': zh,
  'en-US': en,
};

function interpolate(template: string, params?: MessageParams) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (raw, name: string) => {
    const value = params[name];
    return value === undefined ? raw : String(value);
  });
}

export function translate(
  locale: StarSystemLocale,
  key: MessageKey,
  params?: MessageParams,
) {
  return interpolate(
    CATALOGS[locale][key] ?? CATALOGS['zh-CN'][key] ?? key,
    params,
  );
}

type I18nValue = {
  locale: StarSystemLocale;
  t: (key: MessageKey, params?: MessageParams) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function StarSystemI18nProvider({
  locale = 'zh-CN',
  children,
}: {
  locale?: StarSystemLocale;
  children: ReactNode;
}) {
  return (
    <I18nContext.Provider
      value={{
        locale,
        t: (key, params) => translate(locale, key, params),
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nValue {
  return (
    useContext(I18nContext) ?? {
      locale: 'zh-CN',
      t: (key, params) => translate('zh-CN', key, params),
    }
  );
}
