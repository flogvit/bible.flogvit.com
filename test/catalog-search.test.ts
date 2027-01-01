// The open catalogue can be searched (#647): by words, by the book of the Bible an entry refers to
// and by the language it is written in, on its own pages, in the main search and in the open API.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { testUserId } from './test-users.ts';
import { startServer, withRootSize } from './test-server.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { foundBy, placeIn } from '../src/lib/publication-search.ts';
import { decidePublication, submitPublication, withdrawPublication } from '../src/lib/publications.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { languageOf } from '../src/lib/text-language.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const OWNER = testUserId(34);
const TEXTS = {
  norsk: { title: 'Gjeteren Zukvarn', text: 'Han er den som leter etter sauen, og det er **ikke** noe vi har gjort.\n\n[ref:Luk 15,4-7]\n\nDet står også i 1 Mos 3,9 at han leter.' },
  english: { title: 'The lamp of Zukvarn', text: 'This is the light that was given to the world, and it is for you.\n\n[ref:Song of Solomon 2:1|a song]\n\nRead John 8:12 with a skjultlampe.' },
} as const;
const PLAN = { id: 'zukvarn-plan', name: 'Zukvarn i Markus', description: 'For den som er ny, og ikke vet hva det er.', readings: [{ day: 1, chapters: [{ bookId: 41, chapter: 1 }], text: 'Les sakte.' }] };
const CATALOG = '/nb/manuskripter/katalog';

let mock: ReturnType<typeof startMockKonto>;
let app: ReturnType<typeof createApp>;
let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;

const cleanup = async () => {
  await getSql()`DELETE FROM devotional_publications WHERE user_id = ${OWNER}`;
  await getSql()`DELETE FROM published_texts WHERE user_id = ${OWNER}`;
  await getSql()`DELETE FROM sync_items WHERE user_id = ${OWNER}`;
};
const keep = async (type: string, id: string, data: unknown) => {
  await getSql()`INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted) VALUES (${OWNER}, ${type}, ${id}, ${JSON.stringify(data)}, ${Date.now()}, 0)
    ON DUPLICATE KEY UPDATE data = VALUES(data), deleted = 0`;
  const sent = (await submitPublication(OWNER, id, 'Kari Zorblad'))!;
  await decidePublication(sent.slug, 'approved');
};
const publish = async () => {
  for (const [id, { title, text }] of Object.entries(TEXTS)) await keep('devotionals', `zukvarn-${id}`, { title, versions: [{ content: text }] });
  await keep('readingPlans', PLAN.id, PLAN);
};
const html = async (path: string) => (await app.request(path)).text();
/** Which of ours are on the page. */
const found = async (path: string) => {
  const body = await html(path);
  return Object.entries({ ...TEXTS, plan: { title: PLAN.name } }).filter(([, { title }]) => body.includes(`>${title}<`)).map(([id]) => id);
};

beforeAll(async () => {
  mock = startMockKonto({ 'catalog-owner': () => kontoUser({ id: OWNER, plus: true }) });
  app = createApp();
  await initBooks();
  await ensureSchema(getSql());
  await cleanup();
  await publish();
  server = startServer({ fetch: withRootSize(app.fetch) });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
});
afterAll(async () => {
  await chrome?.close();
  server?.stop(true);
  await cleanup();
  mock.stop();
  await closeSql();
});

test('a text says which language it is written in, and is silent when it does not', () => {
  const same = {
    en: 'This is the light that was given to the world, and it is for you.', nb: 'Det er ikke jeg som gjør det, og hun har noe å si.',
    nn: 'Det er ikkje eg som gjer det, og ho har noko å seie frå.', sv: 'Det är inte jag som gör det, och hon har något att säga.',
    fr: 'Il est la lumière du monde et nous le suivons dans la nuit.', es: 'El Señor es la luz del mundo y no nos deja en la noche.',
    fi: 'Hän on maailman valo, ja se ei ole meidän, mutta niin se on.', de: 'Er ist das Licht der Welt, und wir sind nicht allein in der Nacht.',
  };
  for (const [language, text] of Object.entries(same)) expect(languageOf(text)).toBe(language as 'en');
  expect(languageOf('Salme 23')).toBeNull();
});

test('an entry is found by the books it refers to, in the names its author uses', () => {
  const by = (id: keyof typeof TEXTS) => foundBy('devotionals', TEXTS[id].title, TEXTS[id].text, null);
  expect([by('norsk').language, by('norsk').books]).toEqual(['nb', ',1,42,']);
  expect([by('english').language, by('english').books]).toEqual(['en', ',22,43,']);
  expect(foundBy('readingPlans', PLAN.name, JSON.stringify(PLAN), null).books).toBe(',41,');
  // The keys of the plan are not its words.
  expect(foundBy('readingPlans', PLAN.name, JSON.stringify(PLAN), null).words).not.toContain('chapters');
});

test('the line on a card is the place in the text that has the word', () => {
  const long = `${'ord '.repeat(100)}Zukvarn ${'mer '.repeat(100)}`;
  expect(placeIn(long, 'the zukv')).toMatch(/^… .*Zukvarn.* …$/);
  expect(placeIn(long, 'zukv')!.length).toBeLessThan(220);
  expect(placeIn(long, 'borte')).toBeNull();
});

test('a search finds the title, the author and the text, and only where a word begins', async () => {
  expect(await found(`${CATALOG}?sprak=alle&q=zukvarn`)).toEqual(['norsk', 'english']);
  expect(await found(`${CATALOG}?sprak=alle&q=zorblad+zukvarn`)).toEqual(['norsk', 'english']);
  expect(await found(`${CATALOG}?sprak=alle&q=zukvarn+SAUEN`)).toEqual(['norsk']);
  expect(await found(`${CATALOG}?sprak=alle&q=zukvarn+skjultl`)).toEqual(['english']);
  expect(await found(`${CATALOG}?sprak=alle&q=zukvarn+ultlampe`)).toEqual([]);
  expect(await found(`${CATALOG}?q=%25`)).toEqual([]);
  expect(await found(`${CATALOG}/leseplaner?q=zukvarn`)).toEqual(['plan']);
});

