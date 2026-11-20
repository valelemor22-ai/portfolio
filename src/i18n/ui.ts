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
    brand: 'Nombre Apellido',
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
      githubUrl: 'https://github.com/example',
      linkedinUrl: 'https://www.linkedin.com/in/example',
      emailHref: 'mailto:hello@example.com',
      rights: 'Nombre Apellido — Portfolio técnico (placeholder)',
      fontAttributionPrefix: 'Tipografía: Geist Sans y Geist Mono',
      fontLicenseLabel: 'Licencia SIL OFL 1.1',
    },
    shell: {
      title: 'Nombre Apellido — Full Stack Developer (Placeholder)',
      description:
        'Portfolio técnico bilingüe de Full Stack Developer orientado a arquitectura, calidad y rendimiento.',
      kicker: 'Fase 2 · Base visual y shell accesible',
      heading: 'Full Stack Developer',
      lead: 'Estructura base en modo oscuro único, tipografía Geist self-hosted y cero JavaScript en el cliente. Las secciones de contenido real y case studies se incorporarán en las Fases 3 a 5.',
      sectionPlaceholder: 'Región estructural reservada para las Fases 3 y 4.',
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
    brand: 'Nombre Apellido',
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
      githubUrl: 'https://github.com/example',
      linkedinUrl: 'https://www.linkedin.com/in/example',
      emailHref: 'mailto:hello@example.com',
      rights: 'Nombre Apellido — Technical portfolio (placeholder)',
      fontAttributionPrefix: 'Typography: Geist Sans and Geist Mono',
      fontLicenseLabel: 'SIL OFL 1.1 License',
    },
    shell: {
      title: 'Nombre Apellido — Full Stack Developer (Placeholder)',
      description:
        'Bilingual Full Stack Developer technical portfolio focused on architecture, quality, and performance.',
      kicker: 'Phase 2 · Visual baseline and accessible shell',
      heading: 'Full Stack Developer',
      lead: 'Dark-only visual foundation, self-hosted Geist typography, and zero client JavaScript. Content sections and case studies will be added in Phases 3 through 5.',
      sectionPlaceholder: 'Structural anchor region reserved for Phases 3 and 4.',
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
