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
    company: 'Proyectos Académicos e Independientes (UNLaR / GitHub)',
    role: {
      es: 'Desarrollador Full Stack & Backend (Java / Python / React / Angular)',
      en: 'Full Stack & Backend Developer (Java / Python / React / Angular)',
    },
    startDate: '2024-03',
    endDate: null,
    location: {
      es: 'La Rioja, Argentina · Remoto',
      en: 'La Rioja, Argentina · Remote',
    },
    summary: {
      es: 'Diseño y desarrollo práctico de APIs RESTful en Java (Spring Boot) y Python (Flask / Django REST Framework), modelado de bases de datos relacionales e integración con interfaces Frontend en React.js y Angular.',
      en: 'Hands-on design and development of RESTful APIs in Java (Spring Boot) and Python (Flask / Django REST Framework), relational database modeling, and frontend integration with React.js and Angular.',
    },
    highlights: {
      es: [
        'Construcción de APIs RESTful siguiendo el patrón MVC y principios de POO con autenticación y autorización mediante JWT y Spring Security.',
        'Modelado relacional, operaciones CRUD y persistencia de datos sobre MySQL, MariaDB y PostgreSQL utilizando Hibernate/JPA y Flask-SQLAlchemy.',
        'Desarrollo de interfaces en React.js y Angular para consumo de APIs propias, pruebas de contratos HTTP con Postman, control de versiones con Git/GitHub y contenedores Docker.',
      ],
      en: [
        'Built RESTful APIs following the MVC pattern and OOP principles with JWT authentication and authorization using Spring Security.',
        'Modeled relational schemas, CRUD workflows, and data persistence across MySQL, MariaDB, and PostgreSQL with Hibernate/JPA and Flask-SQLAlchemy.',
        'Developed React.js and Angular interfaces consuming custom APIs, verified HTTP contracts with Postman, and managed version control and containers with Git/GitHub and Docker.',
      ],
    },
    stack: [
      'Java',
      'Spring Boot',
      'Spring Security',
      'Hibernate / JPA',
      'Python',
      'Django REST Framework',
      'Flask',
      'React.js',
      'Angular',
      'PostgreSQL',
      'MySQL',
      'Docker',
    ],
  },
];
