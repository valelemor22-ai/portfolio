import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../data/site.ts';
import { toAbsoluteUrl } from '../lib/seo.ts';

export const GET: APIRoute = (context) => {
  const site = context.site ?? new URL(SITE_CONFIG.placeholderSiteUrl);
  const sitemapUrl = toAbsoluteUrl('/sitemap.xml', site);

  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
