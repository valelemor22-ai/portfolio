import type { Locale } from '../i18n/locales.ts';

export type LocalizedText = Readonly<Record<Locale, string>>;

export interface ProfileData {
  readonly name: string;
  readonly role: LocalizedText;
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
    es: 'Desarrollador Full Stack & Backend',
    en: 'Full Stack & Backend Developer',
  },
  valueProposition: {
    es: 'Estudiante de 3.er año de Ingeniería en Sistemas de Información (UNLaR) con perfil orientado a desarrollo Backend en Java (Spring Boot, Spring Security, Hibernate/JPA) y Python (Django REST Framework, Flask). Experiencia práctica diseñando APIs RESTful con autenticación JWT, bases de datos relacionales (PostgreSQL, MySQL, MariaDB), contenedores Docker e interfaces en React.js.',
    en: 'Third-year Information Systems Engineering student (UNLaR) focused on Backend development with Java (Spring Boot, Spring Security, Hibernate/JPA) and Python (Django REST Framework, Flask). Hands-on experience building RESTful APIs with JWT authentication, relational databases (PostgreSQL, MySQL, MariaDB), Docker containers, and React.js frontends.',
  },
  location: {
    es: 'La Rioja, Argentina (Modalidad remota)',
    en: 'La Rioja, Argentina (Remote available)',
  },
  availability: {
    es: 'Disponible para oportunidades Backend / Full Stack',
    en: 'Available for Backend / Full Stack opportunities',
  },
  email: 'valelemor22@gmail.com',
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
    'PostgreSQL',
    'Docker',
  ],
};
