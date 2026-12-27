// The word list of the commentaries (#382) picks what the database looks at, so a
// section it leaves out is a hit no one sees. It must give what reading all of
// the text gives.
import { afterEach, describe, expect, setDefaultTimeout, spyOn, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { commentaryCandidates, fold, makeCommentaryIndex, useCommentaryIndex } from '../src/lib/commentary-index.ts';
import { searchCommentary } from '../src/lib/commentary-data.ts';
import { clearContentCache } from '../src/lib/content-cache.ts';
import { getSql } from '../src/lib/db.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

/**
 * For a test that makes the whole list (#389): 177 readings of the database, one
 * after the other. It is 1 s of CPU, but over 60 s on a Mac at a load of 900.
 */
const LIST_TIMEOUT_MS = 5 * DB_TEST_TIMEOUT_MS;

/** The index rests between its readings; here nobody is waiting for the CPU. */
async function make(): Promise<void> {
  const sleep = spyOn(Bun, 'sleep').mockImplementation(async () => {});
  try {
    useCommentaryIndex(true);
    await makeCommentaryIndex();
  } finally {
    sleep.mockRestore();
  }
}
afterEach(() => useCommentaryIndex(false));

const QUERIES: [string, string][] = [
  ['nb', 'nåde'], ['nb', 'ånd'], ['nb', 'jul'], ['nb', 'tro håp'], ['nb', 'herren, din'], ['nb', 'Åndens'], ['nb', 'gud er kjærlighet'],
  ['en', 'love'], ['en', 'the'], ['en', "God's love"], ['en', "o'er"], ['en', 'well-beloved'], ['en', 'kana'], ['en', 'covenant grace'],
  ['en', 'Jesús'], ['en', 'of'], ['en', 'i a'], ['en', '1611'], ['en', '(Rom'], ['en', 'xqzzy'], ['en', '--'], ['en', '%'],
  ['de', 'Abraham'], ['de', 'Gerechtigkeit'], ['en', 'דבר'], ['en', '愛'], ['en', 'λόγος'],
];

test('the hits are the ones reading all of the text gives', async () => {
  const read = await Promise.all(QUERIES.map(([lang, q]) => searchCommentary(q, lang)));
  await make();
  const found = await Promise.all(QUERIES.map(([lang, q]) => searchCommentary(q, lang)));
  QUERIES.forEach(([lang, q], i) => expect({ lang, q, hits: found[i] }).toEqual({ lang, q, hits: read[i]! }));
  expect(read.filter((hits) => hits.length > 0).length).toBeGreaterThan(12);
  // And it narrows: a word in a few sections is not looked for in thousands.
  expect(commentaryCandidates('covenant', 'en')!.length).toBeGreaterThan(100);
  expect(commentaryCandidates('Nikodemus', 'nb')!.length).toBeLessThan(300);
  expect(commentaryCandidates('covenant grace', 'en')!.length).toBeLessThan(commentaryCandidates('covenant', 'en')!.length);
  expect(commentaryCandidates('xqzzy', 'en')).toEqual([]);
  expect(commentaryCandidates('--', 'en')).toBeNull();
}, LIST_TIMEOUT_MS);

test('every pair of letters the database holds equal is one letter in the list', async () => {
  const known = 'abcdefghijklmnopqrstuvwxyzæøåäöüéèêëáàâãíìîïóòôõúùûýÿñçßœðþđłőű0123456789';
  const signs = new Set(known + known.toUpperCase());
  const texts = (await getSql()`SELECT paragraphs FROM commentary_sections`) as { paragraphs: string }[];
  // 64 MB: only what is not ASCII is looked at one by one (#389).
  for (const { paragraphs } of texts) for (const c of paragraphs.match(/[^\x00-\x7f]/gu) ?? []) signs.add(c);
  const letters = new Set([...signs].filter((c) => /[\p{L}\p{M}\p{N}]/u.test(c)));
  const list = JSON.stringify([...letters]);
  const equal = (await getSql().unsafe(
    `SELECT a.c AS a, b.c AS b
     FROM JSON_TABLE(?, '$[*]' COLUMNS (c VARCHAR(4) CHARACTER SET utf8mb4 PATH '$')) a
     JOIN JSON_TABLE(?, '$[*]' COLUMNS (c VARCHAR(4) CHARACTER SET utf8mb4 PATH '$')) b
       ON a.c COLLATE utf8mb4_danish_ci LIKE b.c COLLATE utf8mb4_danish_ci`,
    [list, list],
  )) as unknown as { a: string; b: string }[];
  expect(equal.length).toBeGreaterThan(letters.size);
  expect(equal.filter(({ a, b }) => fold(a) !== fold(b))).toEqual([]);
});

describe('no search waits for the list', () => {
  test('while it is made, and after a failure, the text is read as before', async () => {
    const plain = await searchCommentary('nåde', 'nb');
    useCommentaryIndex(true);
    expect(commentaryCandidates('nåde', 'nb')).toBeNull(); // begun by the asking, not waited for
    expect(await searchCommentary('nåde', 'nb')).toEqual(plain);
  });

  test('not asked for (MCP), it is never made', async () => {
    useCommentaryIndex(false);
    await makeCommentaryIndex();
    expect(commentaryCandidates('nåde', 'nb')).toBeNull();
  });

  test('new content lets it go, and what was being read from the old is not used', async () => {
    await make();
    expect(commentaryCandidates('nåde', 'nb')).not.toBeNull();
    clearContentCache(); // what an import does
    expect(commentaryCandidates('nåde', 'nb')).toBeNull();
    const old = makeCommentaryIndex(); // the one the line above began
    clearContentCache();
    await old;
    useCommentaryIndex(false);
    expect(commentaryCandidates('nåde', 'nb')).toBeNull();
  }, LIST_TIMEOUT_MS);
});
