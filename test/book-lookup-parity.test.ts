// A reference means the same book whichever way it goes (#124).
//
// `parseReference()` (search, ⌘K) and `parseStandardRef()` (/tekst, /api/verses,
// references in text) had a copy each of the lookup, against a source each: the
// `books` table and `books-data.ts`. The two spell some keys differently, and
// only the first learned the names the page shows (#331). The guard asks both
// parsers for every name there is, in the reader's language.

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { Hono } from 'hono';
import { contextStorage } from 'hono/context-storage';
import { createApp } from '../src/app.ts';
import { bookAliases } from '../src/lib/book-aliases.ts';
import { getAllBooks, initBooks } from '../src/lib/bible.ts';
import { bookAbbr, bookName, booksData } from '../src/lib/books-data.ts';
import { LOCALES, type Locale } from '../src/lib/i18n.ts';
import { localeToContentLanguage } from '../src/lib/lang.ts';
import { getBookSuggestions, parseReference } from '../src/lib/reference-parser.ts';
import { parseStandardRef } from '../src/lib/standard-ref-parser.ts';
import { InlineRefs } from '../src/views/inline-refs.tsx';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

beforeAll(async () => {
  await initBooks();
});

/** Runs `fn` as a request from a reader on `locale`. */
async function as<T>(locale: Locale, fn: () => T): Promise<T> {
  let result: T;
  const app = new Hono<{ Variables: { locale: string } }>();
  app.use(contextStorage());
  app.get('/', (c) => {
    c.set('locale', locale);
    result = fn();
    return c.body(null);
  });
  expect((await app.request('/')).status).toBe(200);
  return result!;
}

/** The book each parser finds for the name, as a reference with a verse. */
const bothWays = (name: string) => ({
  search: parseReference(`${name} 1,1`).reference?.book.id,
  text: parseStandardRef(`${name} 1,1`)[0]?.bookId,
});

/** The names, with the book each must give, that do not give it in both parsers. */
const misses = (names: [string, number][]) =>
  names
    .map(([name, id]) => ({ name, id, ...bothWays(name) }))
    .filter((r) => r.search !== r.id || r.text !== r.id);

/**
 * French shortens Haggai to «Ag», which the site has always read as Acts
 * (`book-aliases.ts`). Both parsers must still agree on it.
 */
const ACTS = 44;
const shownNames = (locale: Locale): [string, number][] => {
  const lang = localeToContentLanguage(locale);
  return booksData.flatMap((b): [string, number][] => [
    [bookName(b, lang), b.id],
    [bookAbbr(b, lang), locale === 'fr' && bookAbbr(b, lang) === 'Ag' ? ACTS : b.id],
  ]);
};

describe('both parsers find the same book', () => {
  for (const locale of LOCALES) {
    test(`${locale}: every name and abbreviation the page shows`, async () => {
      expect(await as(locale, () => misses(shownNames(locale)))).toEqual([]);
    });

    test(`${locale}: every alias and Norwegian key, as spelled in the code and in the table`, async () => {
      const keys: [string, number][] = [
        ...Object.entries(bookAliases),
        ...booksData.flatMap((b): [string, number][] => [[b.name_no, b.id], [b.short_name, b.id]]),
        ...getAllBooks().flatMap((b): [string, number][] => [[b.name_no, b.id], [b.short_name, b.id]]),
      ];
      expect(await as(locale, () => misses(keys))).toEqual([]);
    });
  }

  test('dots, spaces, accents and case do not matter', async () => {
    const spellings: [string, number][] = [['1. Könige', 11], ['1 konige', 11], ['1Könige', 11], ['HIOB', 18], ['Röm.', 45]];
    expect(await as('de', () => misses(spellings))).toEqual([]);
  });

  test('an unknown name gives no book, and no name is borrowed from another language', async () => {
    // «Is» is Isaiah in Spanish; «Is 40 days enough?» is an English sentence.
    for (const name of ['Foo', 'constructor', 'Is', 'Hiob']) {
      expect(await as('en', () => bothWays(name))).toEqual({ search: undefined, text: undefined });
    }
  });

  test('one text never means two books: /api/verses is cached without the language', () => {
    const books = new Map<string, Set<number>>();
    for (const [name, id] of LOCALES.flatMap(shownNames)) {
      const key = name.toLowerCase();
      books.set(key, (books.get(key) ?? new Set()).add(id));
    }
    expect([...books].filter(([, ids]) => ids.size > 1)).toEqual([]);
  });
});

describe('where the reader meets it', () => {
  test('Joel 4 is a chapter in both', async () => {
    expect(await as('nb', () => parseReference('Joel 4,1').reference?.chapter)).toBe(4);
    expect(await as('nb', () => parseStandardRef('Joel 4,1')[0]?.chapter)).toBe(4);
  });

  test('a suggestion knows the name the site shows, not only the one in the table', async () => {
    expect(await as('nb', () => getBookSuggestions('1. korintern').map((s) => s.book.id))).toEqual([46]);
  });

  test('/api/reference and /api/verses answer with the same book in German', async () => {
    const app = createApp();
    const ref = encodeURIComponent('Hiob 3,4');
    const reference = (await (await app.request(`/api/reference?q=${ref}&lang=de`)).json()) as {
      reference: { book: Record<string, unknown> };
    };
    const verses = (await (await app.request(`/api/verses?ref=${ref}&lang=de`)).json()) as { verse: { book_id: number } }[];
    expect(verses.map((v) => v.verse.book_id)).toEqual([18]);
    // The row from the table, as before: `name` is not in `books-data.ts`.
    expect(reference.reference.book).toMatchObject({ id: 18, name: 'Job', name_no: 'Job', short_name: 'Job' });
  });

  test('a reference in running text is a link in the reader’s language, with the Norwegian key in it', async () => {
    const html = (locale: Locale, text: string) => as(locale, () => String(InlineRefs({ text })));
    expect(await html('de', 'Siehe Hiob 3,4.')).toContain('data-ref="Job 3,4"');
    expect(await html('en', 'Is 40 days enough?')).not.toContain('<a');
  });
});
