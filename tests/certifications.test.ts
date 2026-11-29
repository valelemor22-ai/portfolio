import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CERTIFICATIONS, type CertificationEntry } from '../src/data/certifications.ts';
import { EDUCATION } from '../src/data/education.ts';
import { EXPERIENCE } from '../src/data/experience.ts';
import { PROFILE } from '../src/data/profile.ts';
import { STACK_GROUPS } from '../src/data/stack.ts';
import { validateSiteDataIntegrity } from '../src/lib/content-integrity.ts';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');

function readText(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

test('repository certifications pass validation in both placeholder and final mode, and final mode rejects placeholder fixtures', () => {
  assert.equal(CERTIFICATIONS.length, 12, 'Expected all 12 real certifications');
  assert.equal(
    CERTIFICATIONS.filter((cert) => Boolean(cert.pdfUrl)).length,
    10,
    'Expected 10 hosted certificate PDFs',
  );
  assert.equal(
    CERTIFICATIONS.filter((cert) => Boolean(cert.credentialUrl)).length,
    9,
    'Expected 9 official external verification URLs',
  );

  for (const mode of ['placeholder', 'final'] as const) {
    const errors = validateSiteDataIntegrity(
      {
        profile: PROFILE,
        experience: EXPERIENCE,
        education: EDUCATION,
        certifications: CERTIFICATIONS,
        stackGroups: STACK_GROUPS,
      },
      { contentMode: mode, publicDir },
    );
    assert.deepEqual(errors, [], `Unexpected errors in ${mode} mode: ${errors.join('; ')}`);
  }

  const fixtureWithPlaceholder: readonly CertificationEntry[] = [
    ...CERTIFICATIONS,
    {
      id: 'placeholder-cert',
      category: 'backend',
      title: { es: '[PLACEHOLDER] Curso demo', en: '[PLACEHOLDER] Demo course' },
      issuer: 'example.com',
      issueDate: '2025-01',
      skills: ['TypeScript'],
    },
  ];

  const rejectedErrors = validateSiteDataIntegrity(
    {
      profile: PROFILE,
      experience: EXPERIENCE,
      education: EDUCATION,
      certifications: fixtureWithPlaceholder,
      stackGroups: STACK_GROUPS,
    },
    { contentMode: 'final', publicDir },
  );
  assert.ok(
    rejectedErrors.some((e) => e.includes('certifications(placeholder-cert)') && e.includes('Placeholder token')),
    'Final mode must reject placeholder tokens in certifications',
  );
});

test('validateSiteDataIntegrity rejects invalid certification dates, URLs, duplicate IDs, and empty fields', () => {
  const brokenCerts: readonly CertificationEntry[] = [
    {
      id: 'dup-cert',
      category: 'backend',
      title: { es: '', en: 'Valid EN title' },
      issuer: '',
      issueDate: '2025-10',
      expirationDate: '2025-02',
      credentialUrl: 'http://insecure.example.com/cert',
      skills: [],
    },
    {
      id: 'dup-cert',
      category: 'frontend',
      title: { es: 'Título ES', en: 'Title EN' },
      issuer: 'Issuer',
      issueDate: '2025-13',
      pdfUrl: '/certificates/../cv/es.pdf',
      skills: ['TypeScript'],
    },
    {
      id: 'missing-pdf-cert',
      category: 'databases',
      title: { es: 'Falta PDF', en: 'Missing PDF' },
      issuer: 'Issuer',
      issueDate: '2025-05',
      pdfUrl: '/certificates/non-existent-file.pdf',
      skills: ['SQL'],
    },
  ];

  const errors = validateSiteDataIntegrity(
    {
      profile: PROFILE,
      experience: EXPERIENCE,
      education: EDUCATION,
      certifications: brokenCerts,
      stackGroups: STACK_GROUPS,
    },
    { contentMode: 'placeholder', publicDir },
  );

  assert.ok(errors.some((e) => e.includes('duplicate id')));
  assert.ok(errors.some((e) => e.includes('issuer must not be empty')));
  assert.ok(errors.some((e) => e.includes('precedes startDate')));
  assert.ok(errors.some((e) => e.includes('must use https://')));
  assert.ok(errors.some((e) => e.includes('skills must not be empty')));
  assert.ok(errors.some((e) => e.includes('title.es must not be empty')));
  assert.ok(errors.some((e) => e.includes('Invalid ISO year-month')));
  assert.ok(errors.some((e) => e.includes('must point to /certificates/<kebab-slug>.pdf')));
  assert.ok(errors.some((e) => e.includes('missing PDF file on disk')));
});

test('certifications components and pages contain zero scripts, inline styles, or target=_blank', () => {
  const files = [
    'src/components/sections/CertificationList.astro',
    'src/pages/certificados/index.astro',
    'src/pages/en/certificates/index.astro',
  ];

  for (const file of files) {
    const source = readText(file);
    assert.doesNotMatch(source, /<script\b/i, `${file} must not contain <script>`);
    assert.doesNotMatch(source, /<style\b/i, `${file} must not contain <style>`);
    assert.doesNotMatch(source, /\sstyle=/i, `${file} must not contain inline style=`);
    assert.doesNotMatch(source, /\son[a-z]+\s*=/i, `${file} must not contain inline event handlers`);
    assert.doesNotMatch(source, /target=["']_blank["']/i, `${file} must not use target="_blank"`);
  }

  const listComponent = readText('src/components/sections/CertificationList.astro');
  assert.match(listComponent, /rel="noopener noreferrer"/);
  assert.match(listComponent, /<h1\b/);
});
