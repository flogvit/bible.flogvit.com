import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getBibleEditionById, getBibleEditions } from '../../src/lib/bible.ts';
import { DB_TEST_TIMEOUT_MS } from '../../test/db-timeout.ts';
import { bookInOldEnglish } from '../../test/old-english-book.ts';
import { editionsByKind } from '../../src/lib/editions.ts';
import { closeSql } from '../../src/lib/db.ts';
import { LOCALES } from '../../src/lib/i18n.ts';
import { createHandler, SERVER_NAME } from '../src/server.ts';
import { MAX_VERSES } from '../src/answer.ts';
import { CALLS, mcpPost } from './calls.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

// Runs against the local database (`../.env`, DB_PORT=3326), like bibel's own
// DB tests: the point is that the real getters answer, not that a stub does.

const handler = createHandler({ maxConcurrent: 4, maxConcurrentCli: 4, queueWaitMs: 1000, dbBudgetMs: 5000 });
let id = 0;

function post(body: unknown, h = handler): Promise<Response> {
  return mcpPost(h, body);
}

async function rpc(method: string, params?: unknown) {
  const res = await post({ jsonrpc: '2.0', id: ++id, method, params });
  expect(res.status).toBe(200);
  return (await res.json()) as { result?: any; error?: any };
}

async function call(name: string, args: Record<string, unknown>) {
  const { result, error } = await rpc('tools/call', { name, arguments: args });
  expect(error).toBeUndefined();
  return { text: result.content[0].text as string, isError: Boolean(result.isError) };
}

afterAll(() => closeSql());

test('initialize names the server and tells the model how to cite', async () => {
  const { result } = await rpc('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'test', version: '1' },
  });
  expect(result.serverInfo.name).toBe(SERVER_NAME);
  expect(result.instructions).toContain('CC BY');
});

test('every tool is declared read-only', async () => {
  const { result } = await rpc('tools/list');
  expect(result.tools.length).toBeGreaterThanOrEqual(13);
  for (const t of result.tools) expect(t.annotations?.readOnlyHint).toBe(true);
});

// The invariants below run over ALL of `CALLS`, so a new tool is held to them
// the moment it is added there.

/** The licences require these links to follow the text: the sources, and the CC licence itself (#206). */
// The sources a licence names, read from the same credits list_editions reads
// (free-bible's license.json → `credits`), not written out here: a hand list
// turned red for every new CC BY-SA edition whose credit is the licence's own
// demand (#225).
const LICENCE_SOURCES: string[] = [];
beforeAll(async () => {
  for (const e of await getBibleEditions()) {
    const credits = (await getBibleEditionById(e.id))?.license?.credits ?? [];
    for (const c of credits) LICENCE_SOURCES.push(c.url, ...(c.license_url ? [c.license_url] : []));
  }
});

describe.each(CALLS)('%s %j', (name, args) => {
  test('answers without error', async () => {
    const r = await call(name, args);
    expect(r.isError).toBe(false);
    expect(r.text.length).toBeGreaterThan(20);
  });

  test('every link points to a localised page on bible.flogvit.com, or a source the licence names', async () => {
    const { text } = await call(name, args);
    for (const url of text.match(/https?:\/\/[^\s,)]+/g) ?? []) {
      if (LICENCE_SOURCES.some((s) => url.startsWith(s))) continue;
      expect(url).toMatch(new RegExp(`^https://bible\\.flogvit\\.com/(${LOCALES.join('|')})/`));
    }
  });

  test("the site's link markup never reaches the model", async () => {
    const { text } = await call(name, args);
    expect(text).not.toMatch(/\[(ref|vers|person|tema|profeti|parallell|historie|manuskript|andakt):/);
  });
});

// #206, the owner's decision: where a text comes from is given where the MCP
// DESCRIBES an edition, not in each answer — as on the site, where it stands on
// the edition's page and not under every chapter.
test('an answer carries no source line', async () => {
  const { text } = await call('get_passage', { reference: 'John 3:16', editions: ['osen', 'osnn', 'sblgnt'] });
  expect(text).not.toContain('Source:');
  expect(text).not.toContain('CC BY');
});

test('list_editions gives each edition its credit, never the internal note', async () => {
  const { text } = await call('list_editions', {});
  const osen = text.slice(text.indexOf('**osen**'), text.indexOf('\n- ', text.indexOf('**osen**')));
  expect(osen).toContain('Translated from SBLGNT (https://sblgnt.com, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/)');
  expect(osen).toContain('Leningrad Codex (https://www.tanach.us)');
  expect(text).not.toContain('No credit is required');
  expect(text).not.toContain('obligation carries over');
});

