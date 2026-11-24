import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getContentMode, type ContentMode } from '../src/data/site.ts';
import { hasPlaceholderToken } from '../src/i18n/content-contract.ts';
import { inspectPdfBuffer } from '../src/lib/content-integrity.ts';

export interface VerifyDistOptions {
  readonly contentMode?: ContentMode;
}

export interface VerifyDistResult {
  readonly ok: boolean;
  readonly checkedHtmlFiles: number;
  readonly errors: readonly string[];
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  colon: ':',
  tab: '\t',
  newline: '\n',
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);?/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-z]+);/gi, (full, name: string) => {
      return NAMED_ENTITIES[name.toLowerCase()] ?? full;
    });
}

function normalizeUrlForSchemeCheck(rawValue: string): string {
  const decoded = decodeHtmlEntities(rawValue);
  // Browsers strip ASCII whitespace and control characters when resolving URL schemes
  return decoded.replace(/[\u0000-\u0020]+/g, '');
}

export function isAllowedDistUrl(rawValue: string): boolean {
  const trimmed = decodeHtmlEntities(rawValue).trim();
  if (trimmed.length === 0) {
    return false;
  }
  const normalized = normalizeUrlForSchemeCheck(rawValue);
  if (normalized.startsWith('//')) {
    return false;
  }
  return (
    normalized.startsWith('https://') ||
    normalized.startsWith('mailto:') ||
    normalized.startsWith('/') ||
    normalized.startsWith('#')
  );
}

function getAttributeValue(attrString: string, attrName: string): string | null {
  const re = new RegExp(
    `(?:^|\\s)${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`,
    'i',
  );
  const match = re.exec(attrString);
  if (!match) {
    return null;
  }
  return match[1] ?? match[2] ?? match[3] ?? '';
}

function hasAttribute(attrString: string, attrName: string): boolean {
  const re = new RegExp(`(?:^|\\s)${attrName}(?:\\s*=|\\s|$|\\/)`, 'i');
  return re.test(attrString);
}

