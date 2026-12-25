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
 * stubs for ssh (the VM's .env), npm and the deploy script, which reports the
 * root it was handed.
 *
 * Prod is a local server, and curl is the machine's own (#377). A stub for curl
 * exited 22 on every 404. The real one, 8.14.1 on macOS, exits 0 when it is
 * given `--retry`, so the script took three dead relations for a right answer,
 * and the fix for #151 was not rolled out.
 */
import { test, expect, describe, beforeAll, beforeEach, afterAll, afterEach, setDefaultTimeout } from 'bun:test';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync, rmSync, readdirSync, copyFileSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { startServer } from './test-server.ts';

// A rollout clones and runs git a dozen times, so Bun's 5 s default would turn
// a busy machine into a red test. 30 s did too: a commit took up to 3 s (#378).
setDefaultTimeout(120_000);

const SCRIPT = join(import.meta.dir, '..', 'prod-tiltak', 'rull-ut-bibel-no.sh');
const CURL = Bun.which('curl');

const VERSES = '/api/verse-refs';
const ARKELAUS = '/api/persons/arkelaus';
const JOSEF = '/api/persons/josef';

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

/** The git repositories: built once, copied for each case. */
let template: string;
let fix: string;

let T: string;
let meta: string;
let bibel: string;
let state: string;
let grunnlag: string;
let prod: ReturnType<typeof startServer>;
/** The paths prod was asked for, in order. */
let asked: string[];
/** Statuses a path answers with, one per call; the last one stays. */
let answers: Record<string, number[]>;
let arkelaus: string;

const has = (name: string) => existsSync(join(state, name));
const set = (name: string, content = '') => writeFileSync(join(state, name), content);
const slept = () => (has('slept') ? readFileSync(join(state, 'slept'), 'utf8').trim().split('\n').map(Number) : []);

/** bibel.flogvit.no: right once the deploy has run, or always with state/prod-ok. */
function answer(req: Request): Response {
  const path = new URL(req.url).pathname;
  asked.push(path);
  const right = has('prod-ok') || (has('deployed') && !has('prod-stays-wrong'));
  const planned = answers[path];
  const status = planned ? (planned.length > 1 ? planned.shift()! : planned[0]) : path === VERSES && !right ? 404 : 200;
  if (status !== 200) return Response.json({ error: 'no' }, { status, headers: { Location: '/' } });
  if (path === VERSES) return Response.json({ 'matt 6,9-13': { text: 'Fader vår', url: '/matt/6#9' } });
  if (path === ARKELAUS) return new Response(arkelaus);
  return Response.json({ id: path });
}

beforeAll(() => {
  template = mkdtempSync(join(tmpdir(), 'tiltak-bibel-no-git-'));

  // GitHub: main and bibel-no.
  const remote = join(template, 'remote');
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
  fix = git(remote, 'rev-parse', 'HEAD');
  git(remote, 'checkout', '-q', 'main');

  // The work queue's checkout: on main, clean, with the gitignored bible.db.
  const checkout = join(template, 'flogvit.com', 'bibel');
  git(template, 'clone', '-q', remote, checkout);
  mkdirSync(join(checkout, 'prod-tiltak'));
  copyFileSync(SCRIPT, join(checkout, 'prod-tiltak', 'rull-ut-bibel-no.sh'));
  writeFileSync(join(checkout, '.git', 'info', 'exclude'), 'data/\nprod-tiltak/\n');
  mkdirSync(join(checkout, 'data'));
  writeFileSync(join(checkout, 'data', 'bible.db'), 'sqlite');

  // free-bible with a committed kvn package.
  const fb = join(template, 'flogvit.com', 'free-bible');
  mkdirSync(join(fb, 'kvn', 'src'), { recursive: true });
  writeFileSync(join(fb, 'kvn', 'package.json'), '{"name":"@free-bible/kvn"}\n');
  writeFileSync(join(fb, 'kvn', 'src', 'ukvn.ts'), 'export {};\n');
  git(fb, 'init', '-q', '-b', 'main');
  git(fb, 'add', '.');
  git(fb, 'commit', '-qm', 'kvn');
});

afterAll(() => rmSync(template, { recursive: true, force: true }));

beforeEach(() => {
  T = mkdtempSync(join(tmpdir(), 'tiltak-bibel-no-'));
  meta = join(T, 'flogvit.com');
  bibel = join(meta, 'bibel');
  state = join(T, 'state');
  mkdirSync(state);
  mkdirSync(join(T, 'tmp'));
  cpSync(join(template, 'flogvit.com'), meta, { recursive: true });
  grunnlag = fix;

  mkdirSync(join(meta, 'portal'));

  // The deploy script reports the root it got, the way deploy-bibel.sh computes it.
  mkdirSync(join(meta, 'server'));
  stub(join(meta, 'server', 'deploy-bibel.sh'), `set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# not_behind_origin in server/lib-ship.sh does this before it builds (#378).
git -C "$ROOT/bibel" fetch -q origin bibel-no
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

  asked = [];
  answers = {};
  arkelaus = '{"family":{"father":"herodes-den-store","mother":null,"siblings":["filip"]},"relatedPersons":["josef"]}';
  prod = startServer({ fetch: answer });

  const bin = join(T, 'bin');
  mkdirSync(bin);
  // The machine's own curl, sent to the local server.
  // state/no-net: how many calls find nobody at the address first.
  // state/cut-off: curl says that the answer stopped halfway (18).
  stub(join(bin, 'curl'), `args=(--noproxy '*')
for a in "$@"; do
  case "$a" in https://bibel.flogvit.no/*) a="${prod.url.origin}\${a#https://bibel.flogvit.no}" ;; esac
  args+=("$a")
done
left="$(cat "${state}/no-net" 2>/dev/null || echo 0)"
if [ "$left" -gt 0 ]; then
  echo $((left - 1)) > "${state}/no-net"
  exec "${CURL}" --connect-to ::127.0.0.1:1 "\${args[@]}"
fi
"${CURL}" "\${args[@]}" || exit
[ ! -e "${state}/cut-off" ] || exit 18`);
  stub(join(bin, 'sleep'), `echo "$1" >> "${state}/slept"`);
  stub(join(bin, 'ssh'), `echo "ssh $*" >> "${state}/ssh"; echo 20261023-104500-6bba96f`);
  stub(join(bin, 'npm'), `echo "$*" > npm-ran`);
});

afterEach(() => {
  prod.stop(true);
  rmSync(T, { recursive: true, force: true });
});

async function run(checkout = 'bibel') {
  // Not spawnSync: prod answers from this process.
  const p = Bun.spawn(['bash', join(meta, checkout, 'prod-tiltak', 'rull-ut-bibel-no.sh')], {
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
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  return { code, out, err };
}

function deployReport(): Record<string, string> {
  const lines = readFileSync(join(state, 'deploy'), 'utf8').trim().split('\n');
  return Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
}

describe('prod-tiltak/rull-ut-bibel-no.sh (#304)', () => {
  test('prod already answers right: every relation is asked for once, nothing is rolled out, exit 0', async () => {
    set('prod-ok');
    const r = await run();
    expect(r.code).toBe(0);
    expect(r.out).toContain('ingenting å gjøre');
    expect(asked).toEqual([VERSES, ARKELAUS, '/api/persons/herodes-den-store', '/api/persons/filip', JOSEF]);
    expect(has('deploy')).toBe(false);
  });

  // A clone has no local bibel-no, only origin/bibel-no, so the deploy's fetch
  // finds the branch on GitHub alone (#378).
  test('run from flogvit.com/bibel-dux, which has no bible.db: takes it from flogvit.com/bibel', async () => {
    git(meta, 'clone', '-q', join(template, 'remote'), 'bibel-dux');
    mkdirSync(join(meta, 'bibel-dux', 'prod-tiltak'));
    copyFileSync(SCRIPT, join(meta, 'bibel-dux', 'prod-tiltak', 'rull-ut-bibel-no.sh'));
    const r = await run('bibel-dux');
    expect(r.err).toBe('');
    expect(r.code).toBe(0);
    expect(deployReport().db).toBe('sqlite');
    expect(deployReport().head).toBe(grunnlag);
  });

  test('rolls out origin/bibel-no from its own root, and leaves the checkout on main', async () => {
    const r = await run();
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

  test('bible.db missing: stops before anything is built', async () => {
    rmSync(join(bibel, 'data', 'bible.db'));
    const r = await run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('bible.db');
    expect(has('deploy')).toBe(false);
  });

  test('origin/bibel-no does not carry the fix: stops', async () => {
    // A commit that is not on origin/bibel-no.
    git(bibel, 'commit', '-q', '--allow-empty', '-m', 'elsewhere');
    grunnlag = git(bibel, 'rev-parse', 'HEAD');
    git(bibel, 'reset', '-q', '--hard', 'HEAD~1');
    const r = await run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('origin/bibel-no');
    expect(has('deploy')).toBe(false);
  });

  test('free-bible has uncommitted work in kvn/: stops, so it does not go to prod', async () => {
    writeFileSync(join(meta, 'free-bible', 'kvn', 'src', 'ukvn.ts'), 'export const wip = 1;\n');
    const r = await run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('free-bible');
    expect(has('deploy')).toBe(false);
  });

  test('the running image cannot be read from the VM: stops, since there would be no undo', async () => {
    stub(join(T, 'bin', 'ssh'), 'echo "ssh: connect to host flogvit-vm: Connection refused" >&2; exit 255');
    const r = await run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('BIBEL_TAG');
    expect(has('deploy')).toBe(false);
  });

  test('BIBEL_TAG is empty on the VM: stops', async () => {
    stub(join(T, 'bin', 'ssh'), 'exit 0');
    const r = await run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('BIBEL_TAG is empty');
    expect(has('deploy')).toBe(false);
  });

  test('deployed, but prod still does not answer right: exit 1', async () => {
    set('prod-stays-wrong');
    const r = await run();
    expect(has('deploy')).toBe(true);
    expect(r.code).toBe(1);
    expect(r.err).toContain('STOPP');
    expect(r.err).toContain('BIBEL_TAG=20261023-104500-6bba96f');
  });
});

describe('what counts as a right answer from prod (#377)', () => {
  beforeEach(() => set('prod-ok'));

  /** Wrong before the rollout and after it: rolled out, and exit 1 with the way back. */
  async function expectWrong() {
    const r = await run();
    expect(has('deploy')).toBe(true);
    expect(r.code).toBe(1);
    expect(r.err).toContain('does not answer right');
    expect(r.err).toContain('BIBEL_TAG=20261023-104500-6bba96f');
  }

  test('one relation of arkelaus answers 404 (#151): not right, and not asked for again', async () => {
    answers[JOSEF] = [404];
    await expectWrong();
    expect(slept()).toEqual([]);
  });

  test.each([301, 500])('one relation answers %d: not right', async (status) => {
    answers[JOSEF] = [status];
    await expectWrong();
  });

  test('arkelaus himself answers 404: not right', async () => {
    answers[ARKELAUS] = [404];
    await expectWrong();
  });

  test.each(['<html>', '{"family":{},"relatedPersons":[]}'])('arkelaus answers 200 with %s: not right', async (body) => {
    arkelaus = body;
    await expectWrong();
  });

  test.each([408, 429, 503])('%d that passes is tried again, and its body stays out of the answer', async (status) => {
    answers[ARKELAUS] = [status, status, 200];
    expect((await run()).code).toBe(0);
    expect(slept()).toEqual([1, 2]);
    expect(has('deploy')).toBe(false);
  });

  test('a short network failure is tried again: right, and nothing is rolled out', async () => {
    set('no-net', '4');
    expect((await run()).code).toBe(0);
    expect(slept()).toEqual([1, 2, 3, 4]);
    expect(has('deploy')).toBe(false);
  });

  test('a short network failure is tried again: wrong is still wrong', async () => {
    set('no-net', '4');
    answers[JOSEF] = [404];
    await expectWrong();
  });

  /** Neither right nor wrong: exit 1, and nothing is rolled out. */
  async function expectNoAnswer() {
    const r = await run();
    expect(r.code).toBe(1);
    expect(r.err).toContain('gave no answer');
    expect(has('deploy')).toBe(false);
  }

  test('no network: stops', async () => {
    set('no-net', '1000');
    await expectNoAnswer();
  });

  test.each([VERSES, ARKELAUS])('the network goes right after %s: stops', async (last) => {
    prod.reload({
      fetch: (req) => {
        if (new URL(req.url).pathname === last) set('no-net', '1000');
        return answer(req);
      },
    });
    await expectNoAnswer();
    expect(asked.at(-1)).toBe(last);
  });

  test('a 200 that is cut off halfway is no answer: stops', async () => {
    set('cut-off');
    await expectNoAnswer();
  });

  test('deployed, but no answer after it: exit 1, says it is not checked, with the way back', async () => {
    rmSync(join(state, 'prod-ok'));
    const deploy = join(meta, 'server', 'deploy-bibel.sh');
    writeFileSync(deploy, `${readFileSync(deploy, 'utf8')}echo 1000 > "${state}/no-net"\n`);
    const r = await run();
    expect(has('deploy')).toBe(true);
    expect(r.code).toBe(1);
    expect(r.err).toContain('gave no answer');
    expect(r.err).not.toContain('does not answer right');
    expect(r.err).toContain('BIBEL_TAG=20261023-104500-6bba96f');
  });
});