// #244: an edition whose free-bible meta has no English name was listed as
// «**ha_lit** — null (…)». Every line names its edition, by the label the
// site uses when the data has no English name.
test('list_editions names every edition, never «null»', async () => {
  const { text } = await call('list_editions', {});
  const lines = text.split('\n').filter((l) => l.startsWith('- **'));
  expect(lines.length).toBeGreaterThan(10);
  expect(lines.filter((l) => /— (null|undefined)\b/.test(l))).toEqual([]);
  const haLit = lines.find((l) => l.startsWith('- **ha_lit**'));
  expect(haLit).toContain('— Litafi Mai-tsarki, Hausa New Testament');
});

// #246: the server's instructions and list_editions' description said every
// harvested edition is public domain. Measured against the base: once any of
// them carries another licence, the sentence may not call them all public
// domain, and it must send the client to list_editions for each licence.
test("the editions sentence matches the base's licences", async () => {
  const harvested = [];
  for (const e of await getBibleEditions()) {
    const full = await getBibleEditionById(e.id);
    if (full?.license && e.philosophy !== 'source_text') harvested.push(full.license.spdx ?? full.license.license ?? '');
  }
  const notPublicDomain = harvested.filter((l) => !/public.?domain|^PD$|CC0/i.test(l));
  expect(notPublicDomain.length).toBeGreaterThan(0);
  expect(editionsByKind()).not.toMatch(/are public-domain translations/);
  expect(editionsByKind()).toMatch(/list_editions/);
});

// #202: hebrew, wlc and tr went out as source texts and asvs as a reading
// edition; the sentence every client reads must name them as what they are.
test('the editions sentence names every source text as one, and asvs among the translations', () => {
  const [, sources, rest] = editionsByKind().match(/; ([^;]*) are the source texts(.*)$/s) ?? [];
  for (const id of ['sblgnt', 'tanach', 'hebrew', 'wlc', 'tr']) expect(sources).toContain(`${id} (`);
  expect(rest).toContain('asvs (');
});

test('the language picks the edition when none is named', async () => {
  expect((await call('get_passage', { reference: 'John 3:16', language: 'nb' })).text).toContain('**osnb**');
  // Our own edition of a language comes before the older ones.
  expect((await call('get_passage', { reference: 'John 3:16', language: 'de' })).text).toContain('**osde**');
  expect((await call('get_passage', { reference: 'John 3:16', language: 'es' })).text).toContain('**oses**');
  expect((await call('get_passage', { reference: 'John 3:16', language: 'sv' })).text).toContain('**ossv**');
  expect((await call('get_passage', { reference: 'John 3:16', language: 'fi' })).text).toContain('**osfi**');
  expect((await call('get_passage', { reference: 'John 3:16', language: 'fr' })).text).toContain('**osfr**');
});

test(`a passage stops at ${MAX_VERSES} verses and says so`, async () => {
  const { text } = await call('get_passage', { reference: 'Ps 119; Ps 118', editions: ['osen'] });
  expect(text).toContain(`Stopped at ${MAX_VERSES} verses`);
  expect(text.match(/^\d+ /gm)?.length).toBe(MAX_VERSES);
});

test('an unreadable reference is an error the model can act on', async () => {
  const r = await call('get_passage', { reference: 'Foo 3:16' });
  expect(r.isError).toBe(true);
  expect(r.text).toContain('unknown book');
});

test('search pages with offset', async () => {
  const first = await call('search_bible', { query: 'love', limit: 2 });
  expect(first.text).toContain('call again with offset 2');
  const second = await call('search_bible', { query: 'love', limit: 2, offset: 2 });
  expect(second.text).toContain('showing 3-4');
});

test('search terms are literal, not LIKE patterns', async () => {
  const { text } = await call('search_bible', { query: '%%' });
  expect(text).toContain('No verses');
});

test('check_references counts in its structured answer what its text says', async () => {
  const { result } = await rpc('tools/call', {
    name: 'check_references',
    arguments: { text: 'Joh 3,16 og Sal 23,9.', first_line: 7 },
  });
  expect(result.structuredContent.checked).toBe(2);
  expect(result.structuredContent.problems).toBe(1);
  expect(result.structuredContent.references.map((r: { line: number }) => r.line)).toEqual([7, 7]);
  expect(result.content.at(-1).text).toBe('2 Bible references, 1 with problems.');
});

