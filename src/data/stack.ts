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
    items: [
      'React.js',
      'JavaScript (ES6+)',
      'TypeScript',
      'Astro',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
    ],
  },
  {
    key: 'backend',
    label: {
      es: 'Backend (Java & Python)',
      en: 'Backend (Java & Python)',
    },
    items: [
      'Java SE',
      'Spring Boot',
      'Spring Framework',
      'Spring MVC',
      'Spring Security',
      'Hibernate / JPA',
      'Python',
      'Django',
      'Django REST Framework',
      'Flask',
      'Flask-SQLAlchemy',
      'REST APIs',
      'JWT',
    ],
  },
  {
    key: 'databases',
    label: {
      es: 'Bases de datos',
      en: 'Databases',
    },
    items: [
      'PostgreSQL',
      'MySQL',
      'MariaDB',
      'Modelado relacional',
      'Consultas SQL',
    ],
  },
  {
    key: 'tools',
    label: {
      es: 'Herramientas y metodologías',
      en: 'Tools & methodologies',
    },
    items: [
      'Git',
      'GitHub',
      'Docker',
      'Maven',
      'Postman',
      'GitHub Actions',
      'VS Code',
      'Scrum',
      'POO / Patrón MVC',
    ],
  },
];
