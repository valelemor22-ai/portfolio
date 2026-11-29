import type { LocalizedText } from './profile.ts';

export type CertificationCategory =
  | 'backend'
  | 'frontend'
  | 'databases'
  | 'tools'
  | 'security-ai';

export const CERTIFICATION_CATEGORIES: readonly CertificationCategory[] = [
  'backend',
  'frontend',
  'databases',
  'tools',
  'security-ai',
];

export interface CertificationEntry {
  readonly id: string;
  readonly category: CertificationCategory;
  readonly title: LocalizedText;
  readonly issuer: string;
  readonly issueDate: string; // YYYY-MM
  readonly expirationDate?: string; // YYYY-MM
  readonly credentialId?: string;
  readonly credentialUrl?: string; // https://
  readonly pdfUrl?: string; // /certificates/<slug>.pdf
  readonly skills: readonly string[];
  readonly summary?: LocalizedText;
}

export const CERTIFICATIONS: readonly CertificationEntry[] = [
  {
    id: 'udemy-universidad-python',
    category: 'backend',
    title: {
      es: 'Universidad Python - Cero a Experto - Actualizado (+114 hrs)',
      en: 'Python University - Zero to Expert (+114 hrs)',
    },
    issuer: 'Udemy (Global Mentoring — Ing. Ubaldo Acosta & Ing. Marcela Gamiño)',
    issueDate: '2026-11',
    credentialId: 'UC-216da2d2-c396-4bca-a9e4-86f2f202317b',
    credentialUrl: 'https://ude.my/UC-216da2d2-c396-4bca-a9e4-86f2f202317b',
    pdfUrl: '/certificates/udemy-universidad-python.pdf',
    skills: ['Python', 'POO', 'Django', 'Flask', 'Bases de Datos SQL'],
    summary: {
      es: 'Certificado de finalización (114 horas, 29/11/2026) en programación con Python de cero a experto: POO, manejo de archivos, bases de datos SQL y desarrollo web con Django y Flask.',
      en: 'Certificate of completion (114 hours, Nov 29, 2026) covering Python from zero to expert: OOP, file handling, SQL databases, and web development with Django and Flask.',
    },
  },
  {
    id: 'todocode-introduccion-git-github',
    category: 'tools',
    title: {
      es: 'Introducción a Git y GitHub',
      en: 'Introduction to Git and GitHub',
    },
    issuer: 'TodoCode',
    issueDate: '2026-11',
    credentialUrl: 'https://todocodeacademy.com/certificate/git-y-github-cho/',
    skills: ['Git', 'GitHub', 'Control de Versiones'],
    summary: {
      es: 'Certificado de finalización (25/11/2026) en fundamentos de control de versiones con Git y trabajo colaborativo con repositorios en GitHub.',
      en: 'Certificate of completion (Nov 25, 2026) in version control fundamentals with Git and collaborative repository workflows on GitHub.',
    },
  },
  {
    id: 'udemy-bases-datos-mysql-chatgpt-mongodb',
    category: 'databases',
    title: {
      es: 'Bases de Datos con MySQL + ChatGPT y MongoDB',
      en: 'Databases with MySQL + ChatGPT and MongoDB',
    },
    issuer: 'Udemy (DataBoosters Academy)',
    issueDate: '2026-11',
    credentialId: 'UC-07c185f7-9a61-4712-8513-522aac522a54',
    credentialUrl: 'https://ude.my/UC-07c185f7-9a61-4712-8513-522aac522a54',
    pdfUrl: '/certificates/udemy-bases-datos-mysql-chatgpt-mongodb.pdf',
    skills: ['MySQL', 'MongoDB (NoSQL)', 'SQL', 'Modelado de Datos'],
    summary: {
      es: 'Certificado de finalización (12.5 horas) en diseño y administración de bases de datos relacionales en MySQL y NoSQL en MongoDB.',
      en: 'Certificate of completion (12.5 hours) covering relational database design in MySQL and document-oriented NoSQL in MongoDB.',
    },
  },
  {
    id: 'udemy-maestria-javascript',
    category: 'frontend',
    title: {
      es: 'Maestría en JavaScript: Desde Principiante Hasta Experto',
      en: 'JavaScript Mastery: From Beginner to Expert',
    },
    issuer: 'Udemy (lubutech dev)',
    issueDate: '2026-11',
    credentialId: 'UC-965a0ba6-6050-40b7-99d0-ada9624be917',
    credentialUrl: 'https://ude.my/UC-965a0ba6-6050-40b7-99d0-ada9624be917',
    pdfUrl: '/certificates/udemy-maestria-javascript.pdf',
    skills: ['JavaScript (ES6+)', 'DOM', 'Asincronía', 'Programación Funcional'],
    summary: {
      es: 'Certificado de finalización (12.5 horas) en JavaScript moderno (ES6+), programación asíncrona, manipulación del DOM y consumo de APIs.',
      en: 'Certificate of completion (12.5 hours) in modern JavaScript (ES6+), asynchronous programming, DOM manipulation, and API integration.',
    },
  },
  {
    id: 'udemy-html5-css3-cero-a-experto',
    category: 'frontend',
    title: {
      es: 'Aprende HTML5 y CSS3 de Cero a Experto',
      en: 'Learn HTML5 and CSS3 from Zero to Expert',
    },
    issuer: 'Udemy (Portal Ingeniería)',
    issueDate: '2026-11',
    credentialId: 'UC-2879415a-d23c-4c5a-8378-45ae339cee9f',
    credentialUrl: 'https://ude.my/UC-2879415a-d23c-4c5a-8378-45ae339cee9f',
    pdfUrl: '/certificates/udemy-html5-css3-cero-a-experto.pdf',
    skills: ['HTML5', 'CSS3', 'Flexbox', 'CSS Grid', 'Diseño Responsive'],
    summary: {
      es: 'Certificado de finalización (7.5 horas) en maquetación web semántica con HTML5, arquitectura CSS3, Flexbox, CSS Grid y diseño responsive.',
      en: 'Certificate of completion (7.5 hours) in semantic HTML5 structure, CSS3 architecture, Flexbox, CSS Grid, and responsive design.',
    },
  },
  {
    id: 'udemy-desarrollo-web-html-css-js',
    category: 'frontend',
    title: {
      es: 'Desarrollo Web con HTML, CSS y JavaScript desde Cero',
      en: 'Web Development with HTML, CSS & JavaScript from Scratch',
    },
    issuer: 'Udemy (DataBoosters Academy)',
    issueDate: '2026-11',
    credentialId: 'UC-37b898d7-5590-4f27-ac30-b3f9ae8e5cfe',
    credentialUrl: 'https://ude.my/UC-37b898d7-5590-4f27-ac30-b3f9ae8e5cfe',
    pdfUrl: '/certificates/udemy-desarrollo-web-html-css-js.pdf',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Diseño Responsive'],
    summary: {
      es: 'Certificado de finalización (3.5 horas) en fundamentos de desarrollo frontend integrando HTML5, CSS3 e interactividad con JavaScript.',
      en: 'Certificate of completion (3.5 hours) covering frontend web fundamentals integrating HTML5, CSS3, and JavaScript interactivity.',
    },
  },
  {
    id: 'udemy-curso-intensivo-mysql',
    category: 'databases',
    title: {
      es: 'Curso Intensivo de MySQL: Aprende SQL desde Cero a Experto',
      en: 'Intensive MySQL Course: Learn SQL from Zero to Expert',
    },
    issuer: 'Udemy (lubutech dev)',
    issueDate: '2026-11',
    credentialId: 'UC-913960aa-64fb-4d67-9bd4-7d0880338392',
    credentialUrl: 'https://ude.my/UC-913960aa-64fb-4d67-9bd4-7d0880338392',
    pdfUrl: '/certificates/udemy-curso-intensivo-mysql.pdf',
    skills: ['MySQL', 'SQL', 'Joins', 'Agrupaciones', 'Subconsultas'],
    summary: {
      es: 'Certificado de finalización (3 horas) en consultas SQL sobre MySQL: joins, funciones de agregación, subconsultas y modelado.',
      en: 'Certificate of completion (3 hours) in SQL querying on MySQL covering joins, aggregation functions, subqueries, and relational modeling.',
    },
  },
  {
    id: 'udemy-sql-creacion-bases-datos',
    category: 'databases',
    title: {
      es: 'SQL: Creación de Bases de Datos (De Cero a Profesional)',
      en: 'SQL: Database Creation (From Zero to Professional)',
    },
    issuer: 'Udemy (DataBoosters Academy)',
    issueDate: '2026-11',
    credentialId: 'UC-f1ec4a88-4323-4c8e-a224-4fefa15c652b',
    credentialUrl: 'https://ude.my/UC-f1ec4a88-4323-4c8e-a224-4fefa15c652b',
    pdfUrl: '/certificates/udemy-sql-creacion-bases-datos.pdf',
    skills: ['SQL', 'Diseño de Esquemas', 'DDL / DML', 'Integridad Referencial'],
    summary: {
      es: 'Certificado de finalización (2 horas) enfocado en creación de esquemas relacionales, definición de tablas y claves en SQL.',
      en: 'Certificate of completion (2 hours) focused on relational schema creation, table definitions, and SQL constraints.',
    },
  },
  {
    id: 'bigschool-hacking-etico-2026',
    category: 'security-ai',
    title: {
      es: 'Curso de Hacking Ético: de 0 a Hackear Aplicaciones',
      en: 'Ethical Hacking Course: From Zero to Hacking Applications',
    },
    issuer: 'BIG School',
    issueDate: '2026-10',
    pdfUrl: '/certificates/bigschool-hacking-etico-2026.pdf',
    skills: ['Hacking Ético', 'Ciberseguridad', 'Seguridad de Aplicaciones'],
    summary: {
      es: 'Certificado de asistencia a las jornadas prácticas de Hacking Ético (6 horas, 28/10/2026) dictadas por Mario Álvarez y Romuald Fons en BIG School.',
      en: 'Certificate of attendance for the hands-on Ethical Hacking workshop (6 hours, Oct 28, 2026) led by Mario Álvarez and Romuald Fons at BIG School.',
    },
  },
  {
    id: 'mouredev-bigschool-ia-2026',
    category: 'security-ai',
    title: {
      es: 'Iniciación al Desarrollo con IA',
      en: 'Introduction to AI Development',
    },
    issuer: 'MoureDev / BIG School',
    issueDate: '2026-10',
    pdfUrl: '/certificates/mouredev-bigschool-ia-2026.pdf',
    skills: ['Python', 'IA Generativa', 'Prompt Engineering'],
    summary: {
      es: 'Certificado de asistencia (4 horas, 02/10/2026) al Curso de Desarrollo con IA con Brais Moure y Romuald Fons.',
      en: 'Certificate of attendance (4 hours, Oct 2, 2026) for the AI Development course led by Brais Moure and Romuald Fons.',
    },
  },
  {
    id: 'udemy-introduccion-lenguaje-c',
    category: 'backend',
    title: {
      es: 'Introducción a la Programación con el Lenguaje C desde Cero',
      en: 'Introduction to Programming with the C Language from Scratch',
    },
    issuer: 'Udemy (Alvaro Chirou & Brian De Vita)',
    issueDate: '2026-06',
    credentialId: 'UC-30ecb72e-149e-4bd9-b575-6406f63d7667',
    credentialUrl: 'https://ude.my/UC-30ecb72e-149e-4bd9-b575-6406f63d7667',
    pdfUrl: '/certificates/udemy-introduccion-lenguaje-c.pdf',
    skills: ['Lenguaje C', 'Programación Estructurada', 'Punteros', 'Memoria'],
    summary: {
      es: 'Certificado de finalización (11 horas, 09/06/2026) en lógica algorítmica, programación estructurada, punteros y gestión de memoria en C.',
      en: 'Certificate of completion (11 hours, Jun 9, 2026) in algorithmic logic, structured programming, pointers, and memory management in C.',
    },
  },
  {
    id: 'udemy-desarrollo-fullstack-java',
    category: 'backend',
    title: {
      es: 'Desarrollo Full Stack con Java',
      en: 'Full Stack Development with Java',
    },
    issuer: 'Udemy',
    issueDate: '2026-05',
    skills: ['Java', 'Spring Boot', 'Hibernate / JPA', 'REST APIs'],
    summary: {
      es: 'Construcción de aplicaciones y APIs RESTful en Java aplicando programación orientada a objetos, patrón MVC, Spring Boot y persistencia con Hibernate/JPA.',
      en: 'Building enterprise applications and RESTful APIs in Java applying OOP, MVC architecture, Spring Boot, and Hibernate/JPA persistence.',
    },
  },
];
