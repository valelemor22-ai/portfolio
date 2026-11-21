import type { LocalizedText } from './profile.ts';

export interface CertificationEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly issuer: string;
  readonly issueDate: string; // YYYY-MM
  readonly expirationDate?: string; // YYYY-MM
  readonly credentialId?: string;
  readonly credentialUrl?: string; // https://
  readonly skills: readonly string[];
  readonly summary?: LocalizedText;
}

export const CERTIFICATIONS: readonly CertificationEntry[] = [
  {
    id: 'mouredev-bigschool-ia-2026',
    title: {
      es: 'Iniciación al Desarrollo con IA',
      en: 'Introduction to Development with AI',
    },
    issuer: 'MoureDev / BIG School',
    issueDate: '2026-10',
    skills: ['Python', 'IA Generativa', 'Prompt Engineering'],
    summary: {
      es: 'Certificado de asistencia (4 horas) enfocado en fundamentos de inteligencia artificial generativa aplicada al desarrollo de software con Python e ingeniería de prompts.',
      en: 'Certificate of attendance (4 hours) covering generative AI fundamentals applied to software development with Python and prompt engineering.',
    },
  },
  {
    id: 'udemy-c-desde-cero',
    title: {
      es: 'Introducción a la Programación con el Lenguaje C desde Cero',
      en: 'Introduction to Programming with the C Language from Scratch',
    },
    issuer: 'Udemy',
    issueDate: '2025-11',
    skills: ['Lenguaje C', 'Programación Estructurada', 'Punteros', 'Gestión de Memoria'],
    summary: {
      es: 'Formación práctica de 11 horas en lógica algorítmica, programación estructurada, manejo de punteros y gestión de memoria en lenguaje C.',
      en: '11-hour hands-on training in algorithmic logic, structured programming, pointers, and low-level memory management in C.',
    },
  },
  {
    id: 'udemy-desarrollo-fullstack-python',
    title: {
      es: 'Desarrollo Full Stack con Python',
      en: 'Full Stack Development with Python',
    },
    issuer: 'Udemy',
    issueDate: '2025-09',
    skills: ['Python', 'Flask', 'Django', 'Django REST Framework', 'SQL'],
    summary: {
      es: 'Desarrollo de aplicaciones web y APIs REST en el ecosistema Python integrando bases de datos relacionales y autenticación.',
      en: 'Web application and REST API development in the Python ecosystem integrating relational databases and authentication.',
    },
  },
  {
    id: 'udemy-desarrollo-fullstack-java',
    title: {
      es: 'Desarrollo Full Stack con Java',
      en: 'Full Stack Development with Java',
    },
    issuer: 'Udemy',
    issueDate: '2025-07',
    skills: ['Java SE', 'Spring Boot', 'Spring Security', 'Hibernate / JPA', 'Maven'],
    summary: {
      es: 'Construcción de aplicaciones empresariales en Java aplicando programación orientada a objetos, patrón MVC, Spring Boot y persistencia con Hibernate/JPA.',
      en: 'Enterprise Java application development applying object-oriented programming, MVC architecture, Spring Boot, and Hibernate/JPA persistence.',
    },
  },
  {
    id: 'udemy-bases-de-datos',
    title: {
      es: 'Bases de Datos',
      en: 'Relational Databases & SQL',
    },
    issuer: 'Udemy',
    issueDate: '2025-05',
    skills: ['SQL', 'MySQL', 'MariaDB', 'PostgreSQL', 'Modelado Relacional'],
    summary: {
      es: 'Diseño y normalización de esquemas relacionales, integridad referencial y optimización de consultas SQL en MySQL, MariaDB y PostgreSQL.',
      en: 'Relational schema design and normalization, referential integrity, and SQL query construction across MySQL, MariaDB, and PostgreSQL.',
    },
  },
  {
    id: 'udemy-ciberseguridad-hacking-etico',
    title: {
      es: 'Ciberseguridad y Hacking Ético',
      en: 'Cybersecurity & Ethical Hacking',
    },
    issuer: 'Udemy',
    issueDate: '2025-03',
    skills: ['Ciberseguridad', 'Seguridad Web', 'Buenas Prácticas', 'Autenticación'],
    summary: {
      es: 'Fundamentos de seguridad ofensiva y defensiva, identificación de vulnerabilidades comunes en aplicaciones web y endurecimiento de servicios.',
      en: 'Offensive and defensive security fundamentals, common web application vulnerability identification, and service hardening practices.',
    },
  },
  {
    id: 'udemy-programacion-en-c',
    title: {
      es: 'Programación en C',
      en: 'C Programming',
    },
    issuer: 'Udemy',
    issueDate: '2024-11',
    skills: ['Lenguaje C', 'Algoritmos', 'Estructuras de Datos'],
    summary: {
      es: 'Fundamentos de programación imperativa, tipos de datos, estructuras de control y modularización en lenguaje C.',
      en: 'Imperative programming fundamentals, data types, control structures, and modularization in the C language.',
    },
  },
];
