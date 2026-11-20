import type { Locale } from './locales.ts';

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

export function homePath(locale: Locale): string {
  return locale === 'es' ? '/' : '/en/';
}

export function sectionPath(locale: Locale, section: SectionKey): string {
  return `${homePath(locale)}${SECTION_ANCHORS[section]}`;
}

export function projectPath(locale: Locale, slug: string): string {
  const prefix = locale === 'es' ? '/proyectos' : '/en/projects';
  return `${prefix}/${slug}/`;
}
