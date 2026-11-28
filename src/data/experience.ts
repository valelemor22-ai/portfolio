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
    id: 'proyectos-practicos-backend-fullstack',
    company: 'Desarrollo de Software Independiente & Académico (UNLaR)',
    role: {
      es: 'Desarrollador Full Stack & Backend (Python / Java / Angular / React)',
      en: 'Full Stack & Backend Developer (Python / Java / Angular / React)',
    },
    startDate: '2024-03',
    endDate: null,
    location: {
      es: 'La Rioja, Argentina · Remoto',
      en: 'La Rioja, Argentina · Remote',
    },
    summary: {
      es: 'Diseño e implementación de sistemas web comerciales y APIs RESTful en Python (FastAPI, Django REST Framework, Flask) y Java (Spring Boot), modelado transaccional en MySQL/PostgreSQL e interfaces en Angular 22 y React 19.',
      en: 'Design and implementation of commercial web systems and RESTful APIs in Python (FastAPI, Django REST Framework, Flask) and Java (Spring Boot), transactional modeling on MySQL/PostgreSQL, and Angular 22 & React 19 interfaces.',
    },
    highlights: {
      es: [
        'Arquitectura de monolitos modulares y servicios REST con FastAPI, Django REST Framework, Flask y Spring Boot, aplicando autenticación JWT, sesiones opacas, 2FA TOTP y autorización RBAC.',
        'Control de concurrencia de stock, idempotencia, patrón Transactional Outbox, Kardex inmutable con trazabilidad por lote FEFO y procesamiento asíncrono con Celery y Redis sobre MySQL 8 InnoDB.',
        'Desarrollo de SPAs en Angular 22 (Standalone, Signals) y React 18/19 con bundles optimizados (< 80 KB gzip), accesibilidad WCAG 2.2 AA verificada con Playwright + axe-core y despliegues Docker Compose, Nginx y GitHub Actions.',
      ],
      en: [
        'Engineered modular monoliths and REST services with FastAPI, Django REST Framework, Flask, and Spring Boot, enforcing JWT authentication, opaque server sessions, TOTP 2FA, and RBAC authorization.',
        'Implemented stock concurrency control, idempotency, lock-free Transactional Outbox, immutable FEFO batch Kardex ledgers, and Celery/Redis background workflows backed by MySQL 8 InnoDB.',
        'Built Angular 22 (Standalone, Signals) and React 18/19 SPAs with strict budgets (< 80 KB gzip), WCAG 2.2 AA accessibility verified via Playwright + axe-core, and reproducible Docker Compose, Nginx, and GitHub Actions deployments.',
      ],
    },
    stack: [
      'Python',
      'FastAPI',
      'Django REST Framework',
      'Flask',
      'SQLAlchemy 2.0',
      'Spring Boot',
      'Angular',
      'React.js',
      'MySQL 8',
      'Celery & Redis',
      'Docker',
      'Playwright',
    ],
  },
];
