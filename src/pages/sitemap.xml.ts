import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '../data/site.ts';
import { certificationsPath, homePath, projectPath } from '../i18n/routes.ts';
import {
  getProjectSlug,
  getPublishedProjects,
} from '../lib/content.ts';
import { toAbsoluteUrl } from '../lib/seo.ts';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

interface SitemapEntry {
  readonly loc: string;
  readonly esHref: string;
  readonly enHref: string;
}

function renderUrlEntry(entry: SitemapEntry): string {
  return [
    '  <url>',
    `    <loc>${escapeXml(entry.loc)}</loc>`,
    `    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(entry.esHref)}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(entry.enHref)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(entry.esHref)}" />`,
    '  </url>',
  ].join('\n');
}

export const GET: APIRoute = async (context) => {
  const site = context.site ?? new URL(SITE_CONFIG.placeholderSiteUrl);
  const [esProjects, enProjects] = await Promise.all([
    getPublishedProjects('es'),
    getPublishedProjects('en'),
  ]);

  const enByKey = new Map(
    enProjects.map((project) => [project.data.translationKey, project]),
  );

  const esHome = toAbsoluteUrl(homePath('es'), site);
  const enHome = toAbsoluteUrl(homePath('en'), site);
  const esCerts = toAbsoluteUrl(certificationsPath('es'), site);
  const enCerts = toAbsoluteUrl(certificationsPath('en'), site);

  const entries: SitemapEntry[] = [
    { loc: esHome, esHref: esHome, enHref: enHome },
    { loc: enHome, esHref: esHome, enHref: enHome },
    { loc: esCerts, esHref: esCerts, enHref: enCerts },
    { loc: enCerts, esHref: esCerts, enHref: enCerts },
  ];

  for (const esProject of esProjects) {
    const enProject = enByKey.get(esProject.data.translationKey);
    if (!enProject) {
      throw new Error(
        `Sitemap generation failed: missing EN translation for "${esProject.data.translationKey}".`,
      );
    }
    const esUrl = toAbsoluteUrl(projectPath('es', getProjectSlug(esProject)), site);
    const enUrl = toAbsoluteUrl(projectPath('en', getProjectSlug(enProject)), site);
    entries.push({ loc: esUrl, esHref: esUrl, enHref: enUrl });
    entries.push({ loc: enUrl, esHref: esUrl, enHref: enUrl });
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.map(renderUrlEntry),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
