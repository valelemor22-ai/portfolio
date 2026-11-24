import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  assertRenderedProjectHeadings,
  validateRenderedProjectHeadings,
} from '../src/lib/content-integrity.ts';
import { buildCanonicalAndAlternates } from '../src/lib/seo.ts';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readText(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

test('assertRenderedProjectHeadings accepts exact ES and EN H2 order and rejects invalid trees', () => {
  assert.doesNotThrow(() =>
    assertRenderedProjectHeadings(
      [
        { depth: 2, text: 'Problema' },
        { depth: 2, text: 'Arquitectura y decisiones' },
        { depth: 3, text: 'Subdetalle permitido' },
        { depth: 2, text: 'Retos' },
        { depth: 2, text: 'Resultados' },
      ],
      'es',
      'es/sample',
    ),
  );

  assert.doesNotThrow(() =>
    assertRenderedProjectHeadings(
      [
        { depth: 2, text: 'Problem' },
        { depth: 2, text: 'Architecture and decisions' },
        { depth: 2, text: 'Challenges' },
        { depth: 2, text: 'Outcomes' },
      ],
      'en',
      'en/sample',
    ),
  );

  const wrongOrder = validateRenderedProjectHeadings(
    [
      { depth: 2, text: 'Problem' },
      { depth: 2, text: 'Challenges' },
      { depth: 2, text: 'Architecture and decisions' },
      { depth: 2, text: 'Outcomes' },
    ],
    'en',
    'en/bad-order',
  );
  assert.ok(wrongOrder.some((err) => err.includes('in exact order')));

  const withH1 = validateRenderedProjectHeadings(
    [
      { depth: 1, text: 'Forbidden H1' },
      { depth: 2, text: 'Problema' },
      { depth: 2, text: 'Arquitectura y decisiones' },
      { depth: 2, text: 'Retos' },
      { depth: 2, text: 'Resultados' },
    ],
    'es',
    'es/with-h1',
  );
  assert.ok(withH1.some((err) => err.includes('must not include H1')));
});

test('buildCanonicalAndAlternates generates reciprocal ES/EN links with x-default pointing to ES', () => {
  const esProject = buildCanonicalAndAlternates({
    site: 'https://example.com',
    locale: 'es',
    currentPath: '/proyectos/proyecto-alfa/',
    alternatePath: '/en/projects/project-alpha/',
  });

  assert.equal(esProject.canonical, 'https://example.com/proyectos/proyecto-alfa/');
  assert.deepEqual(esProject.alternates, [
    { hreflang: 'es', href: 'https://example.com/proyectos/proyecto-alfa/' },
    { hreflang: 'en', href: 'https://example.com/en/projects/project-alpha/' },
    { hreflang: 'x-default', href: 'https://example.com/proyectos/proyecto-alfa/' },
  ]);

  const enProject = buildCanonicalAndAlternates({
    site: 'https://example.com',
    locale: 'en',
    currentPath: '/en/projects/project-alpha/',
    alternatePath: '/proyectos/proyecto-alfa/',
  });

  assert.equal(enProject.canonical, 'https://example.com/en/projects/project-alpha/');
  assert.deepEqual(enProject.alternates, [
    { hreflang: 'es', href: 'https://example.com/proyectos/proyecto-alfa/' },
    { hreflang: 'en', href: 'https://example.com/en/projects/project-alpha/' },
    { hreflang: 'x-default', href: 'https://example.com/proyectos/proyecto-alfa/' },
  ]);
});

test('case study components and pages contain zero scripts, inline styles, or target=_blank', () => {
  const files = [
    'src/components/project/CaseStudyHeader.astro',
    'src/components/project/CaseStudyFooter.astro',
    'src/pages/proyectos/[slug].astro',
    'src/pages/en/projects/[slug].astro',
  ];

  for (const file of files) {
    const source = readText(file);
    assert.doesNotMatch(source, /<script\b/i, `${file} must not contain <script>`);
    assert.doesNotMatch(source, /<style\b/i, `${file} must not contain <style>`);
    assert.doesNotMatch(source, /\sstyle=/i, `${file} must not contain inline style=`);
    assert.doesNotMatch(source, /\son[a-z]+\s*=/i, `${file} must not contain inline event handlers`);
    assert.doesNotMatch(source, /target=["']_blank["']/i, `${file} must not use target="_blank"`);
  }
});