function resolveInternalDistAsset(urlPath: string, distDir: string): string | null {
  const clean = urlPath.split('#')[0]?.split('?')[0] ?? '';
  if (!clean.startsWith('/') || clean.startsWith('//')) {
    return null;
  }
  const relative = clean.slice(1);
  if (clean.endsWith('/')) {
    return path.join(distDir, relative, 'index.html');
  }
  const direct = path.join(distDir, relative);
  if (existsSync(direct) && statSync(direct).isFile()) {
    return direct;
  }
  return path.join(distDir, relative, 'index.html');
}

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  if (!existsSync(dir)) {
    return results;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

export function verifyHtmlDocument(
  html: string,
  relPath: string,
  distDir: string | null,
  contentMode: ContentMode,
): readonly string[] {
  const errors: string[] = [];

  if (/<style\b/i.test(html)) {
    errors.push(`${relPath}: Forbidden <style> element violates style-src 'self'.`);
  }

  // Validate all <script> tags strictly (only non-executable JSON-LD without src is allowed)
  const scriptBlockRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let strippedHtml = html;

  for (const match of html.matchAll(scriptBlockRe)) {
    const attrs = match[1] ?? '';
    const content = match[2] ?? '';
    const typeVal = getAttributeValue(attrs, 'type')?.trim().toLowerCase() ?? '';
    const hasSrc = hasAttribute(attrs, 'src');

    if (hasSrc || typeVal !== 'application/ld+json') {
      errors.push(
        `${relPath}: Forbidden executable <script> tag (type="${typeVal || 'none'}", src=${hasSrc}) violates script-src 'none'.`,
      );
      continue;
    }

    if (content.includes('<')) {
      errors.push(
        `${relPath}: <script type="application/ld+json"> contains unescaped literal "<".`,
      );
    }

    try {
      const parsed: unknown = JSON.parse(content);
      if (parsed === null || typeof parsed !== 'object') {
        errors.push(`${relPath}: JSON-LD payload must serialize a JSON object.`);
      }
    } catch (error) {
      errors.push(
        `${relPath}: Invalid JSON inside <script type="application/ld+json">: ${(error as Error).message}`,
      );
    }
  }

  strippedHtml = strippedHtml.replace(scriptBlockRe, '');

  // Catch any unclosed or self-closing <script ...>
  if (/<script\b/i.test(strippedHtml)) {
    errors.push(`${relPath}: Malformed or unclosed <script> tag detected.`);
  }

  // Inspect every HTML opening tag (including <svg>, <a>, <img>, <link>, <source>, etc.)
  const openTagRe = /<([a-zA-Z][a-zA-Z0-9:-]*)(\s[^<>]*)?>/g;
  for (const match of strippedHtml.matchAll(openTagRe)) {
    const tagName = (match[1] ?? '').toLowerCase();
    const attrs = match[2] ?? '';
    if (!attrs) {
      continue;
    }

    if (/(?:^|\s)style\s*=/i.test(attrs)) {
      errors.push(`${relPath}: Inline style= attribute on <${tagName}> violates style-src 'self'.`);
    }

    const handlerMatch = /(?:^|\s)(on[a-z]+)\s*=/i.exec(attrs);
    if (handlerMatch && handlerMatch[1]) {
      errors.push(
        `${relPath}: Inline event handler "${handlerMatch[1]}" on <${tagName}> violates script-src 'none'.`,
      );
    }

    for (const urlAttr of ['href', 'src'] as const) {
      const rawUrl = getAttributeValue(attrs, urlAttr);
      if (rawUrl === null) {
        continue;
      }

      if (!isAllowedDistUrl(rawUrl)) {
        errors.push(
          `${relPath}: Disallowed ${urlAttr}="${rawUrl}" on <${tagName}> (outside https://, mailto:, /, #).`,
        );
        continue;
      }

      const decoded = decodeHtmlEntities(rawUrl).trim();

      if (tagName === 'a' && urlAttr === 'href' && decoded.startsWith('https://')) {
        const relTokens = (getAttributeValue(attrs, 'rel') ?? '')
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean);
        if (!relTokens.includes('noopener') || !relTokens.includes('noreferrer')) {
          errors.push(
            `${relPath}: External link <a href="${decoded}"> must include rel="noopener noreferrer".`,
          );
        }
      }

      if (distDir && decoded.startsWith('/')) {
        const resolved = resolveInternalDistAsset(decoded, distDir);
        if (resolved && !existsSync(resolved)) {
          errors.push(
            `${relPath}: Broken internal ${urlAttr}="${decoded}" (expected "${resolved}").`,
          );
        }
      }
    }

    const srcset = getAttributeValue(attrs, 'srcset');
    if (srcset !== null) {
      const candidates = srcset
        .split(',')
        .map((part) => part.trim().split(/\s+/)[0] ?? '')
        .filter(Boolean);
      for (const candidate of candidates) {
        if (!isAllowedDistUrl(candidate)) {
          errors.push(
            `${relPath}: Disallowed srcset URL "${candidate}" on <${tagName}>.`,
          );
        } else if (distDir && candidate.startsWith('/')) {
          const resolved = resolveInternalDistAsset(candidate, distDir);
          if (resolved && !existsSync(resolved)) {
            errors.push(
              `${relPath}: Broken internal srcset asset "${candidate}" (expected "${resolved}").`,
            );
          }
        }
      }
    }
  }

  if (relPath === '404.html') {
    if (!/<meta\s+name="robots"\s+content="noindex"/i.test(strippedHtml)) {
      errors.push('404.html: Missing required <meta name="robots" content="noindex">.');
    }
    if (/<link\s+rel="canonical"/i.test(strippedHtml)) {
      errors.push('404.html: Error page must not emit <link rel="canonical">.');
    }
  } else {
    if (!/<link\s+rel="canonical"/i.test(strippedHtml)) {
      errors.push(`${relPath}: Indexable page missing <link rel="canonical">.`);
    }
    if (
      !/hreflang="es"/i.test(strippedHtml) ||
      !/hreflang="en"/i.test(strippedHtml) ||
      !/hreflang="x-default"/i.test(strippedHtml)
    ) {
      errors.push(`${relPath}: Indexable page missing reciprocal hreflang (es, en, x-default).`);
    }
  }

  if (contentMode === 'final') {
    const token = hasPlaceholderToken(html);
    if (token) {
      errors.push(`${relPath}: Placeholder token "${token}" found in final content mode.`);
    }
  }

  return errors;
}

