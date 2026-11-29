import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BASE_SECURITY_HEADERS,
  CONTENT_SECURITY_POLICY,
  HSTS_HEADER,
  buildHeaderRules,
  formatCloudflareNetlifyHeaders,
  formatVercelHeadersConfig,
} from '../deploy/headers.ts';
import {
  decodeHtmlEntities,
  isAllowedDistUrl,
  verifyHtmlDocument,
} from '../scripts/verify-dist.ts';
import { buildPersonJsonLd, serializeJsonLd } from '../src/lib/jsonld.ts';
import { buildSeoMetadata } from '../src/lib/seo.ts';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('serializeJsonLd escapes <, >, &, and line separators while remaining valid JSON', () => {
  const payload = {
    name: 'Test </script><script>alert(1)</script> & <!-- comment -->',
    note: 'line\u2028sep\u2029end',
  };
  const serialized = serializeJsonLd(payload);

  assert.equal(serialized.includes('<'), false, 'Serialized JSON-LD must not contain literal <');
  assert.equal(serialized.includes('>'), false, 'Serialized JSON-LD must not contain literal >');
  assert.equal(serialized.includes('&'), false, 'Serialized JSON-LD must not contain literal &');
  assert.match(serialized, /\\u003c\/script\\u003e/);
  assert.deepEqual(JSON.parse(serialized), payload);
});

test('buildPersonJsonLd emits schema.org Person with sameAs and knowsAbout', () => {
  const personEs = buildPersonJsonLd('https://example.com', 'es');
  const personEn = buildPersonJsonLd('https://example.com', 'en');

  assert.equal(personEs['@context'], 'https://schema.org');
  assert.equal(personEs['@type'], 'Person');
  assert.equal(personEs.url, 'https://example.com/');
  assert.equal(personEn.url, 'https://example.com/en/');
  assert.equal(personEs.sameAs.length, 2);
  assert.ok(personEs.knowsAbout.includes('TypeScript'));
});

test('buildSeoMetadata produces Open Graph, Twitter Card, canonical, and reciprocal hreflang', () => {
  const seo = buildSeoMetadata({
    site: 'https://example.com',
    locale: 'es',
    title: 'Título de prueba',
    description: 'Descripción técnica de prueba.',
    currentPath: '/proyectos/proyecto-alfa/',
    alternatePath: '/en/projects/project-alpha/',
    ogType: 'article',
    ogImagePath: '/og/api-spring-boot.png',
    ogImageAlt: 'Diagrama de arquitectura API REST Java',
  });

  assert.equal(seo.canonical, 'https://example.com/proyectos/proyecto-alfa/');
  assert.equal(seo.og.type, 'article');
  assert.equal(seo.og.image, 'https://example.com/og/api-spring-boot.png');
  assert.equal(seo.og.imageAlt, 'Diagrama de arquitectura API REST Java');
  assert.equal(seo.og.imageWidth, '1200');
  assert.equal(seo.og.imageHeight, '630');
  assert.equal(seo.og.locale, 'es_ES');
  assert.equal(seo.og.alternateLocale, 'en_US');
  assert.equal(seo.twitter.card, 'summary_large_image');
  assert.equal(seo.twitter.image, 'https://example.com/og/api-spring-boot.png');

  const noindexSeo = buildSeoMetadata({
    site: 'https://example.com',
    locale: 'es',
    title: '404',
    description: 'No encontrada',
    currentPath: '/',
    alternatePath: '/en/',
    noindex: true,
  });
  assert.equal(noindexSeo.noindex, true);
  assert.equal(noindexSeo.canonical, null);
  assert.deepEqual(noindexSeo.alternates, []);
});

test('deploy/headers.ts enforces strict CSP script-src none, CORP exceptions, and host adapters', () => {
  assert.match(CONTENT_SECURITY_POLICY, /default-src 'self'/);
  assert.match(CONTENT_SECURITY_POLICY, /script-src 'none'/);
  assert.match(CONTENT_SECURITY_POLICY, /style-src 'self'/);
  assert.match(CONTENT_SECURITY_POLICY, /frame-ancestors 'none'/);
  assert.doesNotMatch(CONTENT_SECURITY_POLICY, /unsafe-inline|unsafe-eval/);

  const baseKeys = BASE_SECURITY_HEADERS.map((h) => h.key);
  assert.ok(baseKeys.includes('X-Content-Type-Options'));
  assert.ok(baseKeys.includes('Cross-Origin-Resource-Policy'));

  const rulesNoHsts = buildHeaderRules({ includeHsts: false });
  const globalNoHsts = rulesNoHsts.find((r) => r.source === '/*');
  assert.ok(globalNoHsts);
  assert.equal(
    globalNoHsts.headers.some((h) => h.key === HSTS_HEADER.key),
    false,
    'HSTS must remain opt-in until final HTTPS domain is active',
  );

  const rulesWithHsts = buildHeaderRules({ includeHsts: true });
  const globalWithHsts = rulesWithHsts.find((r) => r.source === '/*');
  assert.ok(globalWithHsts?.headers.some((h) => h.key === HSTS_HEADER.key));

  for (const publicRoute of ['/og/*', '/favicon.svg', '/robots.txt', '/sitemap.xml']) {
    const rule = rulesNoHsts.find((r) => r.source === publicRoute);
    assert.ok(rule, `Expected CORP exception rule for ${publicRoute}`);
    assert.ok(
      rule.headers.some(
        (h) => h.key === 'Cross-Origin-Resource-Policy' && h.value === 'cross-origin',
      ),
      `${publicRoute} must send Cross-Origin-Resource-Policy: cross-origin`,
    );
  }

  const cfText = formatCloudflareNetlifyHeaders(rulesNoHsts);
  assert.match(cfText, /^\/\*\n/m);
  assert.match(cfText, /script-src 'none'/);
  assert.match(
    cfText,
    /\/og\/\*\n  ! Cross-Origin-Resource-Policy\n  Cross-Origin-Resource-Policy: cross-origin\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable/,
  );

  const vercelConfig = formatVercelHeadersConfig(rulesNoHsts);
  assert.equal(vercelConfig.headers[0]?.source, '/(.*)');
  assert.ok(vercelConfig.headers.some((h) => h.source === '/og/(.*)'));
});

