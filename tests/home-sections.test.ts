import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readText(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

const HOME_COMPONENTS = [
  'src/components/ui/Tag.astro',
  'src/components/project/ProjectMeta.astro',
  'src/components/project/ProjectCard.astro',
  'src/components/sections/Hero.astro',
  'src/components/sections/SelectedProjects.astro',
  'src/components/sections/OtherProjects.astro',
  'src/components/sections/Experience.astro',
  'src/components/sections/Stack.astro',
  'src/components/sections/Contact.astro',
  'src/pages/index.astro',
  'src/pages/en/index.astro',
] as const;

test('home components contain zero scripts, inline styles, event handlers, or target=_blank', () => {
  for (const file of HOME_COMPONENTS) {
    const source = readText(file);
    assert.doesNotMatch(source, /<script\b/i, `${file} must not contain <script>`);
    assert.doesNotMatch(source, /<style\b/i, `${file} must not contain <style>`);
    assert.doesNotMatch(source, /\sstyle=/i, `${file} must not contain inline style=`);
    assert.doesNotMatch(source, /\son[a-z]+\s*=/i, `${file} must not contain inline event handlers`);
    assert.doesNotMatch(
      source,
      /target=["']_blank["']/i,
      `${file} should not force target="_blank" by default`,
    );
  }
});

test('home pages maintain recruiter-first section order and single H1 hierarchy', () => {
  const expectedOrder = [
    '<Hero',
    '<SelectedProjects',
    '<OtherProjects',
    '<Experience',
    '<Stack',
    '<Contact',
  ];

  for (const page of ['src/pages/index.astro', 'src/pages/en/index.astro']) {
    const source = readText(page);
    let lastIndex = -1;
    for (const marker of expectedOrder) {
      const idx = source.indexOf(marker);
      assert.ok(idx > lastIndex, `${page} must render ${marker} in recruiter-first order`);
      lastIndex = idx;
    }
  }

  const hero = readText('src/components/sections/Hero.astro');
  assert.match(hero, /<h1\b/);

  for (const file of [
    'src/components/sections/SelectedProjects.astro',
    'src/components/sections/OtherProjects.astro',
    'src/components/sections/Experience.astro',
    'src/components/sections/Stack.astro',
    'src/components/sections/Contact.astro',
  ]) {
    assert.doesNotMatch(readText(file), /<h1\b/, `${file} must not declare a duplicate <h1>`);
  }
});

test('external links in Hero, Contact, ProjectMeta, and OtherProjects include rel="noopener noreferrer"', () => {
  for (const file of [
    'src/components/sections/Hero.astro',
    'src/components/sections/Contact.astro',
    'src/components/project/ProjectMeta.astro',
    'src/components/sections/OtherProjects.astro',
  ]) {
    const source = readText(file);
    assert.match(source, /rel="noopener noreferrer"/, `${file} must protect external links`);
  }
});

test('layout.css uses native container queries for project cards and stack groups', () => {
  const css = readText('src/styles/layout.css');
  assert.match(css, /\.project-card-wrap\s*\{[\s\S]*container-type:\s*inline-size;/);
  assert.match(css, /\.stack-card-wrap\s*\{[\s\S]*container-type:\s*inline-size;/);
  assert.match(css, /@container\s*\(/);
});
