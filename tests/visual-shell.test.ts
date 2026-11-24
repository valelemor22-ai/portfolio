import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_METADATA,
  getAlternateLocale,
} from '../src/i18n/locales.ts';
import {
  SECTION_ANCHORS,
  SECTION_ORDER,
  homePath,
  projectPath,
  sectionPath,
} from '../src/i18n/routes.ts';
import { UI } from '../src/i18n/ui.ts';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readText(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

function readBytes(relativePath: string): Buffer {
  return readFileSync(path.join(rootDir, relativePath));
}

function parseHexColor(hex: string): readonly [number, number, number] {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  assert.ok(match, `Invalid hex color: ${hex}`);
  return [
    Number.parseInt(match[1] ?? '00', 16),
    Number.parseInt(match[2] ?? '00', 16),
    Number.parseInt(match[3] ?? '00', 16),
  ];
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexColor(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function extractCssCustomProperties(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  const regex = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  for (const match of css.matchAll(regex)) {
    const name = match[1];
    const value = match[2];
    if (name && value) {
      tokens.set(name, value.trim());
    }
  }
  return tokens;
}

test('tokens.css enforces dark-only color-scheme and WCAG 2.2 AA/AAA contrast ratios', () => {
  const css = readText('src/styles/tokens.css');
  assert.match(css, /color-scheme:\s*dark;/);

  const tokens = extractCssCustomProperties(css);
  const getToken = (name: string): string => {
    const val = tokens.get(name);
    assert.ok(val, `Missing CSS token: ${name}`);
    return val;
  };

  const bg = getToken('--bg');
  const surface1 = getToken('--surface-1');
  const surface2 = getToken('--surface-2');
  const text = getToken('--text');
  const textSecondary = getToken('--text-secondary');
  const textMuted = getToken('--text-muted');
  const accent = getToken('--accent');
  const accentContrast = getToken('--accent-contrast');
  const focus = getToken('--focus');

  assert.ok(contrastRatio(text, bg) > 16, 'Primary text on --bg must exceed 16:1');
  assert.ok(contrastRatio(text, surface1) > 15, 'Primary text on --surface-1 must exceed 15:1');
  assert.ok(contrastRatio(text, surface2) > 14, 'Primary text on --surface-2 must exceed 14:1');

  assert.ok(contrastRatio(textSecondary, bg) > 7, 'Secondary text on --bg must exceed 7:1');
  assert.ok(contrastRatio(textSecondary, surface1) > 7, 'Secondary text on --surface-1 must exceed 7:1');
  assert.ok(contrastRatio(textSecondary, surface2) > 7, 'Secondary text on --surface-2 must exceed 7:1');

  assert.ok(contrastRatio(textMuted, bg) > 4.9, 'Muted text on --bg must exceed 4.9:1');
  assert.ok(contrastRatio(textMuted, surface1) > 4.9, 'Muted text on --surface-1 must exceed 4.9:1');
  assert.ok(contrastRatio(textMuted, surface2) >= 4.5, 'Muted text on --surface-2 must meet AA 4.5:1');

  assert.ok(contrastRatio(accent, bg) > 6.3, 'Accent on --bg must exceed 6.3:1');
  assert.ok(contrastRatio(accent, surface1) > 6.3, 'Accent on --surface-1 must exceed 6.3:1');
  assert.ok(contrastRatio(accent, surface2) > 6.3, 'Accent on --surface-2 must exceed 6.3:1');

  assert.ok(
    contrastRatio(accentContrast, accent) > 6.7,
    'Accent contrast text on --accent must exceed 6.7:1',
  );

  assert.ok(contrastRatio(focus, bg) >= 3, 'Focus ring on --bg must meet >= 3:1');
  assert.ok(contrastRatio(focus, surface1) >= 3, 'Focus ring on --surface-1 must meet >= 3:1');
});

test('CSS enables native view-transitions, reduced-motion, and mobile horizontal-overflow hardening', () => {
  const baseCss = readText('src/styles/base.css');
  const resetCss = readText('src/styles/reset.css');
  const layoutCss = readText('src/styles/layout.css');

  assert.match(baseCss, /@view-transition\s*\{\s*navigation:\s*auto;\s*\}/);
  assert.match(
    baseCss,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*@view-transition\s*\{\s*navigation:\s*none;\s*\}\s*\}/,
  );
  assert.match(resetCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(baseCss, /:focus-visible\s*\{/);

  // Mobile overflow / wobble hardening without breaking position: sticky
  assert.match(baseCss, /html\s*\{[\s\S]*?scroll-behavior:\s*smooth;/);
  assert.match(baseCss, /html\s*\{[\s\S]*?overflow-x:\s*clip;/);
  assert.match(baseCss, /body\s*\{[\s\S]*?overflow-x:\s*clip;/);
  assert.match(baseCss, /pre\s*\{[\s\S]*?overscroll-behavior-x:\s*contain;/);
  assert.match(baseCss, /code\s*\{[\s\S]*?overflow-wrap:\s*anywhere;/);
  assert.match(layoutCss, /\.prose\s*\{[\s\S]*?min-width:\s*0;/);
  assert.match(layoutCss, /\.cert-credential\s*\{[\s\S]*?overflow-wrap:\s*anywhere;/);

  // Senior editorial visual polish (stretched-link, CSS counters, tabular-nums, refined hover, CSS-only filter & scroll-driven reveal)
  assert.match(layoutCss, /counter-reset:\s*featured-project;/);
  assert.match(layoutCss, /\.project-card-heading-link::after\s*\{[\s\S]*?position:\s*absolute;/);
  assert.match(layoutCss, /font-variant-numeric:\s*tabular-nums;/);
  assert.match(layoutCss, /\.prose strong\s*\{[\s\S]*?color:\s*var\(--text\);/);
  assert.match(layoutCss, /#cert-filter-backend:checked\s*~\s*\.cert-grid/);
  assert.match(layoutCss, /@supports\s*\(animation-timeline:\s*view\(\)\)/);
});

test('self-hosted Geist Sans and Geist Mono WOFF2 fonts and OFL license exist and are valid', () => {
  const sans = readBytes('public/fonts/geist-sans.woff2');
  const mono = readBytes('public/fonts/geist-mono.woff2');
  const ofl = readText('public/fonts/OFL-Geist.txt');

  const woff2Magic = Buffer.from('wOF2', 'ascii');
  assert.deepEqual(sans.subarray(0, 4), woff2Magic, 'geist-sans.woff2 must have valid wOF2 header');
  assert.deepEqual(mono.subarray(0, 4), woff2Magic, 'geist-mono.woff2 must have valid wOF2 header');

  assert.ok(sans.byteLength > 10_000, 'geist-sans.woff2 appears unexpectedly small');
  assert.ok(mono.byteLength > 10_000, 'geist-mono.woff2 appears unexpectedly small');
  assert.ok(
    sans.byteLength + mono.byteLength < 250_000,
    `Combined font payload too large: ${sans.byteLength + mono.byteLength} bytes`,
  );

  assert.match(ofl, /SIL OPEN FONT LICENSE/i);

  const fontsCss = readText('src/styles/fonts.css');
  assert.match(fontsCss, /url\('\/fonts\/geist-sans\.woff2'\)/);
  assert.match(fontsCss, /url\('\/fonts\/geist-mono\.woff2'\)/);
  assert.match(fontsCss, /font-display:\s*swap;/);
});

test('i18n locales, routes, and UI dictionary maintain ES/EN parity', () => {
  assert.equal(DEFAULT_LOCALE, 'es');
  assert.deepEqual(LOCALES, ['es', 'en']);
  assert.equal(getAlternateLocale('es'), 'en');
  assert.equal(getAlternateLocale('en'), 'es');

  assert.equal(homePath('es'), '/');
  assert.equal(homePath('en'), '/en/');
  assert.equal(sectionPath('es', 'work'), '/#work');
  assert.equal(sectionPath('en', 'contact'), '/en/#contact');
  assert.equal(projectPath('es', 'mi-proyecto'), '/proyectos/mi-proyecto/');
  assert.equal(projectPath('en', 'my-project'), '/en/projects/my-project/');
  assert.deepEqual(Object.values(SECTION_ANCHORS), [
    '#work',
    '#experience',
    '#stack',
    '#contact',
  ]);

  for (const locale of LOCALES) {
    assert.ok(LOCALE_METADATA[locale].nativeName.length > 0);
    const dict = UI[locale];
    assert.ok(dict.skipToContent.length > 0);
    assert.ok(dict.navLabel.length > 0);
    assert.ok(dict.languageSwitcherLabel.length > 0);
    for (const section of SECTION_ORDER) {
      assert.ok(dict.nav[section].length > 0);
    }
    assert.ok(dict.notFound.heading.length > 0);
    assert.ok(dict.notFound.backHome.length > 0);
  }
});

test('astro.config.mjs configures ES default and EN prefixed i18n routing', async () => {
  const configModule = (await import('../astro.config.mjs')) as {
    default: {
      i18n?: {
        defaultLocale?: string;
        locales?: string[];
        routing?: { prefixDefaultLocale?: boolean };
      };
    };
  };

  assert.equal(configModule.default.i18n?.defaultLocale, 'es');
  assert.deepEqual(configModule.default.i18n?.locales, ['es', 'en']);
  assert.equal(configModule.default.i18n?.routing?.prefixDefaultLocale, false);
});

test('shell components and pages contain zero scripts, inline styles, or details nav', () => {
  const astroFiles = [
    'src/layouts/BaseLayout.astro',
    'src/components/layout/SkipLink.astro',
    'src/components/layout/LanguageSwitcher.astro',
    'src/components/layout/Header.astro',
    'src/components/layout/Footer.astro',
    'src/pages/index.astro',
    'src/pages/en/index.astro',
    'src/pages/404.astro',
  ];

  for (const file of astroFiles) {
    const source = readText(file);
    assert.doesNotMatch(source, /<script\b/i, `${file} must not contain <script>`);
    assert.doesNotMatch(source, /<style\b/i, `${file} must not contain inline <style>`);
    assert.doesNotMatch(source, /\sstyle=/i, `${file} must not contain inline style=`);
    assert.doesNotMatch(source, /\son[a-z]+\s*=/i, `${file} must not contain inline event handlers`);
  }

  const header = readText('src/components/layout/Header.astro');
  assert.doesNotMatch(header, /<details\b/i, 'Header must not use <details> for mobile nav');

  const layout = readText('src/layouts/BaseLayout.astro');
  assert.match(layout, /rel="preload"[\s\S]*href="\/fonts\/geist-sans\.woff2"/);
  assert.doesNotMatch(layout, /rel="preload"[\s\S]*geist-mono\.woff2/);
  assert.match(layout, /<meta name="color-scheme" content="dark" \/>/);

  const notFound = readText('src/pages/404.astro');
  assert.match(notFound, /noindex=\{true\}/);
});
