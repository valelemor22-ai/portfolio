import { PROFILE } from '../data/profile.ts';
import type { Locale } from './locales.ts';
import type { SectionKey } from './routes.ts';

export interface UiDictionary {
  readonly brand: string;
  readonly skipToContent: string;
  readonly navLabel: string;
  readonly nav: Readonly<Record<SectionKey, string>>;
  readonly certificationsNav: string;
  readonly languageSwitcherLabel: string;
  readonly footer: {
    readonly linksLabel: string;
    readonly githubLabel: string;
    readonly linkedinLabel: string;
    readonly emailLabel: string;
    readonly githubUrl: string;
    readonly linkedinUrl: string;
    readonly emailHref: string;
    readonly rights: string;
    readonly fontAttributionPrefix: string;
    readonly fontLicenseLabel: string;
    readonly backToTop: string;
  };
  readonly hero: {
    readonly cvLabel: string;
    readonly githubLabel: string;
    readonly linkedinLabel: string;
    readonly emailLabel: string;
    readonly coreStackLabel: string;
  };
  readonly projects: {
    readonly selectedHeading: string;
    readonly selectedKicker: string;
    readonly otherHeading: string;
    readonly otherKicker: string;
    readonly readCaseStudy: string;
    readonly repositoryLabel: string;
    readonly demoLabel: string;
    readonly privateRepoLabel: string;
  };
  readonly experience: {
    readonly kicker: string;
    readonly heading: string;
    readonly educationHeading: string;
    readonly viewCertificationsLabel: string;
  };
  readonly certifications: {
    readonly pageTitle: string;
    readonly pageDescription: string;
    readonly kicker: string;
    readonly heading: string;
    readonly lead: string;
    readonly backHome: string;
    readonly totalSuffix: string;
    readonly issuedLabel: string;
    readonly expiresLabel: string;
    readonly credentialIdLabel: string;
    readonly verifyLabel: string;
    readonly viewPdfLabel: string;
    readonly skillsLabel: string;
    readonly filterLabel: string;
    readonly categories: {
      readonly all: string;
      readonly backend: string;
      readonly frontend: string;
      readonly databases: string;
      readonly tools: string;
      readonly 'security-ai': string;
    };
  };
  readonly stack: {
    readonly kicker: string;
    readonly heading: string;
  };
  readonly contact: {
    readonly kicker: string;
    readonly heading: string;
    readonly lead: string;
    readonly emailAction: string;
    readonly cvAction: string;
  };
  readonly caseStudy: {
    readonly backToProjects: string;
    readonly roleLabel: string;
    readonly yearLabel: string;
    readonly stackLabel: string;
    readonly linksLabel: string;
    readonly tocHeading: string;
    readonly pagerLabel: string;
    readonly previousProject: string;
    readonly nextProject: string;
    readonly ctaPrompt: string;
  };
  readonly shell: {
    readonly title: string;
    readonly description: string;
    readonly kicker: string;
    readonly heading: string;
    readonly lead: string;
    readonly sectionPlaceholder: string;
  };
  readonly notFound: {
    readonly title: string;
    readonly description: string;
    readonly kicker: string;
    readonly heading: string;
    readonly message: string;
    readonly backHome: string;
  };
}

