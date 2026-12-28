// A cross reference is shown in every language, with or without its explanation (#438).
import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { getReferences, getReferencesByVerse, initBooks, type Reference } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { withSourceReferences } from '../src/lib/references.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
beforeAll(async () => { await initBooks(); });

const target = (r: Reference) => `${r.to_book_id}-${r.to_chapter}-${r.to_verse_start}`;
const row = (to: number, description: string | null) =>
  ({ from_book_id: 1, from_chapter: 1, from_verse: 1, to_book_id: to, to_chapter: 1, to_verse_start: 1, description });

test('own references keep their explanation, the rest come after without one', () => {
  expect(withSourceReferences([row(2, 'in English')], [row(3, 'på norsk'), row(2, 'på norsk')])).toEqual([row(2, 'in English'), row(3, null)]);
});

describe('every reference bokmål has, in every language', () => {
  // Acts 2 has none in English today, John 11 some, Genesis 1 nearly all.
  for (const [book, chapter] of [[44, 2], [43, 11], [1, 1]] as const) {
    for (const lang of LOCALES) {
      test(`${lang} ${book}:${chapter}`, async () => {
        const source = await getReferencesByVerse(book, chapter, 'nb');
        const own = await getReferencesByVerse(book, chapter, lang);
        expect(source.size).toBeGreaterThan(0);
        for (const [verse, refs] of source) {
          const have = new Set((own.get(verse) ?? []).map(target));
          expect(refs.map(target).filter((t) => !have.has(t))).toEqual([]);
        }
        if (lang === 'nb' || lang === 'nn') return;
        const norwegian = new Set([...source.values()].flat().map((r) => r.description));
        expect([...own.values()].flat().filter((r) => r.description && norwegian.has(r.description))).toEqual([]);
      });
    }
  }
  test('one verse gives the same as the chapter', async () => {
    const chapter = await getReferencesByVerse(43, 11, 'es');
    for (const [verse, refs] of chapter) expect(await getReferences(43, 11, verse, 'es')).toEqual(refs);
  });
});
