import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function readProjectFile(relativePath: string): string {
  return readFileSync(path.join(rootDir, relativePath), 'utf8');
}

interface PackageJson {
  packageManager?: string;
  engines?: { node?: string };
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

const EXPECTED_DEPENDENCIES: Readonly<Record<string, string>> = {
  astro: '7.4.11',
  sharp: '0.35.5',
};

const EXPECTED_DEV_DEPENDENCIES: Readonly<Record<string, string>> = {
  '@astrojs/check': '0.9.12',
  '@lhci/cli': '0.16.1',
  '@types/node': '24.19.2',
  typescript: '6.0.3',
};

test('package.json fixes toolchain, scripts, and exact 6 approved dependencies', () => {
  const pkg = JSON.parse(readProjectFile('package.json')) as PackageJson;

  assert.equal(pkg.packageManager, 'pnpm@12.19.0');
  assert.equal(pkg.engines?.node, '>=24.16.0 <25');
  assert.equal(pkg.scripts?.check, 'astro sync && astro check');

  assert.deepEqual(pkg.dependencies, EXPECTED_DEPENDENCIES);
  assert.deepEqual(pkg.devDependencies, EXPECTED_DEV_DEPENDENCIES);

  const allVersions = [
    ...Object.values(pkg.dependencies ?? {}),
    ...Object.values(pkg.devDependencies ?? {}),
  ];
  assert.equal(allVersions.length, 6);

  for (const version of allVersions) {
    assert.match(version, /^\d+\.\d+\.\d+$/, `Expected exact semver version, got: ${version}`);
  }
});

test('.node-version pins Node 24.16.0', () => {
  assert.equal(readProjectFile('.node-version').trim(), '24.16.0');
});

test('.npmrc enforces supply-chain protections', () => {
  const npmrc = readProjectFile('.npmrc');
  const requiredSettings = [
    'ignore-scripts=true',
    'save-exact=true',
    'strict-peer-dependencies=true',
    'auto-install-peers=false',
    'engine-strict=true',
  ];

  for (const setting of requiredSettings) {
    assert.match(npmrc, new RegExp(`^${setting}$`, 'm'));
  }
});

test('pnpm-workspace.yaml enforces quarantine, ignoreScripts, and multi-arch support', () => {
  const workspace = readProjectFile('pnpm-workspace.yaml');
  const requiredPatterns = [
    /^packages:\s*\[\]$/m,
    /^minimumReleaseAge:\s*10080$/m,
    /^ignoreScripts:\s*true$/m,
    /^saveExact:\s*true$/m,
    /^strictPeerDependencies:\s*true$/m,
    /^autoInstallPeers:\s*false$/m,
    /^supportedArchitectures:$/m,
    /^\s+-\s*linux$/m,
    /^\s+-\s*win32$/m,
    /^\s+-\s*x64$/m,
  ];

  for (const pattern of requiredPatterns) {
    assert.match(workspace, pattern);
  }
});

test('astro.config.mjs enforces strict static and CSP-safe defaults', async () => {
  const configModule = (await import('../astro.config.mjs')) as {
    default: {
      output?: string;
      trailingSlash?: string;
      prefetch?: boolean;
      build?: { format?: string; inlineStylesheets?: string };
      markdown?: { syntaxHighlight?: boolean };
      vite?: { build?: { assetsInlineLimit?: number } };
    };
  };
  const config = configModule.default;

  assert.equal(config.output, 'static');
  assert.equal(config.trailingSlash, 'always');
  assert.equal(config.prefetch, false);
  assert.equal(config.build?.format, 'directory');
  assert.equal(config.build?.inlineStylesheets, 'never');
  assert.equal(config.markdown?.syntaxHighlight, false);
  assert.equal(config.vite?.build?.assetsInlineLimit, 0);
});

test('CI workflow pins actions by full SHA, disables credential persistence, and runs gates', () => {
  const workflow = readProjectFile('.github/workflows/ci.yml');

  assert.match(workflow, /contents:\s*read/);
  assert.match(workflow, /persist-credentials:\s*false/);

  const usesLines = workflow
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('uses:'));

  assert.ok(usesLines.length >= 2, 'Expected at least 2 GitHub Actions steps');
  for (const line of usesLines) {
    assert.match(
      line,
      /^uses:\s+[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+@[0-9a-f]{40}(\s+#.*)?$/,
      `Action must be pinned by 40-char SHA: ${line}`,
    );
  }

  for (const cmd of [
    'corepack pnpm install --frozen-lockfile',
    'corepack pnpm audit --audit-level high',
    'corepack pnpm check',
    'corepack pnpm test',
    'corepack pnpm build',
  ]) {
    assert.ok(workflow.includes(cmd), `CI workflow must include: ${cmd}`);
  }
});

test('sharp loads and encodes an image without install scripts', async () => {
  const pngBuffer = await sharp({
    create: {
      width: 1,
      height: 1,
      channels: 4,
      background: { r: 10, g: 11, b: 13, alpha: 1 },
    },
  })
    .png()
    .toBuffer();

  assert.ok(pngBuffer.byteLength > 0);
  assert.deepEqual(pngBuffer.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
});