export function verifyDistDirectory(
  distDir: string,
  options: VerifyDistOptions = {},
): VerifyDistResult {
  const contentMode = options.contentMode ?? getContentMode();
  const errors: string[] = [];

  if (!existsSync(distDir)) {
    return {
      ok: false,
      checkedHtmlFiles: 0,
      errors: [`Distribution directory does not exist: "${distDir}". Run build first.`],
    };
  }

  const allFiles = walkFiles(distDir);
  const jsFiles = allFiles.filter((file) => /\.(?:m?js|cjs)$/i.test(file));
  for (const jsFile of jsFiles) {
    const rel = path.relative(distDir, jsFile).replaceAll('\\', '/');
    errors.push(`dist/${rel}: Unexpected JavaScript asset emitted under script-src 'none' policy.`);
  }

  const htmlFiles = allFiles.filter((file) => file.endsWith('.html'));
  if (htmlFiles.length === 0) {
    errors.push('No HTML files found in dist/.');
  }

  const notFoundPath = path.join(distDir, '404.html');
  if (!existsSync(notFoundPath)) {
    errors.push('Missing required root error page: dist/404.html.');
  }

  for (const htmlFile of htmlFiles) {
    const relPath = path.relative(distDir, htmlFile).replaceAll('\\', '/');
    const html = readFileSync(htmlFile, 'utf8');
    errors.push(...verifyHtmlDocument(html, relPath, distDir, contentMode));
  }

  const sitemapPath = path.join(distDir, 'sitemap.xml');
  if (!existsSync(sitemapPath)) {
    errors.push('Missing required dist/sitemap.xml.');
  } else {
    const sitemap = readFileSync(sitemapPath, 'utf8');
    if (sitemap.includes('/404')) {
      errors.push('dist/sitemap.xml: Must not include /404 error route.');
    }
    if (!sitemap.includes('hreflang="x-default"')) {
      errors.push('dist/sitemap.xml: Missing x-default hreflang alternates.');
    }
    if (contentMode === 'final') {
      const token = hasPlaceholderToken(sitemap);
      if (token) {
        errors.push(`dist/sitemap.xml: Placeholder token "${token}" found in final mode.`);
      }
    }
  }

  const robotsPath = path.join(distDir, 'robots.txt');
  if (!existsSync(robotsPath)) {
    errors.push('Missing required dist/robots.txt.');
  } else {
    const robots = readFileSync(robotsPath, 'utf8');
    if (!/^Sitemap:\s+https?:\/\//m.test(robots)) {
      errors.push('dist/robots.txt: Missing Sitemap directive.');
    }
    if (contentMode === 'final') {
      const token = hasPlaceholderToken(robots);
      if (token) {
        errors.push(`dist/robots.txt: Placeholder token "${token}" found in final mode.`);
      }
    }
  }

  const ogDir = path.join(distDir, 'og');
  const ogImagePath = path.join(ogDir, 'default.png');
  const expectedPngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!existsSync(ogImagePath)) {
    errors.push('Missing required Open Graph image: dist/og/default.png.');
  }
  if (existsSync(ogDir)) {
    for (const ogFile of walkFiles(ogDir)) {
      if (ogFile.toLowerCase().endsWith('.png')) {
        const rel = path.relative(distDir, ogFile).replaceAll('\\', '/');
        const pngHeader = readFileSync(ogFile).subarray(0, 8);
        if (!pngHeader.equals(expectedPngSig)) {
          errors.push(`dist/${rel}: Invalid PNG signature.`);
        }
      }
    }
  }

  for (const cvLocale of ['es', 'en'] as const) {
    const cvPath = path.join(distDir, 'cv', `${cvLocale}.pdf`);
    if (!existsSync(cvPath)) {
      errors.push(`Missing required CV PDF: dist/cv/${cvLocale}.pdf.`);
    } else {
      errors.push(
        ...inspectPdfBuffer(readFileSync(cvPath), `dist/cv/${cvLocale}.pdf`, contentMode),
      );
    }
  }

  const certDir = path.join(distDir, 'certificates');
  if (existsSync(certDir)) {
    for (const certFile of walkFiles(certDir)) {
      if (certFile.toLowerCase().endsWith('.pdf')) {
        const rel = path.relative(distDir, certFile).replaceAll('\\', '/');
        errors.push(...inspectPdfBuffer(readFileSync(certFile), `dist/${rel}`, contentMode));
      }
    }
  }

  const headersPath = path.join(distDir, '_headers');
  if (existsSync(headersPath)) {
    const headersText = readFileSync(headersPath, 'utf8');
    if (!headersText.includes("script-src 'none'")) {
      errors.push("dist/_headers: Missing strict CSP directive script-src 'none'.");
    }
    if (!headersText.includes('Cross-Origin-Resource-Policy: cross-origin')) {
      errors.push(
        'dist/_headers: Missing Cross-Origin-Resource-Policy: cross-origin exception for public assets.',
      );
    }
  }

  return {
    ok: errors.length === 0,
    checkedHtmlFiles: htmlFiles.length,
    errors,
  };
}

const isMainModule =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url);

if (isMainModule) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const distDir = path.join(rootDir, 'dist');
  const result = verifyDistDirectory(distDir);

  if (!result.ok) {
    console.error(`verify:dist FAILED with ${result.errors.length} error(s):`);
    for (const err of result.errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `verify:dist PASSED (${result.checkedHtmlFiles} HTML files, 0 JS files, CSP/SEO/links verified).`,
  );
}
