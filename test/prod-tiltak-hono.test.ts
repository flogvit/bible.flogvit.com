/**
 * Guard for #305: `prod-tiltak/sjekk-hono-i-prod.sh` confirms that the running
 * bibel-hono and bibel-mcp containers carry hono at or above the advisory floor
 * (GHSA-fchq-xxfc-3c5m, fixed in 4.13.26), and that both answer their health
 * checks. The lock files are guarded by `hono-sikkerhet.test.ts`; this is the
 * other half — what the issue is closed on is what runs, not what is locked.
 *
 * The script runs here with stubs for ssh (the container's
 * node_modules/hono/package.json, per service) and curl (prod's answer).
 */
import { test, expect, describe, beforeEach, afterEach } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const SCRIPT = join(import.meta.dir, '..', 'prod-tiltak', 'sjekk-hono-i-prod.sh');

function stub(path: string, body: string) {
  writeFileSync(path, `#!/usr/bin/env bash\n${body}\n`);
  chmodSync(path, 0o755);
}

let T: string;
let state: string;

/** What `node_modules/hono/package.json` says in the running container. */
function runs(service: string, version: string) {
  writeFileSync(join(state, service), `{\n  "name": "hono",\n  "version": "${version}",\n  "type": "module"\n}\n`);
}

beforeEach(() => {
  T = mkdtempSync(join(tmpdir(), 'tiltak-hono-'));
  state = join(T, 'state');
  mkdirSync(state);
  const bin = join(T, 'bin');
  mkdirSync(bin);
  // The service name is in the remote command; answer with that service's file.
  stub(join(bin, 'ssh'), `echo "ssh $*" >> "${state}/ssh-log"
case "$*" in
  *"exec -T bibel-hono "*) cat "${state}/bibel-hono" 2>/dev/null || exit 1 ;;
  *"exec -T bibel-mcp "*) cat "${state}/bibel-mcp" 2>/dev/null || exit 1 ;;
  *BIBEL_*_TAG*) [ -e "${state}/no-env" ] && exit 1; printf 'BIBEL_HONO_TAG=20261212-180546-ecfef75\\nBIBEL_MCP_TAG=20261212-180753-ecfef75\\n' ;;
  *) exit 1 ;;
esac`);
  stub(join(bin, 'curl'), `for a in "$@"; do u="$a"; done
if [ -e "${state}/down" ] && grep -qF "$u" "${state}/down"; then
  echo "curl: (22) The requested URL returned error: 503" >&2; exit 22
fi`);
  runs('bibel-hono', '4.13.26');
  runs('bibel-mcp', '4.13.26');
});

afterEach(() => rmSync(T, { recursive: true, force: true }));

function run() {
  const r = Bun.spawnSync(['bash', SCRIPT], {
    stdout: 'pipe',
    stderr: 'pipe',
    env: { ...process.env, PATH: `${join(T, 'bin')}:${process.env.PATH}` },
  });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
}

describe('prod-tiltak/sjekk-hono-i-prod.sh (#305)', () => {
  test('both containers run 4.13.26 and answer: exit 0, and says what runs', () => {
    const r = run();
    expect(r.err).toBe('');
    expect(r.code).toBe(0);
    expect(r.out).toContain('bibel-hono runs hono 4.13.26');
    expect(r.out).toContain('bibel-mcp runs hono 4.13.26');
    expect(r.out).toContain('BIBEL_HONO_TAG=20261212-180546-ecfef75');
    // It only reads: exec into running containers, never pull, up or a write.
    const ssh = readFileSync(join(state, 'ssh-log'), 'utf8');
    expect(ssh).not.toMatch(/\b(pull|up|sed|rm|restart)\b/);
  });

  test('bibel-mcp still runs 4.13.23: stops and names it', () => {
    runs('bibel-mcp', '4.13.23');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('bibel-mcp runs hono 4.13.23');
  });

  test('bibel-hono still runs 4.13.23: stops and names it', () => {
    runs('bibel-hono', '4.13.23');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('bibel-hono runs hono 4.13.23');
  });

  test('the comparison is semver, not text: 4.13.100 passes, 4.9.99 and 4.13.26-rc.1 do not', () => {
    runs('bibel-hono', '4.13.100');
    expect(run().code).toBe(0);
    runs('bibel-hono', '4.9.99');
    expect(run().code).toBe(1);
    // `sort -V` put the prerelease after the floor and let it pass; the lock
    // guard (Bun.semver) holds it below, and so must this.
    runs('bibel-hono', '4.13.26-rc.1');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('bibel-hono runs hono 4.13.26-rc.1');
  });

  test('the floor is the lock guard\'s floor: the two cannot part', () => {
    const lockFloor = readFileSync(join(import.meta.dir, 'hono-sikkerhet.test.ts'), 'utf8').match(/^const HONO_GULV = '([^']+)';$/m)?.[1];
    const scriptFloor = readFileSync(SCRIPT, 'utf8').match(/^GULV=(\S+)$/m)?.[1];
    expect(lockFloor).toBeDefined();
    expect(scriptFloor).toBe(lockFloor);
  });

  test('package.json without a version: stops, never passes on silence', () => {
    writeFileSync(join(state, 'bibel-hono'), '{ "name": "hono" }\n');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('bibel-hono: no version');
  });

  test('the image tags cannot be read: stops before it reports anything as OK', () => {
    writeFileSync(join(state, 'no-env'), '');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('could not read the image tags');
    expect(r.out).not.toContain('OK');
  });

  test('the version cannot be read (container not running): stops, never passes on silence', () => {
    rmSync(join(state, 'bibel-mcp'));
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('bibel-mcp');
  });

  test('a health check that does not answer 200: stops and names the address', () => {
    writeFileSync(join(state, 'down'), 'https://mcp.bible.flogvit.com/healthz\n');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('https://mcp.bible.flogvit.com/healthz');
  });
});
