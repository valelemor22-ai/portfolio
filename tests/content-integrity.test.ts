import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CERTIFICATIONS } from '../src/data/certifications.ts';
import { EDUCATION } from '../src/data/education.ts';
import { EXPERIENCE } from '../src/data/experience.ts';
import { PROFILE } from '../src/data/profile.ts';
import { STACK_GROUPS } from '../src/data/stack.ts';
import type { Locale } from '../src/i18n/locales.ts';
import {
  inspectMarkdownBody,
  validateAllContent,
  validateProjectsIntegrity,
  validateSiteDataIntegrity,
  type ProjectRecord,
  type SiteDataBundle,
} from '../src/lib/content-integrity.ts';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');
const projectsRoot = path.join(rootDir, 'src', 'content', 'projects');

function parseSimpleYamlFrontmatter(raw: string): {
  data: Record<string, unknown>;
  body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  assert.ok(match && match[1] && match[2] !== undefined, 'Expected YAML frontmatter delimited by ---');

  const lines = match[1].split(/\r?\n/);
  const data: Record<string, unknown> = {};
  let currentKey: string | null = null;
  let currentMode: 'array' | 'object' | null = null;

  const parseScalar = (value: string): unknown => {
    const trimmed = value.trim();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (/^\d+$/.test(trimmed)) return Number(trimmed);
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed.slice(1, -1);
    }
    return trimmed;
  };

  for (const line of lines) {
    if (!line.trim()) continue;
    if (/^\s+-\s+/.test(line) && currentKey) {
      const item = parseScalar(line.replace(/^\s+-\s+/, ''));
      const arr = (data[currentKey] as unknown[]) ?? [];
      arr.push(item);
      data[currentKey] = arr;
      currentMode = 'array';
      continue;
    }

    const nestedMatch = /^\s+([a-zA-Z0-9_]+):\s*(.*)$/.exec(line);
    if (nestedMatch && nestedMatch[1] && currentKey) {
      const obj = (currentMode === 'object' ? data[currentKey] : {}) as Record<string, unknown>;
      obj[nestedMatch[1]] = parseScalar(nestedMatch[2] ?? '');
      data[currentKey] = obj;
      currentMode = 'object';
      continue;
    }

    const topMatch = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(line);
    if (topMatch && topMatch[1]) {
      const key = topMatch[1];
      const rest = topMatch[2] ?? '';
      currentKey = key;
      if (rest.trim() === '') {
        data[key] = undefined;
        currentMode = null;
      } else {
        data[key] = parseScalar(rest);
        currentMode = null;
      }
    }
  }

  return { data, body: match[2] };
}

function loadRepoProjects(): ProjectRecord[] {
  const records: ProjectRecord[] = [];
  for (const locale of ['es', 'en'] as const) {
    const dir = path.join(projectsRoot, locale);
    const files = readdirSync(dir)
      .filter((name) => name.endsWith('.md'))
      .sort();

    for (const file of files) {
      const slug = file.replace(/\.md$/, '');
      const raw = readFileSync(path.join(dir, file), 'utf8');
      const { data, body } = parseSimpleYamlFrontmatter(raw);
      records.push({
        id: `${locale}/${slug}`,
        locale: data.locale as Locale,
        translationKey: String(data.translationKey ?? ''),
        title: String(data.title ?? ''),
        summary: String(data.summary ?? ''),
        role: String(data.role ?? ''),
        year: Number(data.year ?? 0),
        stack: (data.stack as string[]) ?? [],
        featured: Boolean(data.featured),
        order: Number(data.order ?? 100),
        cover: data.cover,
        coverAlt: data.coverAlt ? String(data.coverAlt) : undefined,
        privateRepo: Boolean(data.privateRepo),
        links: (data.links as { repo?: string; demo?: string }) ?? {},
        seo: data.seo as { title?: string; description?: string } | undefined,
        draft: Boolean(data.draft),
        body,
      });
    }
  }
  return records;
}

const VALID_ES_BODY = `
## Problema

Contexto del problema con enlace seguro [documentación](https://example.com/docs) y código \`<span>inline</span>\`.

## Arquitectura y decisiones

\`\`\`ts
const markup = '<div>permitido dentro de bloque de código</div>';
\`\`\`

## Retos

Detalles técnicos.

## Resultados

Conclusiones.
`;

const VALID_EN_BODY = `
## Problem

Problem overview with safe link [docs](https://example.com/docs).

## Architecture and decisions

Architecture notes.

## Challenges

Technical tradeoffs.

## Outcomes

Verified outcomes.
`;

