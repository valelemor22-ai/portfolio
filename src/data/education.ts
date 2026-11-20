import type { LocalizedText } from './profile.ts';

export interface EducationEntry {
  readonly id: string;
  readonly institution: LocalizedText;
  readonly degree: LocalizedText;
  readonly startDate: string; // YYYY-MM
  readonly endDate: string | null; // YYYY-MM or null
  readonly details: LocalizedText;
}

export const EDUCATION: readonly EducationEntry[] = [
  {
    id: 'placeholder-edu-1',
    institution: {
      es: '[PLACEHOLDER] Universidad / Centro de Formación',
      en: '[PLACEHOLDER] University / Educational Institution',
    },
    degree: {
      es: '[PLACEHOLDER] Grado en Ingeniería de Software / Desarrollo de Aplicaciones Web',
      en: '[PLACEHOLDER] B.S. in Software Engineering / Web Application Development',
    },
    startDate: '2018-09',
    endDate: '2022-06',
    details: {
      es: '[PLACEHOLDER] Especialización en arquitectura web, bases de datos relacionales y sistemas distribuidos.',
      en: '[PLACEHOLDER] Focus on web architecture, relational databases, and distributed systems.',
    },
  },
];
