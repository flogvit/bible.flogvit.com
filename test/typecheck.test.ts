/**
 * The merge gate type-checks too (#308).
 *
 * The deploy gate runs `bun run typecheck` before it builds anything; the merge
 * gate is `bun run test`, which did not. A type error in a TEST file (#304's
 * `rep.root`, possibly undefined under `noUncheckedIndexedAccess`) therefore
 * passed the merge gate, landed on main, and stopped every bibel deploy in the
 * type-check step. This test runs the same `tsc --noEmit` over the same
 * tsconfig, so the merge gate is red on exactly what the deploy gate is red on.
 */
import { expect, test } from 'bun:test';

const ROOT = Bun.fileURLToPath(new URL('..', import.meta.url));
const TSC = Bun.fileURLToPath(import.meta.resolve('typescript/bin/tsc'));

// Measured 8.6 s on an idle M5; a busy machine takes several times that.
const TSC_TIMEOUT_MS = 180_000;

test(
  'tsc --noEmit finds no type errors in src/, test/ and scripts/',
  async () => {
    const proc = Bun.spawn([process.execPath, TSC, '--noEmit', '--pretty', 'false'], {
      cwd: ROOT,
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const [out, err, code] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);
    // The errors themselves are the message: an empty string on success.
    expect((out + err).trim()).toBe('');
    expect(code).toBe(0);
  },
  TSC_TIMEOUT_MS,
);