test('verify-dist decodes HTML entities and rejects CSP, JSON-LD, scheme, rel, and 404 violations', () => {
  assert.equal(decodeHtmlEntities('&#106;&#x61;vascript&colon;alert(1)'), 'javascript:alert(1)');
  assert.equal(isAllowedDistUrl('https://example.com'), true);
  assert.equal(isAllowedDistUrl('mailto:hello@example.com'), true);
  assert.equal(isAllowedDistUrl('/proyectos/alfa/'), true);
  assert.equal(isAllowedDistUrl('#work'), true);
  assert.equal(isAllowedDistUrl('http://insecure.example.com'), false);
  assert.equal(isAllowedDistUrl('&#106;avascript:alert(1)'), false);
  assert.equal(isAllowedDistUrl('java&#x09;script:alert(1)'), false);
  assert.equal(isAllowedDistUrl('data:text/html,<svg>'), false);
  assert.equal(isAllowedDistUrl('//evil.example.com/x.js'), false);

  const validPage = `<!doctype html><html lang="es"><head>
    <link rel="canonical" href="https://example.com/">
    <link rel="alternate" hreflang="es" href="https://example.com/">
    <link rel="alternate" hreflang="en" href="https://example.com/en/">
    <link rel="alternate" hreflang="x-default" href="https://example.com/">
    <script type="application/ld+json">{"@type":"Person","name":"A \\u003c B"}</script>
  </head><body><a href="https://github.com/org" rel="noopener noreferrer">GitHub</a></body></html>`;

  assert.deepEqual(verifyHtmlDocument(validPage, 'index.html', null, 'placeholder'), []);

  const attackHtml = `<!doctype html><html lang="es"><head>
    <style>body{color:red}</style>
    <script src="/evil.js"></script>
    <script>alert(1)</script>
    <script type="application/ld+json">{"bad": "<script>"}</script>
    <script type="application/ld+json">{broken json</script>
  </head><body>
    <svg style="fill:red" onclick="evil()"></svg>
    <a href="&#106;avascript:alert(1)">XSS</a>
    <a href="https://github.com/unprotected">NoRel</a>
  </body></html>`;

  const errors = verifyHtmlDocument(attackHtml, 'index.html', null, 'placeholder');
  assert.ok(errors.some((e) => e.includes('Forbidden <style>')));
  assert.ok(errors.some((e) => e.includes('Forbidden executable <script>')));
  assert.ok(errors.some((e) => e.includes('unescaped literal "<"')));
  assert.ok(errors.some((e) => e.includes('Invalid JSON inside')));
  assert.ok(errors.some((e) => e.includes('Inline style= attribute on <svg>')));
  assert.ok(errors.some((e) => e.includes('Inline event handler "onclick"')));
  assert.ok(errors.some((e) => e.includes('Disallowed href="&#106;avascript:alert(1)"')));
  assert.ok(errors.some((e) => e.includes('must include rel="noopener noreferrer"')));

  const bad404 = `<!doctype html><html lang="es"><head><link rel="canonical" href="https://example.com/404"></head><body>404</body></html>`;
  const errors404 = verifyHtmlDocument(bad404, '404.html', null, 'placeholder');
  assert.ok(errors404.some((e) => e.includes('Missing required <meta name="robots" content="noindex">')));
  assert.ok(errors404.some((e) => e.includes('must not emit <link rel="canonical">')));
});

test('JsonLd.astro only emits non-executable application/ld+json serialized via serializeJsonLd', () => {
  const source = readFileSync(
    path.join(rootDir, 'src', 'components', 'seo', 'JsonLd.astro'),
    'utf8',
  );
  assert.match(source, /serializeJsonLd/);
  assert.match(source, /<script type="application\/ld\+json"/);
  assert.doesNotMatch(source, /\ssrc=/i);
});
