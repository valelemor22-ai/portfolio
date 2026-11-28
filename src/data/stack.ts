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
      'Angular',
      'TypeScript',
      'JavaScript (ES6+)',
      'Astro',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'Accesibilidad web (WCAG 2.2 AA)',
    ],
  },
  {
    key: 'backend',
    label: {
      es: 'Backend y Arquitectura de APIs',
      en: 'Backend & API Architecture',
    },
    items: [
      'Python',
      'FastAPI',
      'Django',
      'Django REST Framework',
      'Flask',
      'SQLAlchemy 2.0',
      'Celery & Redis',
      'Java SE',
      'Spring Boot',
      'Spring Framework',
      'Spring MVC',
      'Spring Security',
      'Hibernate / JPA',
      'Maven',
      'REST APIs & OpenAPI 3.1',
      'JWT & Sesiones opacas / 2FA TOTP',
      'RBAC (Control de acceso por roles)',
      'Validación de datos y esquemas',
      'Seguridad HTTP / CSP',
    ],
  },
  {
    key: 'databases',
    label: {
      es: 'Bases de datos (SQL y NoSQL)',
      en: 'Databases (SQL & NoSQL)',
    },
    items: [
      'SQL',
      'MySQL 8 (InnoDB)',
      'PostgreSQL',
      'MariaDB',
      'MongoDB (NoSQL)',
      'Alembic (Migraciones)',
      'Modelado relacional',
      'Consultas y transacciones SQL',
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
      'Docker & Docker Compose',
      'Nginx & Gunicorn',
      'GitHub Actions (CI/CD)',
      'Pytest & Playwright (axe-core)',
      'Postman',
      'Lighthouse CI',
      'VS Code',
      'Scrum',
      'Arquitectura Modular / MVC / POO',
    ],
  },
];
