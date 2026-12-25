/**
 * Guard for #304: `prod-tiltak/rull-ut-bibel-no.sh` rolls the frozen .no app
 * (branch `bibel-no`) out to bibel.flogvit.no without switching the work
 * queue's checkout off `main`.
 *
 * The fix for #97 (1c9006f, `/api/verse-refs`) sat pushed on `bibel-no` but was
 * never rolled out: `server/deploy-bibel.sh` builds from `$ROOT/bibel` and
 * refuses unless that checkout stands on `bibel-no`, so it needed someone to
 * switch the shared checkout by hand. The tiltak builds its own root instead.
 *
 * The script runs here in a fake flogvit.com tree: real git repositories, and
 * stubs for curl (prod's answers), ssh (the VM's .env), npm and the deploy
 * script, which reports the root it was handed.
 */
import { test, expect, describe, beforeEach, afterEach, setDefaultTimeout } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

// Each case builds three git repositories and clones one: 1.5–3 s on a quiet
// machine, so Bun's 5 s default would turn a busy one into a red test.
setDefaultTimeout(30_000);

const SCRIPT = join(import.meta.dir, '..', 'prod-tiltak', 'rull-ut-bibel-no.sh');

function sh(cmd: string[], cwd: string) {
  const r = Bun.spawnSync(cmd, { cwd, stdout: 'pipe', stderr: 'pipe' });
  if (r.exitCode !== 0) throw new Error(`${cmd.join(' ')}: ${r.stderr.toString()}`);
  return r.stdout.toString().trim();
}

