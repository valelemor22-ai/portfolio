export type ContentMode = 'placeholder' | 'final';

export interface SiteConfig {
  readonly contentMode: ContentMode;
  readonly placeholderSiteUrl: string;
}

export function getContentMode(): ContentMode {
  if (process.env.CONTENT_MODE === 'placeholder') {
    return 'placeholder';
  }
  return 'final';
}

export const SITE_CONFIG: SiteConfig = {
  contentMode: getContentMode(),
  placeholderSiteUrl: 'https://valentino-lemor.pages.dev',
};