export const UI: Readonly<Record<Locale, UiDictionary>> = {
  es: {
    brand: PROFILE.name,
    skipToContent: 'Saltar al contenido principal',
    navLabel: 'Navegación principal',
    nav: {
      work: 'Proyectos',
      experience: 'Experiencia',
      stack: 'Stack',
      contact: 'Contacto',
    },
    certificationsNav: 'Certificados',
    languageSwitcherLabel: 'Selector de idioma',
    footer: {
      linksLabel: 'Enlaces directos',
      githubLabel: 'GitHub',
      linkedinLabel: 'LinkedIn',
      emailLabel: 'Email',
      githubUrl: PROFILE.githubUrl,
      linkedinUrl: PROFILE.linkedinUrl,
      emailHref: `mailto:${PROFILE.email}`,
      rights: `${PROFILE.name} — Portfolio técnico`,
      fontAttributionPrefix: 'Tipografía: Geist Sans y Geist Mono',
      fontLicenseLabel: 'Licencia SIL OFL 1.1',
      backToTop: 'Volver arriba',
    },
    hero: {
      cvLabel: 'Descargar CV (ES)',
      githubLabel: 'GitHub',
      linkedinLabel: 'LinkedIn',
      emailLabel: 'Email',
      coreStackLabel: 'Stack principal',
    },
    projects: {
      selectedKicker: 'Trabajo destacado',
      selectedHeading: 'Proyectos seleccionados',
      otherKicker: 'Más trabajo',
      otherHeading: 'Otros proyectos',
      readCaseStudy: 'Leer case study',
      repositoryLabel: 'Repositorio',
      demoLabel: 'Video demo',
      privateRepoLabel: 'Código privado',
    },
    experience: {
      kicker: 'Trayectoria',
      heading: 'Experiencia y educación',
      educationHeading: 'Educación',
      viewCertificationsLabel: 'Ver todas las certificaciones',
    },
    certifications: {
      pageTitle: `Certificados — ${PROFILE.name}`,
      pageDescription:
        'Listado completo de certificaciones técnicas y formación continua en desarrollo full stack, arquitectura, seguridad y accesibilidad.',
      kicker: 'Formación acreditada',
      heading: 'Certificados',
      lead: 'Listado completo de certificaciones técnicas completadas, ordenadas de la más reciente a la más antigua.',
      backHome: 'Volver al inicio',
      totalSuffix: 'certificaciones',
      issuedLabel: 'Emitido',
      expiresLabel: 'Vence',
      credentialIdLabel: 'ID',
      verifyLabel: 'Verificar credencial',
      viewPdfLabel: 'Ver PDF',
      skillsLabel: 'Competencias',
      filterLabel: 'Filtrar certificaciones por área',
      categories: {
        all: 'Todas',
        backend: 'Backend',
        frontend: 'Frontend',
        databases: 'Bases de datos',
        tools: 'Herramientas',
        'security-ai': 'Seguridad e IA',
      },
    },
    stack: {
      kicker: 'Capacidades técnicas',
      heading: 'Stack técnico',
    },
    contact: {
      kicker: 'Contacto directo',
      heading: 'Hablemos',
      lead: 'Sin formularios ni intermediarios: puedes escribirme directamente por correo o revisar mi código y trayectoria.',
      emailAction: 'Enviar email',
      cvAction: 'Descargar CV (ES)',
    },
    caseStudy: {
      backToProjects: 'Volver a proyectos',
      roleLabel: 'Rol',
      yearLabel: 'Año',
      stackLabel: 'Stack',
      linksLabel: 'Enlaces',
      tocHeading: 'En esta página',
      pagerLabel: 'Navegación entre proyectos',
      previousProject: 'Proyecto anterior',
      nextProject: 'Siguiente proyecto',
      ctaPrompt: '¿Querés conversar sobre este proyecto o un rol Backend / Full Stack?',
    },
    shell: {
      title: `${PROFILE.name} — Full Stack Developer`,
      description:
        'Portfolio técnico bilingüe de Full Stack Developer orientado a arquitectura, calidad y rendimiento.',
      kicker: 'Fase 3 · Contenido, i18n y validadores activos',
      heading: PROFILE.role.es,
      lead: PROFILE.valueProposition.es,
      sectionPlaceholder: 'Región estructural validada; se maquetará en la Fase 4.',
    },
    notFound: {
      title: '404 — Página no encontrada / Page not found',
      description: 'La ruta solicitada no existe en este portfolio.',
      kicker: 'Error 404 · Español',
      heading: 'Página no encontrada',
      message:
        'La dirección que buscas no existe o fue movida. Puedes volver al inicio en español.',
      backHome: 'Volver al inicio (ES)',
    },
  },
  en: {
    brand: PROFILE.name,
    skipToContent: 'Skip to main content',
    navLabel: 'Primary navigation',
    nav: {
      work: 'Projects',
      experience: 'Experience',
      stack: 'Stack',
      contact: 'Contact',
    },
    certificationsNav: 'Certifications',
    languageSwitcherLabel: 'Language selector',
    footer: {
      linksLabel: 'Direct links',
      githubLabel: 'GitHub',
      linkedinLabel: 'LinkedIn',
      emailLabel: 'Email',
      githubUrl: PROFILE.githubUrl,
      linkedinUrl: PROFILE.linkedinUrl,
      emailHref: `mailto:${PROFILE.email}`,
      rights: `${PROFILE.name} — Technical portfolio`,
      fontAttributionPrefix: 'Typography: Geist Sans and Geist Mono',
      fontLicenseLabel: 'SIL OFL 1.1 License',
      backToTop: 'Back to top',
    },
    hero: {
      cvLabel: 'Download CV (EN)',
      githubLabel: 'GitHub',
      linkedinLabel: 'LinkedIn',
      emailLabel: 'Email',
      coreStackLabel: 'Core stack',
    },
    projects: {
      selectedKicker: 'Selected work',
      selectedHeading: 'Selected projects',
      otherKicker: 'More work',
      otherHeading: 'Other projects',
      readCaseStudy: 'Read case study',
      repositoryLabel: 'Repository',
      demoLabel: 'Video demo',
      privateRepoLabel: 'Private codebase',
    },
    experience: {
      kicker: 'Background',
      heading: 'Experience & education',
      educationHeading: 'Education',
      viewCertificationsLabel: 'View all certifications',
    },
    certifications: {
      pageTitle: `Certifications — ${PROFILE.name}`,
      pageDescription:
        'Complete list of technical certifications and continuous training in full stack engineering, architecture, security, and accessibility.',
      kicker: 'Verified credentials',
      heading: 'Certifications',
      lead: 'Complete list of completed technical certifications, ordered from most recent to earliest.',
      backHome: 'Back to home',
      totalSuffix: 'certifications',
      issuedLabel: 'Issued',
      expiresLabel: 'Expires',
      credentialIdLabel: 'ID',
      verifyLabel: 'Verify credential',
      viewPdfLabel: 'View PDF',
      skillsLabel: 'Skills',
      filterLabel: 'Filter certifications by area',
      categories: {
        all: 'All',
        backend: 'Backend',
        frontend: 'Frontend',
        databases: 'Databases',
        tools: 'Tools',
        'security-ai': 'Security & AI',
      },
    },
    stack: {
      kicker: 'Technical capabilities',
      heading: 'Tech stack',
    },
    contact: {
      kicker: 'Direct contact',
      heading: 'Get in touch',
      lead: 'No forms or gatekeepers: reach out directly via email or inspect my code and background.',
      emailAction: 'Send email',
      cvAction: 'Download CV (EN)',
    },
    caseStudy: {
      backToProjects: 'Back to projects',
      roleLabel: 'Role',
      yearLabel: 'Year',
      stackLabel: 'Stack',
      linksLabel: 'Links',
      tocHeading: 'On this page',
      pagerLabel: 'Project navigation',
      previousProject: 'Previous project',
      nextProject: 'Next project',
      ctaPrompt: 'Interested in discussing this project or a Backend / Full Stack role?',
    },
    shell: {
      title: `${PROFILE.name} — Full Stack Developer`,
      description:
        'Bilingual Full Stack Developer technical portfolio focused on architecture, quality, and performance.',
      kicker: 'Phase 3 · Content, i18n, and validators active',
      heading: PROFILE.role.en,
      lead: PROFILE.valueProposition.en,
      sectionPlaceholder: 'Validated structural anchor region; UI will be built in Phase 4.',
    },
    notFound: {
      title: '404 — Page not found',
      description: 'The requested route does not exist on this portfolio.',
      kicker: 'Error 404 · English',
      heading: 'Page not found',
      message:
        'The page you are looking for does not exist or has been moved. You can return to the English home page.',
      backHome: 'Back to home (EN)',
    },
  },
};
