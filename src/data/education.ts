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
    id: 'unlar-ingenieria-sistemas',
    institution: {
      es: 'Universidad Nacional de La Rioja (UNLaR)',
      en: 'Universidad Nacional de La Rioja (UNLaR)',
    },
    degree: {
      es: 'Ingeniería en Sistemas de Información (3.er año — En curso)',
      en: 'Information Systems Engineering (3rd year — In progress)',
    },
    startDate: '2023-03',
    endDate: null,
    details: {
      es: 'Formación universitaria en ingeniería de software, programación orientada a objetos (POO), estructuras de datos, modelado de bases de datos relacionales y arquitectura de sistemas.',
      en: 'University engineering degree covering software engineering, object-oriented programming (OOP), data structures, relational database modeling, and systems architecture.',
    },
  },
];
