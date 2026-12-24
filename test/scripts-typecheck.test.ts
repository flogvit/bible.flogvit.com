/**
 * `bun run typecheck` covers scripts/ (#125).
 *
 * tsconfig.json listed only src/ and test/, so the import that writes to the
 * production database was never type-checked, and two scripts had errors no one
 * saw. A script that a test imports is checked through that import, so a green
 * run says nothing about the others: this asks tsc which files it reads. That
 * those files have no errors is `typecheck.test.ts`, over the same tsconfig.
 */
import { expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = Bun.fileURLToPath(new URL('..', import.meta.url));
const TSC = Bun.fileURLToPath(import.meta.resolve('typescript/bin/tsc'));

test(
  'tsc reads every script in scripts/',
  async () => {
    const proc = Bun.spawn([process.execPath, TSC, '--listFilesOnly'], {
      cwd: ROOT,
      stdout: 'pipe',
      stderr: 'inherit',
    });
    const [out, code] = await Promise.all([new Response(proc.stdout).text(), proc.exited]);
    expect(code).toBe(0);

    const read = new Set(out.trim().split('\n'));
    const scripts = readdirSync(join(ROOT, 'scripts')).filter((name) => name.endsWith('.ts'));
    expect(scripts).toContain('import-bible.ts');
    expect(scripts.filter((name) => !read.has(join(ROOT, 'scripts', name)))).toEqual([]);
  },
  60_000,
);
