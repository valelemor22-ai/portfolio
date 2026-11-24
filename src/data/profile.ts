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
    es: 'Estudiante de 3.er año de Ingeniería en Sistemas (UNLaR). Diseño APIs REST seguras con Java/Spring Boot y Python/Django, bases de datos SQL e interfaces en React, Angular y Astro.',
    en: '3rd-year Information Systems Engineering student (UNLaR). I build secure REST APIs with Java/Spring Boot and Python/Django, SQL databases, and React, Angular & Astro interfaces.',
  },
  valueProposition: {
    es: 'Desarrollador Full Stack y Backend, estudiante avanzado (3.er año) de Ingeniería en Sistemas de Información (UNLaR). Experiencia práctica en diseño y construcción de APIs RESTful seguras con Java (Spring Boot, Spring Security, Hibernate/JPA) y Python (Django REST Framework, Flask), autenticación JWT, control de acceso basado en roles (RBAC), bases de datos SQL/NoSQL (PostgreSQL, MySQL, MariaDB, MongoDB) y desarrollo Frontend con React.js, Angular, TypeScript, JavaScript y Astro.',
    en: 'Full Stack and Backend Developer, advanced (3rd-year) Information Systems Engineering student at UNLaR. Hands-on experience designing and building secure RESTful APIs with Java (Spring Boot, Spring Security, Hibernate/JPA) and Python (Django REST Framework, Flask), JWT authentication, role-based access control (RBAC), SQL/NoSQL databases (PostgreSQL, MySQL, MariaDB, MongoDB), and frontend interfaces with React.js, Angular, TypeScript, JavaScript, and Astro.',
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
    'Java',
    'Spring Boot',
    'Python',
    'Django REST',
    'React.js',
    'Angular',
    'PostgreSQL',
    'Docker',
  ],
};