function makeValidProjectPair(
  key: string,
  order: number,
  featured: boolean,
): readonly [ProjectRecord, ProjectRecord] {
  const base = {
    translationKey: key,
    role: 'Full Stack Developer',
    year: 2026,
    stack: ['TypeScript', 'Node.js', 'PostgreSQL'],
    featured,
    order,
    links: { repo: `https://github.com/org/${key}` },
    draft: false,
  };

  return [
    {
      ...base,
      id: `es/${key}-es`,
      locale: 'es',
      title: `Proyecto de prueba ${order}`,
      summary:
        'Resumen técnico suficientemente largo para cumplir el contrato de longitud mínima del esquema de proyecto.',
      body: VALID_ES_BODY,
    },
    {
      ...base,
      id: `en/${key}-en`,
      locale: 'en',
      title: `Sample project ${order}`,
      summary:
        'Technical summary long enough to satisfy the minimum length contract defined by the project schema.',
      body: VALID_EN_BODY,
    },
  ];
}

function makeThreeValidPairs(): ProjectRecord[] {
  return [
    ...makeValidProjectPair('alpha', 1, true),
    ...makeValidProjectPair('beta', 2, true),
    ...makeValidProjectPair('gamma', 3, true),
  ];
}

const REPO_SITE_DATA: SiteDataBundle = {
  profile: PROFILE,
  experience: EXPERIENCE,
  education: EDUCATION,
  certifications: CERTIFICATIONS,
  stackGroups: STACK_GROUPS,
};

test('repository content passes all integrity checks in both placeholder and final content mode', () => {
  const projects = loadRepoProjects();
  assert.equal(projects.length, 12, 'Expected 6 ES + 6 EN projects (3 featured + 3 other per locale)');

  for (const mode of ['placeholder', 'final'] as const) {
    const result = validateAllContent(projects, REPO_SITE_DATA, {
      contentMode: mode,
      publicDir,
    });
    assert.equal(
      result.ok,
      true,
      `Unexpected integrity errors in "${mode}" mode:\n${result.errors.join('\n')}`,
    );
  }
});

test('final content mode rejects placeholder tokens in projects and site data fixtures', () => {
  const placeholderProjects = makeThreeValidPairs();
  placeholderProjects[0] = {
    ...placeholderProjects[0]!,
    title: '[PLACEHOLDER] Proyecto pendiente',
  };
  const projErrors = validateProjectsIntegrity(placeholderProjects, 'final');
  assert.ok(
    projErrors.some((err) => err.includes('not allowed in final content mode')),
    'Expected placeholder rejection errors in final mode',
  );

  const placeholderSiteData: SiteDataBundle = {
    ...REPO_SITE_DATA,
    profile: {
      ...PROFILE,
      name: 'Nombre Apellido',
    },
  };
  const siteErrors = validateSiteDataIntegrity(placeholderSiteData, {
    contentMode: 'final',
    publicDir,
  });
  assert.ok(
    siteErrors.some((err) => err.includes('not allowed in final content mode')),
    'Expected placeholder rejection in site data',
  );
});

test('fails with clear message when translation parity is broken', () => {
  const fixtures = makeThreeValidPairs().filter((p) => p.id !== 'en/gamma-en');
  const errors = validateProjectsIntegrity(fixtures, 'placeholder');

  assert.ok(
    errors.some((err) => err.includes('translationKey("gamma")') && err.includes('es=1, en=0')),
    `Expected missing translation error, got: ${errors.join('; ')}`,
  );
});

test('fails when frontmatter locale does not match folder', () => {
  const fixtures = makeThreeValidPairs();
  fixtures[0] = { ...fixtures[0]!, locale: 'en' };
  const errors = validateProjectsIntegrity(fixtures, 'placeholder');

  assert.ok(
    errors.some((err) => err.includes('does not match folder')),
    `Expected folder/locale mismatch error, got: ${errors.join('; ')}`,
  );
});

test('fails when stack, featured, or order diverge across translations or order duplicates', () => {
  const fixtures = makeThreeValidPairs();
  fixtures[1] = {
    ...fixtures[1]!,
    stack: ['TypeScript', 'Node.js', 'SQLite'],
    featured: false,
    order: 2,
  };
  const errors = validateProjectsIntegrity(fixtures, 'placeholder');

  assert.ok(errors.some((err) => err.includes('stack mismatch')));
  assert.ok(errors.some((err) => err.includes('featured mismatch')));
  assert.ok(errors.some((err) => err.includes('order mismatch')));
  assert.ok(errors.some((err) => err.includes('duplicate order')));
});

test('fails when >=3 published projects exist but featured count is not exactly 3', () => {
  const fixtures = [
    ...makeValidProjectPair('alpha', 1, true),
    ...makeValidProjectPair('beta', 2, true),
    ...makeValidProjectPair('gamma', 3, false),
  ];
  const errors = validateProjectsIntegrity(fixtures, 'placeholder');

  assert.ok(
    errors.some((err) => err.includes('expected exactly 3 featured published projects')),
    `Expected featured count error, got: ${errors.join('; ')}`,
  );
});

