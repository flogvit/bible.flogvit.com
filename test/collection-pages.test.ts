// Manuscripts in chapters (#688), in Chrome and on the server: a book is pasted in and divided, its parts are
// moved, read one after the other, and shared, published and found with all of them together.

import { afterAll, beforeAll, beforeEach, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { testUserId } from './test-users.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { decidePublication, openPublication } from '../src/lib/publications.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const OWNER = testUserId(37);
const headers = { cookie: 'fv-session=col-owner', 'content-type': 'application/json' };
let mock: ReturnType<typeof startMockKonto>;
let app: ReturnType<typeof createApp>;
let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;

const cleanup = async () => {
  const sql = getSql();
  for (const table of ['devotional_shares', 'sync_items', 'sync_cursors', 'devotional_publications', 'published_texts', 'publication_authors']) await sql.unsafe(`DELETE FROM ${table} WHERE user_id = ${OWNER}`);
};
beforeAll(async () => {
  mock = startMockKonto({ 'col-owner': () => kontoUser({ id: OWNER, plus: true }) });
  app = createApp();
  await initBooks();
  await ensureSchema(getSql());
  const answer = withRootSize(app.fetch);
  // Asked for without a session: the browser has what a reader with plus has.
  server = startServer({
    async fetch(req: Request) {
      const got = await answer(req);
      const res = new Response(got.body, got);
      res.headers.delete('set-cookie');
      return res;
    },
  });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 90_000);
beforeEach(cleanup);
afterAll(async () => {
  await cleanup();
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  mock.stop(true);
  await closeSql();
});

// ---- in the browser ----

const open = (path: string) => page.navigate(`${server.url.origin}${path}`);
const run = <T>(body: string) =>
  page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, `
    document.cookie = 'fv-auth=2; path=/';
    const $ = (s) => document.querySelector(s);
    const all = (s) => [...document.querySelectorAll(s)];
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (f) => { for (let i = 0; i < 200; i++) { const v = f(); if (v) return v; await wait(50); } throw new Error('never: ' + f); };
    const kept = (key) => JSON.parse(localStorage.getItem(key) || '[]');
    const inside = $('[data-mine-in]'); if (inside) { inside.hidden = false; $('[data-mine-out]').hidden = true; }
    const press = (text, under = 'body') => all(under + ' button, ' + under + ' a').find((b) => b.textContent.trim() === text).click();
    const write = (field, text) => { field.value = text; field.dispatchEvent(new Event('input', { bubbles: true })); };
    ${body}`) as Promise<T>;
const afresh = async (path: string, items: Record<string, unknown> = {}) => {
  await open('/nb/manuskripter/ny');
  await run(`localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(items)})) localStorage.setItem(k, JSON.stringify(v));`);
  await open(path);
};
const dev = (n: number, title: string) => ({
  id: `dev-${n}`, slug: `del-${n}`, title, date: '2027-01-01', tags: [], type: 'andakt', verses: [], createdAt: n, updatedAt: n,
  versions: [{ id: `v-${n}`, name: '', content: `Teksten i ${title}. [ref:Joh 3,16]`, createdAt: n, locked: false, presentations: [] }],
});
const PARTS = [dev(1, 'Hyrden'), dev(2, 'Veien'), dev(3, 'Huset')];
const SERIES = { id: 'col-test', kind: 'series', name: 'Salme 23', description: 'Tre kvelder.', parts: PARTS.map((d) => d.id), createdAt: 1, updatedAt: 1 };
const KEPT = { 'bible-devotionals': PARTS, 'bible-collections': [SERIES] };

test('a whole book that is pasted in is divided, put right and kept as manuscripts', async () => {
  await afresh('/nb/manuskripter/samling/ny');
  const seen = await run<{ ways: string[]; before: string[]; after: string[] }>(`
    await until(() => $('[data-co-add]').textContent === 'Nytt kapittel');
    $('[data-co-paste]').open = true;
    const from = new DataTransfer();
    from.setData('text/html', '<h1>Nåden</h1><h2>En</h2><p>Første <b>del</b>.</p><h2>To</h2><p>Andre del.</p><p>Mer.</p><h2>Tre</h2><p>Joh 3,16</p><script>window.ran = 1</script>');
    $('[data-co-text]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: from, bubbles: true, cancelable: true }));
    await until(() => all('[data-co-found] > li').length === 3);
    const titles = () => all('[data-co-found] input').map((i) => i.value);
    const ways = all('[data-co-way] option').map((o) => o.textContent);
    const before = titles();
    all('[data-co-found] > li')[1].querySelector('button').click(); // To is put together with En.
    press('Del her', '[data-co-found] > li:first-child');
    all('.co-line').find((b) => b.textContent === 'Mer.').click();
    await until(() => titles().length === 3);
    write(all('[data-co-found] input')[1], 'Resten');
    const after = titles();
    $('[data-co-make]').click();
    await until(() => kept('bible-collections').length === 1);
    return { ways, before, after };
  `);
  expect(seen.ways.slice(0, 2)).toEqual(['Overskrift 2 (3)', 'Overskrift 1 (1)']);
  expect([seen.before, seen.after]).toEqual([['En', 'To', 'Tre'], ['En', 'Resten', 'Tre']]);
  const kept = await run<{ name: string; titles: string[]; first: string; rows: number; ran: boolean; path: string }>(`
    const [c] = kept('bible-collections');
    const devs = kept('bible-devotionals');
    const parts = c.parts.map((id) => devs.find((d) => d.id === id));
    return { name: c.name, titles: parts.map((d) => d.title), first: parts[0].versions[0].content, rows: all('[data-co-list] > li').length, ran: 'ran' in window, path: location.pathname };
  `);
  expect(kept).toMatchObject({ name: 'Nåden', titles: ['En', 'Resten', 'Tre'], first: 'Første **del**.\n\n# To\n\nAndre del.', rows: 3, ran: false });
  expect(kept.path).toMatch(/^\/nb\/manuskripter\/samling\/col-[^/]+\/rediger$/);
});

test('the parts are moved, taken out and put in, and the manuscripts stay', async () => {
  await afresh('/nb/manuskripter/samling/col-test/rediger', { ...KEPT, 'bible-devotionals': [...PARTS, dev(4, 'Alene')] });
  const order = () => run<string[]>(`return kept('bible-collections')[0].parts`);
  await run(`await until(() => all('.pe-head').length === 3); all('.pe-head')[0].click(); $('.co-down').click();`);
  expect(await order()).toEqual(['dev-2', 'dev-1', 'dev-3']);
  await run(`press('Ta ut');`);
  expect(await order()).toEqual(['dev-2', 'dev-3']);
  expect(await run<string[]>(`return all('.co-have span').map((s) => s.textContent)`)).toEqual(['Alene', 'Hyrden']);
  await run(`all('.co-have input')[0].click(); $('[data-co-put-in]').click();`);
  expect(await order()).toEqual(['dev-2', 'dev-3', 'dev-4']);
  expect(await run<number>(`return kept('bible-devotionals').length`)).toBe(4);
});

test('a new part is written in the editor of manuscripts, and comes last', async () => {
  await afresh('/nb/manuskripter/samling/col-test/rediger', KEPT);
  await run(`await until(() => $('.pe-head')); $('[data-co-add]').click();`);
  await run(`await until(() => location.search === '?samling=col-test' && $('[data-editor-title]'));`);
  const at = await run<{ parts: number; back: string; last: string }>(`
    await until(() => $('[data-ms-leave]').textContent.trim() === 'Salme 23');
    write($('[data-editor-title]'), 'Bordet'); write($('[data-editor-content]'), 'Du dekker bord.');
    await until(() => kept('bible-collections')[0].parts.length === 4);
    write($('[data-editor-content]'), 'Du dekker bord for meg.');
    await wait(900);
    const c = kept('bible-collections')[0];
    return { parts: c.parts.length, back: $('[data-ms-leave]').getAttribute('href'), last: kept('bible-devotionals').find((d) => d.id === c.parts[3]).title };
  `);
  expect(at).toEqual({ parts: 4, back: '/nb/manuskripter/samling/col-test', last: 'Bordet' });
});

test('a part says which one it is, leads to the others, and is where one begins the next time', async () => {
  await afresh('/nb/manuskripter/del-2', KEPT);
  const part = await run<Record<string, unknown>>(`
    await until(() => $('.fl-bar'));
    $('.fl-bar').open = true;
    return { now: $('.fl-bar-of').textContent, all: all('.fl-bar li a').map((a) => a.textContent), here: $('.fl-bar [aria-current]').textContent,
      nav: all('.fl-prevnext a').map((a) => a.getAttribute('href') + ' ' + a.querySelector('.fl-row-line').textContent), back: $('[data-ms-back]').textContent.trim() };
  `);
  expect(part).toEqual({
    now: 'Preken 2 av 3', all: ['Hyrden', 'Veien', 'Huset'], here: 'Veien', back: 'Salme 23',
    nav: ['/nb/manuskripter/del-1 Preken 1 av 3', '/nb/manuskripter/del-3 Preken 3 av 3'],
  });
  await open('/nb/manuskripter/samling/col-test');
  expect(await run<string[]>(`await until(() => $('[data-co-go]').textContent !== 'Begynn å lese'); return [$('[data-co-go]').textContent, $('[data-co-go]').getAttribute('href')]`))
    .toEqual(['Fortsett: Veien', '/nb/manuskripter/del-2']);
});

test('the list of manuscripts has the collection once, and its parts in it', async () => {
  await afresh('/nb/manuskripter', { ...KEPT, 'bible-devotionals': [...PARTS, dev(4, 'Alene')] });
  expect(await run<string[][]>(`await until(() => $('[data-collections] a')); return [all('[data-collections] .fl-row-name'), all('[data-list] .fl-row-name')].map((l) => l.map((n) => n.textContent))`))
    .toEqual([['Salme 23'], ['Alene']]);
});

test('no page is wider than the screen, with text of 150 %', async () => {
  const long = { ...SERIES, name: 'Gudstjenestefellesskapsforberedelser', parts: ['dev-1'] };
  const items = { 'bible-devotionals': [dev(1, 'Barmhjertighetsgjerningsfortellingene')], 'bible-collections': [long] };
  for (const path of ['/nb/manuskripter/samling/col-test', '/nb/manuskripter/samling/col-test/rediger', '/nb/manuskripter/del-1', '/nb/manuskripter']) {
    for (const width of [320, 390]) {
      await page.setViewport({ width, height: 800 });
      await afresh(`${path}?rot=150`, items);
      const wide = await run<number>(`
        document.documentElement.style.fontSize = '150%';
        for (const d of all('details')) d.open = true;
        for (const e of all('[data-co-text]')) write(e, '# Barmhjertighetsgjerningsfortellingene\\n\\na\\n\\n# To\\n\\nb');
        await wait(500);
        return document.documentElement.scrollWidth - innerWidth;
      `);
      expect([path, width, wide]).toEqual([path, width, 0]);
    }
  }
});

// ---- on the server ----

const keep = (type: string, item: { id: string; [more: string]: unknown }, deleted = false) => getSql()`
  INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
  VALUES (${OWNER}, ${type}, ${item.id}, ${JSON.stringify(item)}, 5, ${deleted})
  ON DUPLICATE KEY UPDATE data = VALUES(data), deleted = VALUES(deleted)`;
const keepAll = async () => {
  for (const part of PARTS) await keep('devotionals', part);
  await keep('collections', SERIES);
};
const api = async (path: string, body: object) => {
  const res = await app.request(path, { method: 'POST', headers, body: JSON.stringify(body) });
  return { status: res.status, body: (await res.json()) as Record<string, never> };
};
const get = async (path: string) => {
  const res = await app.request(path);
  return { status: res.status, kept: res.headers.get('cache-control'), html: await res.text() };
};

test('a link shows the whole collection and each part as they are now, and nothing that is deleted', async () => {
  await keepAll();
  const { share } = (await api('/api/shares', { itemId: SERIES.id })).body as unknown as { share: { token: string } };
  const front = await get(`/nb/delt/${share.token}`);
  expect([front.status, front.kept, front.html.includes('noindex')]).toEqual([200, 'private, no-store', true]);
  for (const text of ['Salme 23', 'Tre kvelder.', 'Hyrden', 'Veien', 'Huset', 'Prekenserie']) expect(front.html).toContain(text);
  const part = await get(`/nb/delt/${share.token}/2`);
  expect([part.status, part.kept]).toEqual([200, 'private, no-store']);
  expect(part.html).toContain('Teksten i Veien');
  expect(part.html).toContain('Preken 2 av 3');
  expect(part.html).not.toContain('Teksten i Hyrden');

  await keep('devotionals', PARTS[1]!, true);
  expect((await get(`/nb/delt/${share.token}`)).html).not.toContain('Veien');
  expect((await get(`/nb/delt/${share.token}/3`)).status).toBe(404);
  await keep('collections', SERIES, true);
  expect((await get(`/nb/delt/${share.token}/1`)).status).toBe(404);
});

test('one collection has only the manuscripts of its owner', async () => {
  await keep('collections', { ...SERIES, parts: ['dev-somebody-elses'] } as typeof SERIES);
  const { share } = (await api('/api/shares', { itemId: SERIES.id })).body as unknown as { share: { token: string } };
  expect((await get(`/nb/delt/${share.token}`)).status).toBe(404);
  expect((await api('/api/publications', { itemId: SERIES.id })).status).toBe(404);
});

test('published it is one entry, and a search leads to the part with the words', async () => {
  await keepAll();
  const { publication } = (await api('/api/publications', { itemId: SERIES.id })).body as unknown as { publication: { slug: string } };
  await decidePublication(publication.slug, 'approved');
  const at = `/nb/manuskripter/katalog/${publication.slug}`;
  const entry = await get(at);
  expect(entry.status).toBe(200);
  expect(entry.html).toContain(`${at}/3`);
  // What is changed after it was approved is not in it.
  await keep('devotionals', { ...PARTS[1]!, title: 'Noe annet' });
  expect((await get(`${at}/2`)).html).toContain('Teksten i Veien');
  expect((await get(`${at}/4`)).status).toBe(404);

  const found = await get('/nb/manuskripter/katalog?q=teksten+veien&sprak=alle');
  expect(found.html).toContain(`href="${at}/2"`);
  expect((await get('/nb/manuskripter/katalog?q=salme+23&sprak=alle')).html).toContain(`href="${at}"`);
  expect((await get('/nb/sok?q=teksten+veien&slag=manuscripts')).html).toContain(`${at}/2`);
  expect(await openPublication(publication.slug)).toMatchObject({
    collection: { kind: 'series', parts: 3 }, parts: [{ title: 'Hyrden' }, { title: 'Veien' }, { title: 'Huset' }], content: expect.stringContaining('# Veien\n\nTeksten i Veien'), books: [43],
  });
});

test('a manuscript the browser has is not sent back to it', async () => {
  await keepAll();
  const { body } = await api('/api/sync', { deviceId: 'col', lastSyncAt: 0, changes: [], have: { devotionals: { 'dev-1': 5, 'dev-2': 4 } } });
  const changes = (body as unknown as { changes: { itemId: string; same?: boolean; data: unknown }[] }).changes;
  expect(changes.map((c) => [c.itemId, c.same ?? false, c.data !== null]).sort()).toEqual([['col-test', false, true], ['dev-1', true, false], ['dev-2', false, true], ['dev-3', false, true]]);
});