describe('HTTP', () => {
  test('GET is not a stream here', async () => {
    const res = await handler(new Request('http://localhost/mcp'));
    expect(res.status).toBe(405);
  });

  test('other paths are 404', async () => {
    const res = await handler(new Request('http://localhost/other', { method: 'POST' }));
    expect(res.status).toBe(404);
  });

  test('a full server answers 503 with Retry-After instead of queueing forever', async () => {
    const full = createHandler({ maxConcurrent: 0, maxConcurrentCli: 0, queueWaitMs: 0, dbBudgetMs: 1000 });
    const res = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, full);
    expect(res.status).toBe(503);
    expect(res.headers.get('retry-after')).toBeTruthy();
  });

  // A slow call holds its slot long enough for the others to arrive while it does.
  const slow = (n: number, ua?: string) =>
    new Request('http://localhost/mcp', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            accept: 'application/json, text/event-stream',
            ...(ua ? { 'user-agent': ua } : {}),
          },
          body: JSON.stringify({ jsonrpc: '2.0', id: n, method: 'tools/call', params: { name: 'get_passage', arguments: { reference: 'Ps 119', editions: ['osen', 'osnb', 'tanach'] } } }),
        });

  test('the command line client holds at most its own share of the slots', async () => {
    const capped = createHandler({ maxConcurrent: 2, maxConcurrentCli: 1, queueWaitMs: 0, dbBudgetMs: 5000 });
    const cli = 'flogvit-bible-cli/1.0.0';
    const statuses = await Promise.all([slow(1, cli), slow(2, cli), slow(3)].map((r) => capped(r).then((x) => x.status)));
    // The second CLI request finds the CLI's one slot taken; the assistant's request still gets the other.
    expect(statuses).toEqual([200, 503, 200]);
  });

  test('without the User-Agent, the same requests share the global cap as before', async () => {
    const capped = createHandler({ maxConcurrent: 2, maxConcurrentCli: 1, queueWaitMs: 0, dbBudgetMs: 5000 });
    const statuses = await Promise.all([slow(1), slow(2)].map((r) => capped(r).then((x) => x.status)));
    expect(statuses).toEqual([200, 200]);
  });

  test('a slot frees up when a request finishes', async () => {
    const one = createHandler({ maxConcurrent: 1, maxConcurrentCli: 1, queueWaitMs: 5000, dbBudgetMs: 5000 });
    const results = await Promise.all(
      [1, 2, 3].map((n) => post({ jsonrpc: '2.0', id: n, method: 'tools/list' }, one).then((r) => r.status)),
    );
    expect(results).toEqual([200, 200, 200]);
  });
});

// #269: the chapter tool carries the Bible commentaries, in the reader's
// language with the work, its licence and who translated it.
test('get_chapter_study includes the commentary on the chapter', async () => {
  const nb = (await call('get_chapter_study', { reference: '1 Mos 1', language: 'nb' })).text;
  // #286: the work's title in the reader's language, and the preface to the
  // Pentateuch as the book's introduction, not under verses 1–2.
  expect(nb).toContain('## Commentary: Matthew Henrys kommentar til hele Bibelen');
  expect(nb).toContain('Licence: Public Domain.');
  expect(nb).toContain('Translated in free-bible with');
  expect(nb).not.toMatch(/<(?:h|i|b|ref)\b/);
  const verses12 = nb.slice(nb.indexOf('### Verses 1–2'));
  expect(nb.indexOf('### Introduction to the book')).toBeGreaterThan(-1);
  expect(verses12.slice(0, verses12.indexOf('\n### ', 4))).not.toContain('FORORD');
  // In English it is his own words where nobody has put them into modern English, and then nobody is named.
  const book = await bookInOldEnglish();
  if (!book) return;
  const en = (await call('get_chapter_study', { reference: `${book.short_name} 1`, language: 'en' })).text;
  expect(en).toContain('## Commentary:');
  expect(en).not.toContain('Translated in free-bible with');
});

// #276: what the container runs must be readable with a GET, without ssh.
describe('/version', () => {
  const lockHash = () =>
    new Bun.CryptoHasher('sha256').update(readFileSync(join(import.meta.dir, '../bun.lock'))).digest('hex').slice(0, 12);

  test('answers the hash of the lock the packages were installed from, uncached, naming no version', async () => {
    const res = await handler(new Request('http://localhost/version'));
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const body = await res.text();
    expect(JSON.parse(body)).toEqual({ lock: lockHash() });
    // A public "hono 4.13.18" would point straight at the advisories.
    expect(body).not.toMatch(/hono|\d+\.\d+\.\d+/);
  });

  test('an unreadable lock answers 503 uncached, and a later request reads it once it is there', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mcp-version-'));
    const lock = join(dir, 'bun.lock');
    const quiet = console.error;
    console.error = () => {};
    try {
      const h = createHandler({ maxConcurrent: 4, maxConcurrentCli: 4, queueWaitMs: 1000, dbBudgetMs: 5000 }, () => lock);
      const missing = await h(new Request('http://localhost/version'));
      expect(missing.status).toBe(503);
      expect(missing.headers.get('cache-control')).toBe('no-store');
      expect(await missing.text()).toBe('lock unreadable');

      writeFileSync(lock, 'lock');
      const found = await h(new Request('http://localhost/version'));
      expect(found.status).toBe(200);
      expect(await found.json()).toEqual({ lock: new Bun.CryptoHasher('sha256').update('lock').digest('hex').slice(0, 12) });
    } finally {
      console.error = quiet;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
