import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function readProjectFile(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

interface LighthouseConfig {
  ci: {
    collect: {
      staticDistDir: string;
      numberOfRuns: number;
      url: string[];
      settings?: { chromeFlags?: string };
    };
    assert: {
      assertions: Record<string, [string, { minScore: number }]>;
    };
    upload?: unknown;
  };
}

test('lighthouserc.cjs enforces 3 runs and >=0.95 thresholds across all four categories', () => {
  const config = require(path.join(rootDir, 'lighthouserc.cjs')) as LighthouseConfig;

  assert.equal(config.ci.collect.staticDistDir, './dist');
  assert.equal(config.ci.collect.numberOfRuns, 3);
  assert.equal(config.ci.upload, undefined, 'LHCI must not upload reports to external servers');

  assert.ok(config.ci.collect.url.includes('http://localhost/'));
  assert.ok(config.ci.collect.url.includes('http://localhost/en/'));
  assert.ok(
    config.ci.collect.url.every((u) => !u.includes('404')),
    'LHCI must not audit the intentional noindex 404 page',
  );

  for (const category of [
    'categories:performance',
    'categories:accessibility',
    'categories:best-practices',
    'categories:seo',
  ]) {
    const assertion = config.ci.assert.assertions[category];
    assert.ok(assertion, `Missing Lighthouse assertion for ${category}`);
    assert.equal(assertion[0], 'error');
    assert.ok(assertion[1].minScore >= 0.95, `${category} threshold must be >= 0.95`);
  }
});

test('.github/dependabot.yml configures monthly npm and github-actions updates with 7-day cooldown', () => {
  const dependabot = readProjectFile('.github/dependabot.yml');

  assert.match(dependabot, /^version:\s*2$/m);
  assert.match(dependabot, /package-ecosystem:\s*"?npm"?/);
  assert.match(dependabot, /package-ecosystem:\s*"?github-actions"?/);
  assert.match(dependabot, /interval:\s*"?monthly"?/);

  const cooldownMatches = dependabot.match(/default-days:\s*7/g) ?? [];
  assert.equal(cooldownMatches.length, 2, 'Both ecosystems must configure a 7-day cooldown');
});

test('.github/workflows/ci.yml executes all 7 required gates including verify:dist and lhci', () => {
  const workflow = readProjectFile('.github/workflows/ci.yml');

  for (const cmd of [
    'corepack pnpm install --frozen-lockfile',
    'corepack pnpm audit --audit-level high',
    'corepack pnpm check',
    'corepack pnpm test',
    'corepack pnpm build',
    'corepack pnpm verify:dist',
    'corepack pnpm lhci',
  ]) {
    assert.ok(workflow.includes(cmd), `CI workflow must include: ${cmd}`);
  }
});
