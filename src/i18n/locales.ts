export const LOCALES = ['es', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';

export interface LocaleMetadata {
  readonly code: string;
  readonly nativeName: string;
}

export const LOCALE_METADATA: Readonly<Record<Locale, LocaleMetadata>> = {
  es: {
    code: 'ES',
    nativeName: 'Español',
  },
  en: {
    code: 'EN',
    nativeName: 'English',
  },
};

export function getAlternateLocale(locale: Locale): Locale {
  return locale === 'es' ? 'en' : 'es';
}
