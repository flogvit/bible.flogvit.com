// `bun run test`: the whole suite, its files shared between five processes (#591).
//
// With a temporary folder of its own. The Mac's shared one held 1.3 million entries
// 2026-12-31, and Bun reads every folder above the file it runs: a bun started in
// there took over 100 s instead of 0.01, and two tests that do so ran out of time (#600).

import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { getPriority, setPriority, tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const run = (args: string[], env = process.env) =>
  Bun.spawnSync([process.execPath, ...args], { cwd: root, env, stdio: ['inherit', 'inherit', 'inherit'] }).exitCode ?? 1;

// Somebody sits at the Mac this runs on. At a low priority the five processes and
// their Chromes take what is left over, and the one who works there notices nothing. What is
// started from here inherits it. A nicer one that started us is left as it is.
if (getPriority() < 15) setPriority(15);

const kvn = run(['scripts/ensure-kvn.ts']);
if (kvn !== 0) process.exit(kvn);

const own = mkdtempSync(join(existsSync('/tmp') ? '/tmp' : tmpdir(), 'bibel-test-'));
const code = run(['test', '--parallel=5', '--timings=test/timings.json', ...process.argv.slice(2)], { ...process.env, TMPDIR: own });
rmSync(own, { recursive: true, force: true });
process.exit(code);
