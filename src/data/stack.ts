import type { LocalizedText } from './profile.ts';

export type StackGroupKey = 'frontend' | 'backend' | 'databases' | 'tools';

export interface StackGroup {
  readonly key: StackGroupKey;
  readonly label: LocalizedText;
  readonly items: readonly string[];
}

export const STACK_GROUPS: readonly StackGroup[] = [
  {
    key: 'frontend',
    label: {
      es: 'Frontend',
      en: 'Frontend',
    },
    items: ['TypeScript', 'HTML semántico', 'CSS nativo', 'Astro', 'Accesibilidad WCAG 2.2'],
  },
  {
    key: 'backend',
    label: {
      es: 'Backend',
      en: 'Backend',
    },
    items: ['Node.js', 'APIs REST', 'Autenticación y seguridad HTTP', 'Validación de esquemas'],
  },
  {
    key: 'databases',
    label: {
      es: 'Bases de datos',
      en: 'Databases',
    },
    items: ['PostgreSQL', 'SQLite', 'Modelado relacional', 'Migraciones'],
  },
  {
    key: 'tools',
    label: {
      es: 'Herramientas',
      en: 'Tools',
    },
    items: ['Git', 'GitHub Actions', 'pnpm', 'Docker', 'Lighthouse CI'],
  },
];
