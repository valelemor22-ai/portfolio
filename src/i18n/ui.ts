import { PROFILE } from '../data/profile.ts';
import type { Locale } from './locales.ts';
import type { SectionKey } from './routes.ts';

export interface UiDictionary {
  readonly brand: string;
  readonly skipToContent: string;
  readonly navLabel: string;
  readonly nav: Readonly<Record<SectionKey, string>>;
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
  };
  readonly experience: {
    readonly kicker: string;
    readonly heading: string;
    readonly educationHeading: string;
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
      demoLabel: 'Demo',
    },
    experience: {
      kicker: 'Trayectoria',
      heading: 'Experiencia y educación',
      educationHeading: 'Educación',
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
      demoLabel: 'Live demo',
    },
    experience: {
      kicker: 'Background',
      heading: 'Experience & education',
      educationHeading: 'Education',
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
