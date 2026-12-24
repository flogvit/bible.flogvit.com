// A kvn copy older than free-bible is replaced before the tests load it (#124).
//
// The checkout had a copy staged the day before, `main` used a function added to
// free-bible since, and `bun test <file>` failed on the import. Runs in a small
// project of its own, with the real scripts, preload and bunfig.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

// Every step starts bun, and installs a local package: seconds on a busy machine.
setDefaultTimeout(60_000);

const ROOT = path.join(import.meta.dir, '..');
let dir: string;
let app: string;
let kvn: string;

const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

function bun(...args: string[]): { code: number; out: string } {
  const r = Bun.spawnSync([process.execPath, ...args], {
    cwd: app,
    env: { ...process.env, FREE_BIBLE_DIR: path.join(dir, 'free-bible') },
    stdout: 'pipe',
    stderr: 'pipe',
  });
  return { code: r.exitCode, out: r.stdout.toString() + r.stderr.toString() };
}

const bunTest = () => bun('test', './test/uses-kvn.test.ts');

/** The app's own test: it loads `name` from the package. */
const uses = (name: string) =>
  write(
    path.join(app, 'test/uses-kvn.test.ts'),
    `import { ${name} } from '@free-bible/kvn';\nimport { expect, test } from 'bun:test';\ntest('kvn', () => expect(${name}).toBe(1));\n`,
  );

beforeAll(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ensure-kvn-'));
  app = path.join(dir, 'app');
  kvn = path.join(dir, 'free-bible/kvn');
  write(path.join(kvn, 'package.json'), JSON.stringify({ name: '@free-bible/kvn', version: '1.0.0', type: 'module', exports: './src/kvn.ts' }));
  write(path.join(kvn, 'tsconfig.json'), '{}');
  write(path.join(kvn, 'mappings/a.json'), '{}');
  write(path.join(kvn, 'src/kvn.ts'), 'export const before = 1;\n');

  write(path.join(app, 'package.json'), JSON.stringify({ name: 'app', type: 'module', dependencies: { '@free-bible/kvn': 'file:kvn-package' } }));
  fs.cpSync(path.join(ROOT, 'scripts'), path.join(app, 'scripts'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'bunfig.toml'), path.join(app, 'bunfig.toml'));
  write(path.join(app, 'test/preload.ts'), fs.readFileSync(path.join(ROOT, 'test/preload.ts'), 'utf8'));
});

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

test('a fresh checkout gets the package, and the next run leaves it alone', () => {
  uses('before');
  expect(bun('scripts/ensure-kvn.ts').code).toBe(0);
  const { code, out } = bunTest();
  expect(out).toContain('1 pass');
  expect(out).not.toContain('Stager');
  expect(code).toBe(0);
});

test('free-bible has moved on: the new copy is there before the test loads it', () => {
  write(path.join(kvn, 'src/kvn.ts'), 'export const before = 1;\nexport const after = 1;\n');
  uses('after');
  const { code, out } = bunTest();
  expect(out).toContain('1 pass');
  expect(code).toBe(0);
});

test('no free-bible to compare with: the copy that is there is used', () => {
  fs.renameSync(path.join(dir, 'free-bible'), path.join(dir, 'elsewhere'));
  expect(bunTest().code).toBe(0);
});
