// What fits in the time the reader has (#573) is never longer than it, and goes on from where
// they stopped.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getSql, closeSql } from '../src/lib/db.ts';
import { initBooks } from '../src/lib/bible.ts';
import { BOOK_WORDS } from '../src/lib/book-words.ts';
import { booksData } from '../src/lib/books-data.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { readOn, readWhole, TIMES, wordsIn } from '../src/lib/time-to-read.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const ask = async (query: string, lang = 'nb') => {
  const res = await app.request(`/api/time-to-read?lang=${lang}&${query}`);
  return { status: res.status, body: (await res.json()) as { kind: string; label: string; path: string; minutes: number } };
};

beforeAll(async () => initBooks());
afterAll(async () => closeSql());

test('the words of the verses are the words of the books', () => {
  for (const b of booksData) {
    expect({ book: b.id, words: verseCounts[b.id]!.reduce((sum, _, i) => sum + wordsIn({ bookId: b.id, chapter: i + 1 }), 0) }).toEqual({ book: b.id, words: BOOK_WORDS[b.id - 1]! });
  }
});

test('from every chapter, for every time: not longer than it, and it begins where it should', () => {
  for (const b of booksData) {
    for (let chapter = 1; chapter <= b.chapters; chapter++) {
      for (const minutes of TIMES) {
        const r = readOn({ bookId: b.id, chapter }, minutes);
        if (r.minutes > minutes || !new RegExp(`/${chapter}(#v1(-\\d+)?)?$`).test(r.path)) expect({ from: `${b.id}-${chapter}`, given: minutes, r }).toBeNull();
      }
    }
  }
});

test('on from a verse, over the end of a chapter, of a book and of the Bible', async () => {
  expect((await ask('minutes=5&from=43-3-16')).body).toMatchObject({ kind: 'on', label: 'Johannes 3,16–36', path: '/joh/3#v16-36', minutes: 2 });
  expect((await ask('minutes=20&from=43-3-16')).body.label).toBe('Johannes 3,16–36, 4–6');
  expect((await ask('minutes=5&from=43-3-35')).body.path).toMatch(/^\/joh\/4(#v1-\d+)?$/);
  expect((await ask('minutes=5&from=19-119')).body.path).toMatch(/^\/sal\/119#v1-\d+$/);
  expect((await ask('minutes=5&from=45-16-26')).body.path).toStartWith('/1kor/1');
  expect((await ask('minutes=5&from=66-22-20')).body.path).toStartWith('/1mos/1');
  // The page sends the chapter after one that is read.
  expect(readOn({ bookId: 45, chapter: 17 }, 5).path).toStartWith('/1kor/1');
});

test('without a place, something whole, another one each time, in every language', async () => {
  for (const lang of LOCALES) {
    for (const minutes of TIMES) {
      const got = await Promise.all([1, 2, 3].map((nr) => ask(`minutes=${minutes}&nr=${nr}`, lang)));
      for (const { body } of got) {
        expect(body.minutes).toBeLessThanOrEqual(minutes);
        expect((await app.request(encodeURI(`/${lang}${body.path}`))).status).toBe(200);
      }
      expect(new Set(got.map((g) => g.body.path)).size).toBe(3);
    }
  }
});

test('no story of a law, a list or a war is given, and no path twice before all are given', async () => {
  const paths: string[] = [];
  for (let nr = 0; nr < 60; nr++) paths.push((await readWhole(5, nr)).path);
  expect(new Set(paths).size).toBe(60);
  const slugs = paths.filter((p) => p.startsWith('/historier/')).map((p) => p.split('/')[2]!);
  const kinds = (await getSql()`SELECT DISTINCT category FROM stories WHERE slug IN ${getSql()(slugs)}`) as { category: string }[];
  expect(kinds.map((k) => k.category).filter((k) => ['moses', 'profetene', 'kongetiden', 'landnaam'].includes(k))).toEqual([]);
});

test('today in the plan comes first when it fits, and only then', async () => {
  // The page has the day itself, so there is no path.
  const { kind, minutes, path } = (await ask('minutes=5&plan=43-3&from=1-1')).body;
  expect({ kind, minutes, path }).toEqual({ kind: 'plan', minutes: 4, path: undefined } as never);
  expect((await ask('minutes=5&plan=43-3,43-4,43-5&from=1-1')).body.kind).toBe('on');
  expect((await ask('minutes=5&plan=43-99')).body.kind).toBe('whole');
});

test('what is no question gets a plain no', async () => {
  for (const q of ['', 'minutes=7', 'minutes=x']) expect((await ask(q)).status).toBe(400);
  for (const q of ['minutes=5&from=99-1', 'minutes=5&from=43-0', 'minutes=5&from=a-b&nr=-3', 'minutes=5&nr=1e99']) expect((await ask(q)).status).toBe(200);
});
