import type { Locale } from '../i18n/locales.ts';

export type LocalizedText = Readonly<Record<Locale, string>>;

export interface ProfileData {
  readonly name: string;
  readonly role: LocalizedText;
  readonly heroLead: LocalizedText;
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
  name: 'Valentino Lemor',
  role: {
    es: 'Desarrollador Full Stack y Backend',
    en: 'Full Stack & Backend Developer',
  },
  heroLead: {
    es: 'Estudiante de 3.er año de Ingeniería en Sistemas (UNLaR). Desarrollo plataformas Full Stack y APIs seguras con Python (FastAPI, Django, Flask), Java/Spring Boot, Angular, React y MySQL.',
    en: '3rd-year Information Systems Engineering student (UNLaR). I build Full Stack platforms and secure APIs with Python (FastAPI, Django, Flask), Java/Spring Boot, Angular, React & MySQL.',
  },
  valueProposition: {
    es: 'Desarrollador Full Stack y Backend, estudiante avanzado (3.er año) de Ingeniería en Sistemas de Información (UNLaR). Experiencia práctica diseñando plataformas modulares y APIs RESTful seguras con Python (FastAPI, Django REST Framework, Flask, SQLAlchemy 2.0, Celery/Redis) y Java (Spring Boot, Spring Security, Hibernate/JPA), autenticación JWT/2FA TOTP, control de acceso RBAC, bases de datos relacionales (MySQL 8, PostgreSQL) e interfaces en Angular, React.js, TypeScript y Astro.',
    en: 'Full Stack and Backend Developer, advanced (3rd-year) Information Systems Engineering student at UNLaR. Hands-on experience designing modular platforms and secure RESTful APIs with Python (FastAPI, Django REST Framework, Flask, SQLAlchemy 2.0, Celery/Redis) and Java (Spring Boot, Spring Security, Hibernate/JPA), JWT/TOTP 2FA authentication, RBAC authorization, relational databases (MySQL 8, PostgreSQL), and frontend interfaces with Angular, React.js, TypeScript, and Astro.',
  },
  location: {
    es: 'La Rioja, Argentina (Disponible para modalidad remota)',
    en: 'La Rioja, Argentina (Available for remote work)',
  },
  availability: {
    es: 'Disponible para posiciones Backend o Full Stack en modalidad remota',
    en: 'Available for remote Backend or Full Stack positions',
  },
  email: 'valentinolemor.dev@gmail.com',
  githubUrl: 'https://github.com/valelemor22-ai',
  linkedinUrl: 'https://www.linkedin.com/in/valentino-lemor-884665382',
  cv: {
    es: '/cv/es.pdf',
    en: '/cv/en.pdf',
  },
  coreStack: [
    'Python',
    'FastAPI',
    'Django REST',
    'Spring Boot',
    'Angular',
    'React.js',
    'MySQL',
    'Docker',
  ],
};