function git(cwd: string, ...args: string[]) {
  return sh(['git', '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], cwd);
}

function stub(path: string, body: string) {
  writeFileSync(path, `#!/usr/bin/env bash\n${body}\n`);
  chmodSync(path, 0o755);
}

let T: string;
let meta: string;
let bibel: string;
let state: string;
let grunnlag: string;

beforeEach(() => {
  T = mkdtempSync(join(tmpdir(), 'tiltak-bibel-no-'));
  meta = join(T, 'flogvit.com');
  bibel = join(meta, 'bibel');
  state = join(T, 'state');
  mkdirSync(state);
  mkdirSync(join(T, 'tmp'));

  // GitHub: main and bibel-no.
  const remote = join(T, 'remote');
  mkdirSync(remote);
  git(remote, 'init', '-q', '-b', 'main');
  writeFileSync(join(remote, 'README'), 'main\n');
  git(remote, 'add', '.');
  git(remote, 'commit', '-qm', 'main');
  git(remote, 'checkout', '-q', '-b', 'bibel-no');
  writeFileSync(join(remote, 'no-app'), 'old\n');
  git(remote, 'add', '.');
  git(remote, 'commit', '-qm', 'no app');
  writeFileSync(join(remote, 'no-app'), 'verse-refs\n');
  git(remote, 'commit', '-qam', 'verse-refs');
  grunnlag = git(remote, 'rev-parse', 'HEAD');
  git(remote, 'checkout', '-q', 'main');

  // The work queue's checkout: on main, clean, with the gitignored bible.db.
  mkdirSync(meta);
  git(meta, 'clone', '-q', remote, 'bibel');
  mkdirSync(join(bibel, 'prod-tiltak'));
  copyFileSync(SCRIPT, join(bibel, 'prod-tiltak', 'rull-ut-bibel-no.sh'));
  writeFileSync(join(bibel, '.git', 'info', 'exclude'), 'data/\nprod-tiltak/\n');
  mkdirSync(join(bibel, 'data'));
  writeFileSync(join(bibel, 'data', 'bible.db'), 'sqlite');

  // free-bible with a committed kvn package.
  const fb = join(meta, 'free-bible');
  mkdirSync(join(fb, 'kvn', 'src'), { recursive: true });
  writeFileSync(join(fb, 'kvn', 'package.json'), '{"name":"@free-bible/kvn"}\n');
  writeFileSync(join(fb, 'kvn', 'src', 'ukvn.ts'), 'export {};\n');
  git(fb, 'init', '-q', '-b', 'main');
  git(fb, 'add', '.');
  git(fb, 'commit', '-qm', 'kvn');

  mkdirSync(join(meta, 'portal'));

  // The deploy script reports the root it got, the way deploy-bibel.sh computes it.
  mkdirSync(join(meta, 'server'));
  stub(join(meta, 'server', 'deploy-bibel.sh'), `set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
{
  echo "root=$ROOT"
  echo "branch=$(git -C "$ROOT/bibel" branch --show-current)"
  echo "head=$(git -C "$ROOT/bibel" rev-parse HEAD)"
  echo "db=$(cat "$ROOT/bibel/data/bible.db")"
  echo "kvn=$(test -f "$ROOT/free-bible/kvn/package.json" && echo ja)"
  echo "portal=$(test -d "$ROOT/portal" && echo ja)"
  echo "npm=$(cat "$ROOT/bibel/npm-ran" 2>/dev/null)"
  echo "av=$UTRULLING_AV"
} > "${state}/deploy"
touch "${state}/deployed"`);

  const bin = join(T, 'bin');
  mkdirSync(bin);
  // Prod answers right once the deploy has run, or always with state/prod-ok.
  // state/dead-relation: a relation of arkelaus answers 404 whatever is deployed (#151).
  stub(join(bin, 'curl'), `right() { [ -e "${state}/prod-ok" ] || { [ -e "${state}/deployed" ] && [ ! -e "${state}/prod-stays-wrong" ]; }; }
gone() { echo 'curl: (22) The requested URL returned error: 404' >&2; exit 22; }
case "\${!#}" in
  */api/verse-refs) right || gone; echo '{"matt 6,9-13":{"text":"Fader vår","url":"/matt/6#9"}}' ;;
  */api/persons/arkelaus) [ ! -e "${state}/no-person" ] || gone
    echo '{"family":{"father":"herodes-den-store","mother":null,"siblings":["filip"]},"relatedPersons":["josef"]}' ;;
  */api/persons/josef) [ ! -e "${state}/dead-relation" ] || gone ;;
  */api/persons/*) ;;
  *) echo "unexpected: $*" >&2; exit 3 ;;
esac`);
  stub(join(bin, 'ssh'), `echo "ssh $*" >> "${state}/ssh"; echo 20261023-104500-6bba96f`);
  stub(join(bin, 'npm'), `echo "$*" > npm-ran`);
});

afterEach(() => rmSync(T, { recursive: true, force: true }));

function run(checkout = 'bibel') {
  const r = Bun.spawnSync(['bash', join(meta, checkout, 'prod-tiltak', 'rull-ut-bibel-no.sh')], {
    cwd: join(meta, checkout),
    stdout: 'pipe',
    stderr: 'pipe',
    env: {
      ...process.env,
      PATH: `${join(T, 'bin')}:${process.env.PATH}`,
      TMPDIR: join(T, 'tmp'),
      BIBEL_NO_GRUNNLAG: grunnlag,
      UTRULLING_AV: '',
    },
  });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
}

function deployReport(): Record<string, string> {
  const lines = readFileSync(join(state, 'deploy'), 'utf8').trim().split('\n');
  return Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
}

describe('prod-tiltak/rull-ut-bibel-no.sh (#304)', () => {
  test('prod already answers right: nothing is rolled out, exit 0', () => {
    writeFileSync(join(state, 'prod-ok'), '');
    const r = run();
    expect(r.code).toBe(0);
    expect(r.out).toContain('ingenting å gjøre');
    expect(existsSync(join(state, 'deploy'))).toBe(false);
  });

  test('/api/verse-refs answers, but a relation of arkelaus is dead (#151): rolled out, and exit 1 while it stays dead', () => {
    writeFileSync(join(state, 'prod-ok'), '');
    writeFileSync(join(state, 'dead-relation'), '');
    const r = run();
    expect(existsSync(join(state, 'deploy'))).toBe(true);
    expect(r.code).toBe(1);
    expect(r.err).toContain('does not answer right');
    expect(r.err).toContain('BIBEL_TAG=20261023-104500-6bba96f');
  });

  test('arkelaus himself does not answer: that is not a right answer', () => {
    writeFileSync(join(state, 'prod-ok'), '');
    writeFileSync(join(state, 'no-person'), '');
    expect(run().code).toBe(1);
    expect(existsSync(join(state, 'deploy'))).toBe(true);
  });

  test('run from flogvit.com/bibel-dux, which has no bible.db: takes it from flogvit.com/bibel', () => {
    git(meta, 'clone', '-q', join(T, 'remote'), 'bibel-dux');
    mkdirSync(join(meta, 'bibel-dux', 'prod-tiltak'));
    copyFileSync(SCRIPT, join(meta, 'bibel-dux', 'prod-tiltak', 'rull-ut-bibel-no.sh'));
    const r = run('bibel-dux');
    expect(r.err).toBe('');
    expect(r.code).toBe(0);
    expect(deployReport().db).toBe('sqlite');
    expect(deployReport().head).toBe(grunnlag);
  });

  test('rolls out origin/bibel-no from its own root, and leaves the checkout on main', () => {
    const r = run();
    expect(r.err).toBe('');
    expect(r.code).toBe(0);

    const rep = deployReport();
    expect(rep.branch).toBe('bibel-no');
    expect(rep.head).toBe(grunnlag);
    expect(rep.db).toBe('sqlite');
    expect(rep.kvn).toBe('ja');
    expect(rep.portal).toBe('ja');
    expect(rep.npm).toContain('ci');
    expect(rep.av).toContain('#151');
    expect(rep.root).toStartWith(join(T, 'tmp'));

    // The work queue's checkout is untouched, and the temporary root is gone.
    expect(git(bibel, 'branch', '--show-current')).toBe('main');
    expect(git(bibel, 'status', '--porcelain')).toBe('');
    expect(readdirSync(join(T, 'tmp'))).toEqual([]);

    // The output carries the image that ran before, and the command that puts it back.
    expect(r.out).toContain('BIBEL_TAG=20261023-104500-6bba96f');
    expect(r.out).toContain('docker compose up -d bibel');
  });

  test('bible.db missing: stops before anything is built', () => {
    rmSync(join(bibel, 'data', 'bible.db'));
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('bible.db');
    expect(existsSync(join(state, 'deploy'))).toBe(false);
  });

  test('origin/bibel-no does not carry the fix: stops', () => {
    // A commit that is not on origin/bibel-no.
    git(bibel, 'commit', '-q', '--allow-empty', '-m', 'elsewhere');
    grunnlag = git(bibel, 'rev-parse', 'HEAD');
    git(bibel, 'reset', '-q', '--hard', 'HEAD~1');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('origin/bibel-no');
    expect(existsSync(join(state, 'deploy'))).toBe(false);
  });

  test('free-bible has uncommitted work in kvn/: stops, so it does not go to prod', () => {
    writeFileSync(join(meta, 'free-bible', 'kvn', 'src', 'ukvn.ts'), 'export const wip = 1;\n');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('free-bible');
    expect(existsSync(join(state, 'deploy'))).toBe(false);
  });

  test('the running image cannot be read from the VM: stops, since there would be no undo', () => {
    stub(join(T, 'bin', 'ssh'), 'echo "ssh: connect to host flogvit-vm: Connection refused" >&2; exit 255');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('BIBEL_TAG');
    expect(existsSync(join(state, 'deploy'))).toBe(false);
  });

  test('BIBEL_TAG is empty on the VM: stops', () => {
    stub(join(T, 'bin', 'ssh'), 'exit 0');
    const r = run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('BIBEL_TAG is empty');
    expect(existsSync(join(state, 'deploy'))).toBe(false);
  });

  test('deployed, but prod still does not answer: exit 1', () => {
    writeFileSync(join(state, 'prod-stays-wrong'), '');
    const r = run();
    expect(existsSync(join(state, 'deploy'))).toBe(true);
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('BIBEL_TAG=20261023-104500-6bba96f');
  });
});
