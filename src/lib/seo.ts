import type { Locale } from '../i18n/locales.ts';

export interface AlternateLink {
  readonly hreflang: 'es' | 'en' | 'x-default';
  readonly href: string;
}

export interface CanonicalAndAlternates {
  readonly canonical: string;
  readonly alternates: readonly AlternateLink[];
}

export interface SeoRouteInput {
  readonly site: URL | string;
  readonly locale: Locale;
  readonly currentPath: string;
  readonly alternatePath: string;
}

export function toAbsoluteUrl(pathname: string, site: URL | string): string {
  const base = typeof site === 'string' ? new URL(site) : site;
  return new URL(pathname, base).href;
}

export function buildCanonicalAndAlternates(
  input: SeoRouteInput,
): CanonicalAndAlternates {
  const canonical = toAbsoluteUrl(input.currentPath, input.site);
  const alternate = toAbsoluteUrl(input.alternatePath, input.site);

  const esHref = input.locale === 'es' ? canonical : alternate;
  const enHref = input.locale === 'en' ? canonical : alternate;

  return {
    canonical,
    alternates: [
      { hreflang: 'es', href: esHref },
      { hreflang: 'en', href: enHref },
      { hreflang: 'x-default', href: esHref },
    ],
  };
}
