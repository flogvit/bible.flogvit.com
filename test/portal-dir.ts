// Where the portal's checkout is, for the tests that hold our copies of its files alike.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dir, '..');

/**
 * portal/ stands beside this checkout (flogvit.com/bibel). A worktree elsewhere
 * has no portal beside it, so it is looked for beside the main checkout.
 */
export function portalDir(): string | null {
  const beside = resolve(ROOT, '../portal');
  if (existsSync(beside)) return beside;
  const git = Bun.spawnSync(['git', 'rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: ROOT });
  const commonDir = git.stdout.toString().trim();
  if (!commonDir) return null;
  const viaMain = resolve(dirname(dirname(commonDir)), 'portal');
  return existsSync(viaMain) ? viaMain : null;
}