test('markdown body validator rejects missing/out-of-order H2, H1, raw HTML, and unsafe links', () => {
  const badOrder = `
## Problema
Text
## Retos
Text
## Arquitectura y decisiones
Text
## Resultados
Text
`;
  const orderErrors = inspectMarkdownBody(badOrder, 'es', 'fixture');
  assert.ok(orderErrors.some((err) => err.includes('in exact order')));

  const withH1 = `# Título indebido\n${VALID_ES_BODY}`;
  const h1Errors = inspectMarkdownBody(withH1, 'es', 'fixture');
  assert.ok(h1Errors.some((err) => err.includes('must not include H1')));

  const withHtml = `${VALID_ES_BODY}\n<div class="bad">raw</div>\n`;
  const htmlErrors = inspectMarkdownBody(withHtml, 'es', 'fixture');
  assert.ok(htmlErrors.some((err) => err.includes('Raw HTML is prohibited')));

  const withHttpLink = `${VALID_EN_BODY}\n[insecure](http://insecure.example.com)\n`;
  const httpErrors = inspectMarkdownBody(withHttpLink, 'en', 'fixture');
  assert.ok(httpErrors.some((err) => err.includes('Disallowed Markdown link destination')));

  const withJsLink = `${VALID_EN_BODY}\n[xss](javascript:alert(1))\n`;
  const jsErrors = inspectMarkdownBody(withJsLink, 'en', 'fixture');
  assert.ok(jsErrors.some((err) => err.includes('Disallowed Markdown link destination')));
});

test('site data validator rejects invalid ISO dates, highlight mismatch, missing stack group, and missing CVs', () => {
  const brokenData: SiteDataBundle = {
    profile: {
      ...PROFILE,
      email: 'not-an-email',
      githubUrl: 'http://github.com/insecure',
    },
    experience: [
      {
        ...EXPERIENCE[0]!,
        startDate: '2024-13',
        highlights: {
          es: ['Solo uno'],
          en: ['One', 'Two'],
        },
      },
    ],
    education: [
      {
        ...EDUCATION[0]!,
        startDate: '2024-06',
        endDate: '2024-01',
      },
    ],
    stackGroups: STACK_GROUPS.filter((g) => g.key !== 'databases'),
  };

  const errors = validateSiteDataIntegrity(brokenData, {
    contentMode: 'placeholder',
    publicDir: path.join(rootDir, 'non-existent-public-dir'),
  });

  assert.ok(errors.some((err) => err.includes('not a valid email')));
  assert.ok(errors.some((err) => err.includes('must use https://')));
  assert.ok(errors.some((err) => err.includes('missing PDF file on disk')));
  assert.ok(errors.some((err) => err.includes('Invalid ISO year-month')));
  assert.ok(errors.some((err) => err.includes('highlights parity mismatch')));
  assert.ok(errors.some((err) => err.includes('precedes startDate')));
  assert.ok(errors.some((err) => err.includes('missing required group "databases"')));
});

test('draft projects are excluded from published parity and featured counts', () => {
  const draftEs: ProjectRecord = {
    ...makeValidProjectPair('delta-draft', 4, false)[0],
    draft: true,
  };
  const fixtures = [...makeThreeValidPairs(), draftEs];
  const errors = validateProjectsIntegrity(fixtures, 'placeholder');
  assert.deepEqual(errors, []);
});

test('privateRepo allows omitting repo/demo links, blocks privateRepo+repo 404 leaks, and enforces ES/EN parity', () => {
  const validPrivate = makeThreeValidPairs().map((p) => ({
    ...p,
    privateRepo: true,
    links: {},
  }));
  assert.deepEqual(validateProjectsIntegrity(validPrivate, 'placeholder'), []);

  const leakedRepo = validPrivate.map((p, idx) =>
    idx === 0 ? { ...p, links: { repo: 'https://github.com/org/private-repo' } } : p,
  );
  const leakErrors = validateProjectsIntegrity(leakedRepo, 'placeholder');
  assert.ok(leakErrors.some((err) => err.includes('privateRepo: true must not include links.repo')));

  const parityMismatch = validPrivate.map((p, idx) =>
    idx === 1 ? { ...p, privateRepo: false, links: { demo: 'https://demo.pages.dev' } } : p,
  );
  const parityErrors = validateProjectsIntegrity(parityMismatch, 'placeholder');
  assert.ok(parityErrors.some((err) => err.includes('privateRepo mismatch')));
});
