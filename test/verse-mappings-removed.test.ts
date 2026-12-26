/**
 * Guard for #374: the table `verse_mappings` and the two routes that read it
 * are gone, and the verse numberings under `/api/mappings/kvn` are not.
 *
 * The table was filled from `free-bible/generate/mappings`, which does not
 * exist, so `/api/mappings` answered an empty list and `/api/mappings/{id}` a
 * 404 for every id.
 *
 * The code lets go of the table, and `prod-tiltak/drop-verse-mappings.sh` drops
 * it once prod runs that code. A drop in `ensureSchema()` would come first in a
 * deploy, while the MCP server that is still running selects from the table in
 * `/healthz` and would answer 503. The script runs here for real, against a
 * database of its own, with stubs for ssh, docker and curl.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { SQL } from 'bun';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const ROOT = Bun.fileURLToPath(new URL('..', import.meta.url));

describe('the routes', () => {
  const app = createApp();

  test.each(['/api/mappings', '/api/mappings/osnb', '/api/mappings/kjv'])('%s is an unknown address', async (path) => {
    const res = await app.request(path);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Not found' });
  });

  test('/api/mappings/kvn still lists the numberings, and each id answers', async () => {
    const { mappings } = (await (await app.request('/api/mappings/kvn')).json()) as { mappings: { id: string }[] };
    expect(mappings.length).toBeGreaterThan(0);
    for (const { id } of mappings) {
      const res = await app.request(`/api/mappings/kvn/${id}`);
      expect(`${id} ${res.status}`).toBe(`${id} 200`);
      expect(await res.json()).toHaveProperty('verseMap');
    }
  });
});

describe('the code', () => {
  // `\b` leaves the MCP tool `list_verse_mappings` alone: it reads the kvn package.
  test('nothing that runs names the table, the migrations included', () => {
    const files = ['src', 'scripts', 'mcp/src'].flatMap((dir) =>
      [...new Bun.Glob('**/*.{ts,tsx}').scanSync(join(ROOT, dir))].map((file) => `${dir}/${file}`),
    );
    expect(files).toContain('src/lib/schema.ts');
    expect(files.filter((file) => /\bverse_mappings\b/.test(readFileSync(join(ROOT, file), 'utf8')))).toEqual([]);
  });
});

describe('prod-tiltak/drop-verse-mappings.sh', () => {
  const DB = 'flogvit_bibel_test_374';
  let dir = '';
  let sql: SQL;

  const connect = (database?: string) =>
    new SQL({
      adapter: 'mysql',
      hostname: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database,
      max: 1,
    });

  async function admin(...statements: string[]) {
    const conn = connect();
    for (const s of statements) await conn.unsafe(s).simple();
    await conn.end();
  }

  /** A container is a directory with the code it runs, as `docker exec` sees it. */
  function container(name: string, code: 'new' | 'old') {
    const root = join(dir, name);
    rmSync(root, { recursive: true, force: true });
    mkdirSync(join(root, 'src', 'lib'), { recursive: true });
    symlinkSync(join(ROOT, 'src/lib/db.ts'), join(root, 'src/lib/db.ts'));
    writeFileSync(
      join(root, 'src/lib/content-sources.ts'),
      code === 'old' ? "export const CONTENT_TABLES = [\n  'verse_mappings',\n];\n" : readFileSync(join(ROOT, 'src/lib/content-sources.ts')),
    );
  }

  function stub(name: string, body: string) {
    const path = join(dir, 'bin', name);
    writeFileSync(path, `#!/usr/bin/env bash\n${body}\n`);
    chmodSync(path, 0o755);
  }

  async function run(env: Record<string, string> = {}) {
    const p = Bun.spawn(['bash', join(ROOT, 'prod-tiltak/drop-verse-mappings.sh')], {
      env: { ...process.env, ...env, DB_NAME: DB, FAKE: dir, PATH: `${join(dir, 'bin')}:${process.env.PATH}` },
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
    return { code, text: out + err };
  }

  async function tables(): Promise<string[]> {
    const rows = (await sql`
      SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ${DB} ORDER BY table_name
    `) as { name: string }[];
    return rows.map((r) => r.name);
  }

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'drop-verse-mappings-'));
    mkdirSync(join(dir, 'bin'));
    // ssh runs its last argument here, as the VM's shell would.
    stub('ssh', 'exec bash -c "${@: -1}"');
    // As docker: a container that is not there is exit 1, like a grep without a match.
    stub(
      'docker',
      `shift; [[ "$1" == -i ]] && shift
cd "$FAKE/$1" 2>/dev/null || { echo "Error response from daemon: No such container: $1" >&2; exit 1; }
shift; exec "$@"`,
    );
    stub('curl', 'exit "${CURL_EXIT:-0}"');
    await admin(`DROP DATABASE IF EXISTS ${DB}`, `CREATE DATABASE ${DB}`);
    sql = connect(DB);
  });

  beforeEach(async () => {
    container('server-bibel-hono-1', 'new');
    container('server-bibel-mcp-1', 'new');
    await sql.unsafe('DROP TABLE IF EXISTS verse_mappings').simple();
    await sql.unsafe('CREATE TABLE verse_mappings (id VARCHAR(50) PRIMARY KEY)').simple();
    await sql.unsafe('CREATE TABLE IF NOT EXISTS verses (id INT PRIMARY KEY)').simple();
  });

  afterAll(async () => {
    await sql?.end();
    await admin(`DROP DATABASE IF EXISTS ${DB}`);
    rmSync(dir, { recursive: true, force: true });
  });

  test('drops the empty table and nothing else, and has nothing to do the next time', async () => {
    const first = await run();
    expect(first.text).toContain('OK: dropped');
    expect(first.code).toBe(0);
    expect(await tables()).toEqual(['verses']);

    const second = await run();
    expect(second.text).toContain('nothing to do');
    expect(second.code).toBe(0);
  });

  test.each(['server-bibel-hono-1', 'server-bibel-mcp-1'])('stops while %s still reads the table', async (name) => {
    container(name, 'old');
    const { code, text } = await run();
    expect(text).toContain(`STOPP: ${name} still reads`);
    expect(code).toBe(1);
    expect(await tables()).toContain('verse_mappings');
  });

  test.each(['server-bibel-hono-1', 'server-bibel-mcp-1'])('stops when %s cannot be asked', async (name) => {
    rmSync(join(dir, name), { recursive: true });
    const { code, text } = await run();
    expect(text).toContain(`STOPP: could not ask ${name}`);
    expect(code).toBe(1);
    expect(await tables()).toContain('verse_mappings');
  });

  test('stops when the table has rows', async () => {
    await sql.unsafe("INSERT INTO verse_mappings VALUES ('kjv')");
    const { code, text } = await run();
    expect(text).toContain('has 1 rows');
    expect(code).toBe(1);
    expect(await tables()).toContain('verse_mappings');
  });

  test('is red when the MCP server does not answer after the drop', async () => {
    const { code, text } = await run({ CURL_EXIT: '22' });
    expect(text).toContain('/healthz does not answer 200');
    expect(code).toBe(1);
  });
});
