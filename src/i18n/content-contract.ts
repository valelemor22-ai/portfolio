import type { Locale } from './locales.ts';

export const REQUIRED_PROJECT_H2: Readonly<Record<Locale, readonly string[]>> = {
  es: [
    'Problema',
    'Arquitectura y decisiones',
    'Retos',
    'Resultados',
  ],
  en: [
    'Problem',
    'Architecture and decisions',
    'Challenges',
    'Outcomes',
  ],
};

export const PLACEHOLDER_PATTERNS: readonly RegExp[] = [
  /\[PLACEHOLDER\]/i,
  /\bTODO\b/,
  /\bFIXME\b/,
  /example\.com/i,
  /github\.com\/example\b/i,
  /linkedin\.com\/in\/example\b/i,
  /\bNombre Apellido\b/,
];

export function hasPlaceholderToken(text: string): string | null {
  for (const pattern of PLACEHOLDER_PATTERNS) {
    const match = pattern.exec(text);
    if (match) {
      return match[0];
    }
  }
  return null;
}

export function isAllowedMarkdownHref(rawHref: string): boolean {
  const href = rawHref.trim();
  if (href.length === 0) {
    return false;
  }
  return (
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('/') ||
    href.startsWith('#')
  );
}
