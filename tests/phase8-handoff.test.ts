import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  buildHeaderRules,
  formatCloudflareNetlifyHeaders,
} from '../deploy/headers.ts';
import {
  MAX_CV_PDF_BYTES,
  inspectPdfBuffer,
} from '../src/lib/content-integrity.ts';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readProjectFile(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

test('public/_headers stays byte-for-byte synced with deploy/headers.ts for Cloudflare Pages', () => {
  const actual = readProjectFile('public/_headers').replaceAll('\r\n', '\n');
  const expected = formatCloudflareNetlifyHeaders(
    buildHeaderRules({ includeHsts: false }),
  );

  assert.equal(actual, expected);
  assert.equal(
    existsSync(path.join(rootDir, 'vercel.json')),
    false,
    'Only the selected host adapter (Cloudflare Pages _headers) should exist',
  );
});

test('handoff documentation exists and covers content, Cloudflare Pages deploy, and security', () => {
  const contentDoc = readProjectFile('docs/CONTENT.md');
  const deployDoc = readProjectFile('docs/DEPLOY.md');
  const securityDoc = readProjectFile('docs/SECURITY.md');

  assert.match(contentDoc, /CONTENT_MODE=final/);
  assert.match(contentDoc, /## Problema/);
  assert.match(contentDoc, /## Problem/);
  assert.match(contentDoc, /metadatos privados/i);

  assert.match(deployDoc, /Cloudflare Pages/);
  assert.match(deployDoc, /curl -sSI/);
  assert.match(deployDoc, /public\/_headers/);
  assert.match(deployDoc, /SITE_URL/);

  assert.match(securityDoc, /script-src 'none'/);
  assert.match(securityDoc, /minimumReleaseAge: 10080/);
  assert.match(securityDoc, /ignore-scripts=true/);
  assert.match(securityDoc, /persist-credentials: false/);
});

test('inspectPdfBuffer validates header, size budget, local path leaks, and final-mode metadata', () => {
  const cleanPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'latin1');
  assert.deepEqual(inspectPdfBuffer(cleanPdf, 'cv.pdf', 'placeholder'), []);
  assert.deepEqual(inspectPdfBuffer(cleanPdf, 'cv.pdf', 'final'), []);

  const notPdf = Buffer.from('not a pdf', 'utf8');
  assert.ok(
    inspectPdfBuffer(notPdf, 'bad.pdf', 'placeholder').some((e) =>
      e.includes('valid %PDF- header'),
    ),
  );

  const oversized = Buffer.alloc(MAX_CV_PDF_BYTES + 10, 0x20);
  oversized.write('%PDF-1.4\n', 0, 'ascii');
  assert.ok(
    inspectPdfBuffer(oversized, 'big.pdf', 'placeholder').some((e) =>
      e.includes('exceeds budget'),
    ),
  );

  const leakedPath = Buffer.from(
    '%PDF-1.4\n(C:\\Users\\private\\Desktop\\cv.docx)\n%%EOF\n',
    'latin1',
  );
  assert.ok(
    inspectPdfBuffer(leakedPath, 'leak.pdf', 'placeholder').some((e) =>
      e.includes('local filesystem path'),
    ),
  );

  const privateMeta = Buffer.from(
    '%PDF-1.4\n<< /Author (Private Local User) >>\n%%EOF\n',
    'latin1',
  );
  assert.deepEqual(inspectPdfBuffer(privateMeta, 'meta.pdf', 'placeholder'), []);
  assert.ok(
    inspectPdfBuffer(privateMeta, 'meta.pdf', 'final').some((e) =>
      e.includes('unstripped metadata field'),
    ),
  );

  const placeholderPdf = Buffer.from(
    '%PDF-1.4\n(CV Placeholder ES - Sustituir en Fase 8)\n%%EOF\n',
    'latin1',
  );
  assert.deepEqual(inspectPdfBuffer(placeholderPdf, 'es.pdf', 'placeholder'), []);
  assert.ok(
    inspectPdfBuffer(placeholderPdf, 'es.pdf', 'final').some((e) =>
      e.includes('Placeholder PDF content'),
    ),
  );
});
