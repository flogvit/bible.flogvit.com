// A name is found in every language we have it in, and leads to the page in the reader's own (#463).

import { afterAll, beforeAll, expect, setDefaultTimeout, spyOn, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { makeSearchIndex, useSearchIndex } from '../src/lib/search-index.ts';
import { find } from '../src/lib/study-lists.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();

beforeAll(async () => {
  await initBooks();
  const sleep = spyOn(Bun, 'sleep').mockImplementation(async () => {});
  useSearchIndex(true);
  for (const language of ['nb', 'en', 'de']) await makeSearchIndex(language);
  sleep.mockRestore();
}, 60_000);
afterAll(() => useSearchIndex(false));

const quick = async (q: string, lang: string) =>
  ((await (await app.request(`/api/search/top?q=${encodeURIComponent(q)}&lang=${lang}`)).json()) as { hits: { title: string; url: string }[] }).hits;
const text = async (path: string) => {
  const res = await app.request(path);
  expect(res.status).toBe(200);
  return res.text();
};

const NAMES: [string, string, string, string][] = [
  ['nb', 'John the Baptist', '/personer/johannes-doperen', 'Johannes døperen'],
  ['nb', 'Solomon', '/personer/salomo', 'Salomo'],
  ['en', 'Døperen Johannes', '/personer/johannes-doperen', 'John the Baptist'],
  ['en', 'Akitofel', '/personer/akitofel', 'Ahithophel'],
  ['nb', 'forgiveness', '/temaer/tilgivelse', 'Tilgivelse'],
  ['en', 'tilgivelse', '/temaer/tilgivelse', 'Forgiveness'],
  ['de', 'tilgivelse', '/temaer/tilgivelse', 'Forgiveness'],
  ['nb', 'the prodigal son', '/luk/15#v11-32', 'Den fortapte sønn'],
  ['en', 'den bortkomne sønnen', '/luk/15#v11-32', 'The prodigal son'],
  ['nb', 'Kefas', '/personer/peter', 'Peter'],
];

test.each(NAMES)('%s: «%s» is found in the quick search', async (lang, q, url, title) => {
  expect(await quick(q, lang)).toContainEqual(expect.objectContaining({ url, title }));
});

test.each(NAMES)('%s: «%s» is found on the search page', async (lang, q, url) => {
  expect(await text(`/${lang}/sok?q=${encodeURIComponent(q)}`)).toContain(`href="/${lang}${url}"`);
});

test.each([
  ['/nb/personer?q=John%20the%20Baptist', '/nb/personer/johannes-doperen'],
  ['/en/personer?q=Akitofel', '/en/personer/akitofel'],
  ['/en/historier?q=den%20fortapte%20s%C3%B8nn', '/en/historier/'],
])('the list %s has it', async (path, href) => {
  expect(await text(path)).toContain(`href="${href}`);
});

test('of two with the same name, the one the Bible tells most about comes first', async () => {
  expect((await quick('John', 'nb')).find((h) => h.url.startsWith('/personer/'))?.title).toStartWith('Johannes');
});

test('a word that means something else in the language of the reader keeps its meaning', async () => {
  const urls = (await quick('gift', 'nb')).map((h) => h.url);
  expect(urls.filter((u) => /gave|gift/.test(u))).toEqual([]);
  expect((await quick('barn', 'nb'))[0]?.title).toBe('Barn');
  expect((await quick('kongen', 'nb')).map((h) => h.url)).not.toContain('/personer/david');
});

test('in a list the own name comes before the name in another language', () => {
  const rows = [{ n: 'Jakob', o: ['jonas'] }, { n: 'Jonas', o: ['jonah'] }];
  expect(find(rows, 'jonas', (r) => r.n, () => '', (r) => r.o).map((r) => r.n)).toEqual(['Jonas', 'Jakob']);
});
