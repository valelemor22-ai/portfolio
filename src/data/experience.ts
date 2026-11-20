import type { Locale } from '../i18n/locales.ts';
import type { LocalizedText } from './profile.ts';

export interface ExperienceEntry {
  readonly id: string;
  readonly company: string;
  readonly role: LocalizedText;
  readonly startDate: string; // YYYY-MM
  readonly endDate: string | null; // YYYY-MM or null for present
  readonly location: LocalizedText;
  readonly summary: LocalizedText;
  readonly highlights: Readonly<Record<Locale, readonly string[]>>;
  readonly stack: readonly string[];
}

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    id: 'placeholder-exp-1',
    company: '[PLACEHOLDER] Empresa Tecnológica A',
    role: {
      es: 'Full Stack Developer',
      en: 'Full Stack Developer',
    },
    startDate: '2024-01',
    endDate: null,
    location: {
      es: 'Remoto',
      en: 'Remote',
    },
    summary: {
      es: '[PLACEHOLDER] Diseño y mantenimiento de servicios backend e interfaces web con foco en estabilidad, tipado estricto y pruebas automatizadas.',
      en: '[PLACEHOLDER] Design and maintenance of backend services and web interfaces focused on reliability, strict typing, and automated testing.',
    },
    highlights: {
      es: [
        '[PLACEHOLDER] Definición de contratos de API y validación de datos extremo a extremo.',
        '[PLACEHOLDER] Mejora de accesibilidad, rendimiento de carga y automatización de despliegues en CI.',
      ],
      en: [
        '[PLACEHOLDER] Defined API contracts and end-to-end data validation.',
        '[PLACEHOLDER] Improved accessibility, loading performance, and CI deployment automation.',
      ],
    },
    stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
  },
  {
    id: 'placeholder-exp-2',
    company: '[PLACEHOLDER] Estudio de Producto B',
    role: {
      es: 'Desarrollador Web Full Stack',
      en: 'Full Stack Web Developer',
    },
    startDate: '2022-03',
    endDate: '2023-12',
    location: {
      es: 'Híbrido',
      en: 'Hybrid',
    },
    summary: {
      es: '[PLACEHOLDER] Implementación de módulos frontend accesibles y endpoints REST conectados a bases de datos relacionales.',
      en: '[PLACEHOLDER] Implemented accessible frontend modules and REST endpoints backed by relational databases.',
    },
    highlights: {
      es: [
        '[PLACEHOLDER] Refactorización de consultas SQL y modelado de esquemas con migraciones versionadas.',
        '[PLACEHOLDER] Establecimiento de suites de pruebas unitarias e integración continua.',
      ],
      en: [
        '[PLACEHOLDER] Refactored SQL queries and schema modeling with versioned migrations.',
        '[PLACEHOLDER] Established unit test suites and continuous integration checks.',
      ],
    },
    stack: ['TypeScript', 'HTML/CSS', 'Node.js', 'PostgreSQL'],
  },
];
