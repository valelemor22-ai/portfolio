import { PROFILE } from '../data/profile.ts';
import { STACK_GROUPS } from '../data/stack.ts';
import type { Locale } from '../i18n/locales.ts';
import { homePath } from '../i18n/routes.ts';
import { toAbsoluteUrl } from './seo.ts';

export interface PersonJsonLd {
  readonly '@context': 'https://schema.org';
  readonly '@type': 'Person';
  readonly name: string;
  readonly jobTitle: string;
  readonly description: string;
  readonly url: string;
  readonly sameAs: readonly string[];
  readonly knowsAbout: readonly string[];
}

export function buildPersonJsonLd(site: URL | string, locale: Locale): PersonJsonLd {
  const knowsAbout = Array.from(
    new Set([...PROFILE.coreStack, ...STACK_GROUPS.flatMap((group) => group.items)]),
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    jobTitle: PROFILE.role[locale],
    description: PROFILE.valueProposition[locale],
    url: toAbsoluteUrl(homePath(locale), site),
    sameAs: [PROFILE.githubUrl, PROFILE.linkedinUrl],
    knowsAbout,
  };
}

const JSON_LD_ESCAPE_MAP: Readonly<Record<string, string>> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (ch) => JSON_LD_ESCAPE_MAP[ch] ?? ch,
  );
}
