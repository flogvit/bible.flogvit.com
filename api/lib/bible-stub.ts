/**
 * One stand-in for `src/lib/bible` that every test mocking it goes through.
 *
 * `mock.module` is shared by the whole `bun test api` run: the first file that
 * mocks a module fixes which names it exports, and a later file's mock only
 * replaces the values. When `verse-mapper.test.ts` (no `getAllBooks`) ran
 * before `verse-refs.test.ts`, `reference-parser.ts` failed to link with
 * «Export named 'getAllBooks' not found», so the gate was red depending on
 * the order bun picked. Every mock therefore exports the same names, and a
 * test gives only the behaviour it measures.
 */
import { booksData } from '../../src/lib/books-data';
import type { Book, Verse } from '../../src/lib/bible';

const books: Book[] = booksData.map((b) => ({ ...b, name: b.name_no })) as Book[];

export function bibleStub(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    getAllBooks: () => books,
    getBookById: (id: number) => books.find((b) => b.id === id),
    getBookUrlSlug: (b: { short_name: string }) => b.short_name.toLowerCase(),
    getVerse: (): Verse | undefined => undefined,
    getVerses: (): Verse[] => [],
    toUrlSlug: (s: string) => s,
    ...overrides,
  };
}
