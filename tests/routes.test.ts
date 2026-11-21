import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SECTION_ANCHORS,
  SECTION_ORDER,
  certificationsPath,
  homePath,
  projectPath,
  resolveAlternateProjectPath,
  sectionPath,
  type TranslatableProjectRef,
} from '../src/i18n/routes.ts';

const SAMPLE_REFS: readonly TranslatableProjectRef[] = [
  { locale: 'es', slug: 'proyecto-alfa', translationKey: 'project-alpha' },
  { locale: 'en', slug: 'project-alpha', translationKey: 'project-alpha' },
  { locale: 'es', slug: 'proyecto-beta', translationKey: 'project-beta' },
  { locale: 'en', slug: 'project-beta', translationKey: 'project-beta' },
];

test('homePath and sectionPath generate localized URLs with neutral anchors', () => {
  assert.equal(homePath('es'), '/');
  assert.equal(homePath('en'), '/en/');
  assert.equal(certificationsPath('es'), '/certificados/');
  assert.equal(certificationsPath('en'), '/en/certificates/');

  assert.deepEqual(SECTION_ORDER, ['work', 'experience', 'stack', 'contact']);
  assert.deepEqual(SECTION_ANCHORS, {
    work: '#work',
    experience: '#experience',
    stack: '#stack',
    contact: '#contact',
  });

  assert.equal(sectionPath('es', 'work'), '/#work');
  assert.equal(sectionPath('es', 'experience'), '/#experience');
  assert.equal(sectionPath('en', 'stack'), '/en/#stack');
  assert.equal(sectionPath('en', 'contact'), '/en/#contact');
});

test('projectPath builds localized routes and rejects invalid slugs', () => {
  assert.equal(projectPath('es', 'proyecto-alfa'), '/proyectos/proyecto-alfa/');
  assert.equal(projectPath('en', 'project-alpha'), '/en/projects/project-alpha/');

  assert.throws(() => projectPath('es', 'Proyecto_Mal'), /Invalid project slug/);
  assert.throws(() => projectPath('en', '../escape'), /Invalid project slug/);
  assert.throws(() => projectPath('es', ''), /Invalid project slug/);
});

test('resolveAlternateProjectPath resolves equivalent localized route by translationKey', () => {
  assert.equal(
    resolveAlternateProjectPath('project-alpha', 'es', SAMPLE_REFS),
    '/en/projects/project-alpha/',
  );
  assert.equal(
    resolveAlternateProjectPath('project-alpha', 'en', SAMPLE_REFS),
    '/proyectos/proyecto-alfa/',
  );

  assert.throws(
    () => resolveAlternateProjectPath('missing-key', 'es', SAMPLE_REFS),
    /Missing "en" translation/,
  );
});
