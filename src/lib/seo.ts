import { PROFILE } from '../data/profile.ts';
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

export interface SeoMetadataInput extends SeoRouteInput {
  readonly title: string;
  readonly description: string;
  readonly noindex?: boolean;
  readonly ogType?: 'website' | 'article';
  readonly ogImagePath?: string;
  readonly ogImageAlt?: string;
}

export interface SeoMetadata {
  readonly title: string;
  readonly description: string;
  readonly noindex: boolean;
  readonly canonical: string | null;
  readonly alternates: readonly AlternateLink[];
  readonly og: {
    readonly type: 'website' | 'article';
    readonly siteName: string;
    readonly title: string;
    readonly description: string;
    readonly url: string;
    readonly image: string;
    readonly imageWidth: string;
    readonly imageHeight: string;
    readonly imageAlt: string;
    readonly locale: string;
    readonly alternateLocale: string;
  };
  readonly twitter: {
    readonly card: 'summary_large_image';
    readonly title: string;
    readonly description: string;
    readonly image: string;
    readonly imageAlt: string;
  };
}

export const DEFAULT_OG_IMAGE_PATH = '/og/default.png';
export const DEFAULT_OG_IMAGE_WIDTH = '1200';
export const DEFAULT_OG_IMAGE_HEIGHT = '630';

const OG_LOCALE: Readonly<Record<Locale, string>> = {
  es: 'es_ES',
  en: 'en_US',
};

const OG_IMAGE_ALT: Readonly<Record<Locale, string>> = {
  es: `${PROFILE.name} — ${PROFILE.role.es}`,
  en: `${PROFILE.name} — ${PROFILE.role.en}`,
};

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

export function buildSeoMetadata(input: SeoMetadataInput): SeoMetadata {
  const noindex = Boolean(input.noindex);
  const ogType = input.ogType ?? 'website';
  const imageUrl = toAbsoluteUrl(input.ogImagePath ?? DEFAULT_OG_IMAGE_PATH, input.site);
  const imageAlt = input.ogImageAlt?.trim() || OG_IMAGE_ALT[input.locale];
  const pageUrl = toAbsoluteUrl(input.currentPath, input.site);
  const links = noindex ? null : buildCanonicalAndAlternates(input);
  const altLocale: Locale = input.locale === 'es' ? 'en' : 'es';

  return {
    title: input.title,
    description: input.description,
    noindex,
    canonical: links?.canonical ?? null,
    alternates: links?.alternates ?? [],
    og: {
      type: ogType,
      siteName: PROFILE.name,
      title: input.title,
      description: input.description,
      url: pageUrl,
      image: imageUrl,
      imageWidth: DEFAULT_OG_IMAGE_WIDTH,
      imageHeight: DEFAULT_OG_IMAGE_HEIGHT,
      imageAlt,
      locale: OG_LOCALE[input.locale],
      alternateLocale: OG_LOCALE[altLocale],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      image: imageUrl,
      imageAlt,
    },
  };
}