test('a book and a language leave only what has them, together with the search', async () => {
  expect(await found(`${CATALOG}?q=zukvarn&bok=luk`)).toEqual(['norsk']);
  expect(await found(`${CATALOG}?q=zukvarn&sprak=en`)).toEqual(['english']);
  expect(await found(`${CATALOG}?q=zukvarn&bok=luk&sprak=en`)).toEqual([]);
  expect(await found(`${CATALOG}/leseplaner?bok=mark`)).toEqual(['plan']);
  const body = await html(CATALOG);
  const choices = [...body.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]!);
  for (const there of ['luk', 'joh', 'en', 'alle']) expect(choices).toContain(there);
  expect(choices).not.toContain('fi');
});

test('the address of a search is nobody\'s page, and says what was asked', async () => {
  const asked = await html(`${CATALOG}?q=zukvarn&bok=luk`);
  expect(asked).toContain('content="noindex,follow"');
  expect(asked).toContain('value="zukvarn"');
  expect(asked).toMatch(/<option value="luk" selected/);
  expect(await html(CATALOG)).not.toContain('noindex');
  expect((await app.request(`${CATALOG}?q=zukvarn&side=9`)).status).toBe(404);
  expect(await html(`${CATALOG}?q=qqxyzzy`)).toContain('Ingen manuskripter har dette.');
});

test('the main search has them in a group of their own', async () => {
  const body = await html('/nb/sok?q=zukvarn');
  expect(body).toMatch(/slag=sharedPlans/);
  expect(await found('/nb/sok?q=zukvarn&slag=manuscripts')).toEqual(['norsk', 'english']);
  expect(await found('/nb/sok?q=zukvarn&slag=sharedPlans')).toEqual(['plan']);
});

test('what is taken back is gone from the main search at once, also for one who has just seen it', async () => {
  const address = '/nb/sok?q=zukvarn&slag=manuscripts';
  expect(await found(address)).toEqual(['norsk', 'english']);
  await withdrawPublication(OWNER, 'zukvarn-norsk');
  expect(await found(address)).toEqual(['english']);
  // And when its author deletes it, which reaches us through the sync.
  const res = await app.request('/api/sync', {
    method: 'POST', headers: { cookie: 'fv-session=catalog-owner', 'content-type': 'application/json' },
    body: JSON.stringify({ deviceId: 'd', lastSyncAt: 0, changes: [{ dataType: 'devotionals', itemId: 'zukvarn-english', data: null, updatedAt: Date.now() + 1000, baseUpdatedAt: Date.now(), deleted: true }] }),
  });
  expect(res.status).toBe(200);
  expect(await html(address)).not.toContain('slag=manuscripts');
  expect(await found(address)).not.toContain('english');
  await publish();
});

test('the open API asks the same', async () => {
  const ask = async (query: string) => (await app.request(`/api/publications/catalog?${query}`)).json() as Promise<{ items: { title: string; language: string; books: number[] }[]; total: number; choices: { books: number[]; languages: string[] } }>;
  const { items, total, choices } = await ask('q=zukvarn&book=42');
  expect(total).toBe(1);
  expect(items[0]).toMatchObject({ title: TEXTS.norsk.title, language: 'nb', books: [1, 42] });
  // Of everything there is, not only of what was found.
  expect(choices.books).toEqual(expect.arrayContaining([1, 22, 42, 43]));
  expect(choices.languages).toEqual(expect.arrayContaining(['en', 'nb']));
  expect((await ask('q=zukvarn&language=en')).total).toBe(1);
  expect((await app.request('/api/publications/catalog?book=67')).status).toBe(400);
});

test('one\'s own manuscripts lead to the catalogue, also without an account', async () => {
  const [outside] = (await html('/nb/manuskripter')).split('data-mine-in');
  expect(outside).toContain(`href="${CATALOG}" class="fl-action"`);
});

const until = async (fn: () => boolean) => {
  for (let i = 0; i < 100 && !(await page.evaluate(fn)); i++) await Bun.sleep(50);
  expect(await page.evaluate(fn)).toBe(true);
};

test('the list answers while the reader types and chooses, and the address follows', async () => {
  await page.setViewport({ width: 390, height: 844, mobile: true });
  await page.navigate(`${server.url}nb/manuskripter/katalog?sprak=alle`);
  await page.evaluate(() => {
    const field = document.querySelector<HTMLInputElement>('#catalog-search input')!;
    field.value = 'zukvarn';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await until(() => document.querySelectorAll('.user-card').length === 2 && location.search === '?q=zukvarn&sprak=alle');
  await page.evaluate(() => {
    const choice = document.querySelector<HTMLSelectElement>('[name=sprak]')!;
    choice.value = 'en';
    choice.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await until(() => document.querySelectorAll('.user-card').length === 1 && location.search === '?q=zukvarn&sprak=en' && (document.activeElement as HTMLSelectElement).name === 'sprak');
});

test('nothing is wider than the phone, with enlarged text too', async () => {
  for (const width of [320, 390]) {
    for (const root of ['', '&root=24px']) {
      await page.setViewport({ width, height: 844, mobile: true });
      await page.navigate(`${server.url}nb/manuskripter/katalog?q=zukvarn${root}`);
      const wide = await page.evaluate(() => [...document.querySelectorAll('.user-main *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className));
      expect([width, root, wide]).toEqual([width, root, []]);
    }
  }
});
