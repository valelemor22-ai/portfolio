import type { Locale } from '../i18n/locales.ts';

export type LocalizedText = Readonly<Record<Locale, string>>;

export interface ProfileData {
  readonly name: string;
  readonly role: LocalizedText;
  readonly valueProposition: LocalizedText;
  readonly location: LocalizedText;
  readonly availability: LocalizedText;
  readonly email: string;
  readonly githubUrl: string;
  readonly linkedinUrl: string;
  readonly cv: Readonly<Record<Locale, string>>;
  readonly coreStack: readonly string[];
}

export const PROFILE: ProfileData = {
  name: 'Nombre Apellido',
  role: {
    es: 'Full Stack Developer',
    en: 'Full Stack Developer',
  },
  valueProposition: {
    es: '[PLACEHOLDER] Desarrollo aplicaciones web full stack priorizando arquitectura clara, seguridad por diseño, accesibilidad WCAG 2.2 AA y rendimiento medible.',
    en: '[PLACEHOLDER] I build full stack web applications focused on clear architecture, security by design, WCAG 2.2 AA accessibility, and measurable performance.',
  },
  location: {
    es: '[PLACEHOLDER] Ciudad, País (Remoto / Híbrido)',
    en: '[PLACEHOLDER] City, Country (Remote / Hybrid)',
  },
  availability: {
    es: '[PLACEHOLDER] Disponible para oportunidades Full Stack',
    en: '[PLACEHOLDER] Available for Full Stack opportunities',
  },
  email: 'hello@example.com',
  githubUrl: 'https://github.com/example',
  linkedinUrl: 'https://www.linkedin.com/in/example',
  cv: {
    es: '/cv/es.pdf',
    en: '/cv/en.pdf',
  },
  coreStack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Astro'],
};
