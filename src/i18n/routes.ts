import { getAlternateLocale, type Locale } from './locales.ts';

export const SECTION_ANCHORS = {
  work: '#work',
  experience: '#experience',
  stack: '#stack',
  contact: '#contact',
} as const;

export type SectionKey = keyof typeof SECTION_ANCHORS;

export const SECTION_ORDER: readonly SectionKey[] = [
  'work',
  'experience',
  'stack',
  'contact',
];

export interface TranslatableProjectRef {
  readonly locale: Locale;
  readonly slug: string;
  readonly translationKey: string;
}

export function homePath(locale: Locale): string {
  return locale === 'es' ? '/' : '/en/';
}

export function certificationsPath(locale: Locale): string {
  return locale === 'es' ? '/certificados/' : '/en/certificates/';
}

export function sectionPath(locale: Locale, section: SectionKey): string {
  return `${homePath(locale)}${SECTION_ANCHORS[section]}`;
}

export function projectPath(locale: Locale, slug: string): string {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid project slug "${slug}". Expected lowercase kebab-case.`);
  }
  const prefix = locale === 'es' ? '/proyectos' : '/en/projects';
  return `${prefix}/${slug}/`;
}

export function resolveAlternateProjectPath(
  translationKey: string,
  currentLocale: Locale,
  entries: readonly TranslatableProjectRef[],
): string {
  const targetLocale = getAlternateLocale(currentLocale);
  const match = entries.find(
    (entry) => entry.translationKey === translationKey && entry.locale === targetLocale,
  );
  if (!match) {
    throw new Error(
      `Missing "${targetLocale}" translation for project translationKey "${translationKey}".`,
    );
  }
  return projectPath(targetLocale, match.slug);
}
