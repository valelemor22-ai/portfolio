export type ContentMode = 'placeholder' | 'final';

export interface SiteConfig {
  readonly contentMode: ContentMode;
  readonly placeholderSiteUrl: string;
}

export function getContentMode(): ContentMode {
  return process.env.CONTENT_MODE === 'final' ? 'final' : 'placeholder';
}

export const SITE_CONFIG: SiteConfig = {
  contentMode: getContentMode(),
  placeholderSiteUrl: 'https://example.com',
};
