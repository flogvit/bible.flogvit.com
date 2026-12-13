/**
 * One stand-in for `src/lib/bible` that every API test mocks the module with.
 *
 * `bun test api` runs all test files in one process, and `mock.module` is
 * process-wide: the first file to mock a module fixes its export NAMES, and a
 * later `mock.module` can only change the values behind those names. When
 * verse-mapper.test.ts mocked it with `getVerses`/`getVerse`/`toUrlSlug` alone,
 * verse-refs.test.ts (which reaches `getAllBooks` through reference-parser)
 * failed with «Export named 'getAllBooks' not found», but only when the files
 * ran together, so each file was green on its own and the deploy gate was red.
 *
 * Every test passes its own behaviour as overrides; the names are always the
 * same set, so the order the files run in no longer matters.
 */
export function bibleStub(overrides: Record<string, unknown> = {}) {
  return {
    getAllBooks: () => [],
    getBookById: () => undefined,
    getBookUrlSlug: (b: { short_name: string }) => b.short_name.toLowerCase(),
    getVerses: () => [],
    getVerse: () => undefined,
    toUrlSlug: (s: string) => s,
    ...overrides,
  };
}
