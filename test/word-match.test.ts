// The search finds words, not letters (#360): «ånd» gave 1759 verses, and 1160
// of them had it only inside another word, mostly «hånd».
import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { getSql } from '../src/lib/db.ts';
import { searchPersons, searchStories, searchVerses } from '../src/lib/bible.ts';
import { searchCommentary } from '../src/lib/commentary-data.ts';
import { markedParts, placesWith, versesAt } from '../src/lib/search.ts';
import { wordIn } from '../src/lib/word-match.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

async function finds(text: string, query: string): Promise<boolean> {
  const { where, params } = wordIn('x.t', query);
  const [row] = (await getSql().unsafe(`SELECT ${where} AS hit FROM (SELECT CAST(? AS CHAR) COLLATE utf8mb4_danish_ci AS t) x`, [...params, text])) as unknown as { hit: number }[];
  return Number(row!.hit) === 1;
}

describe('where a word begins', () => {
  test.each([
    ['Guds Ånd svevde', 'ånd', true],
    ['Åndens frukt', 'ånd', true],
    ['«Ånd»', 'ånd', true],
    ['i sin hånd', 'ånd', false],
    ['det skjulte', 'jul', false],
    ['Y Jesús le dijo', 'jesus', true],
    ['И рече Бог', 'бог', true],
    ['набожный', 'бож', false],
    ['神愛世人', '愛', true],
    ['וְהָאָב', 'אָב', true],
    ['{"a":"linje\\nånd"}', 'ånd', true],
    ['Herren, din Gud', 'herren, din', true],
    ['100 % sikker', '%', true],
    ['uten tegn', '%', false],
  ])('«%s»: «%s» is %p', async (text, query, hit) => expect(await finds(text, query)).toBe(hit));
});

test.each([['ånd', 'hånd'], ['jul', 'skjult']])('«%s» finds no verse with it only inside a word («%s»)', async (query, inside) => {
  const word = new RegExp(`(?<![\\p{L}\\p{M}])${query}`, 'iu');
  const { places, whole, inside: others } = await placesWith(query, 'osnb');
  const verses = await versesAt(places, null, 'osnb');
  expect(verses.length).toBe(places.length);
  expect(places.length).toBeGreaterThan(1);
  expect(verses.filter((v) => !word.test(v.text))).toEqual([]);
  expect((await searchVerses(query, 1, 0, 'osnb')).total).toBe(places.length);
  // The two other ways a word can stand, which the page has a link to each of.
  const alone = new RegExp(`(?<![\\p{L}\\p{M}])${query}(?![\\p{L}\\p{M}])`, 'iu');
  expect(whole.length).toBe(verses.filter((v) => alone.test(v.text)).length);
  expect(others.length).toBeGreaterThan(places.length);
  expect((await versesAt(others, null, 'osnb')).filter((v) => word.test(v.text))).toEqual([]);
  expect(markedParts(`en ${inside} og ${query}`, [query]).filter((p) => p.hit)).toEqual([{ text: query, hit: true }]);
});

test('the other kinds of hits follow the same rule', async () => {
  const rows = [
    ...(await searchPersons('ånd', 'nb')).map((p) => p.id),
    ...(await searchStories('ånd', 'nb')).map((s) => s.slug),
  ];
  expect(rows.length).toBeGreaterThan(0);
  for (const s of await searchStories('jul', 'nb')) expect(`${s.title} ${s.keywords} ${s.description}`).toMatch(/(?<!\p{L})jul/iu);
  for (const hit of await searchCommentary('ånd', 'nb')) expect(hit.snippet).toMatch(/(?<!\p{L})ånd/iu);
});
