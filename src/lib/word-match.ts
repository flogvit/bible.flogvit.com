// Where a query stands in a text (#360): at the start of a word, so «ånd» finds
// «Ånden» and not «hånd». Used by every search on the site and in MCP.

/** Scripts that write words together, or prefixes on to them: there the letters are what can be matched. */
const NO_WORD_START = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}]/u;

const NOT_WORD = /[^\p{L}\p{M}\p{N}]+/gu;
const likeEscape = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Whether the query is looked for at the start of a word. A query of signs alone is not. */
export const startsWord = (query: string) => /^[^\p{L}\p{N}]*[\p{L}\p{N}]/u.test(query) && !NO_WORD_START.test(query);

/** A JSON text as `wordIn()` has the database read it: everything but letters and digits is a space, `\n` too. */
export const spaced = (text: string): string => text.replace(/\\[a-z]|[^\p{L}\p{M}\p{N}]+/gu, ' ');

/** The words of a query. One letter finds nothing useful. */
export const queryWords = (query: string): string[] => query.split(/\s+/).filter((w) => w.length >= 2);

/**
 * A condition on `column` for one query, with its parameters. The first LIKE is
 * the cheap one and leaves few rows for the second, which reads the text with
 * everything but letters and digits as a space. LIKE, not REGEXP, because it
 * follows the collation: «jesus» finds «Jesús». A line break in JSON is written
 * `\n`, and its n is no letter of the word after it.
 */
export function wordIn(column: string, query: string): { where: string; params: string[] } {
  const { anywhere, words, text } = wordForms(column, query);
  if (!words) return { where: `${column} LIKE ?`, params: [anywhere] };
  return { where: `(${column} LIKE ? AND ${text} LIKE ?)`, params: [anywhere, `% ${words}%`] };
}

/** What `wordIn()` compares: the column with a space around every word, and the query as it is written there. */
export function wordForms(column: string, query: string): { anywhere: string; words: string | null; text: string } {
  return {
    anywhere: `%${likeEscape(query)}%`,
    words: startsWord(query) ? query.replace(NOT_WORD, ' ').trim() : null,
    text: `CONCAT(' ', REGEXP_REPLACE(${column}, '\\\\\\\\[a-z]|[^\\\\p{L}\\\\p{M}\\\\p{N}]+', ' '), ' ')`,
  };
}

/** Rows where every word of the query is in one of the columns. Null when the query has no words. */
export function everyWordIn(columns: string[], query: string): { where: string; params: string[] } | null {
  const words = queryWords(query);
  if (!words.length) return null;
  const parts = words.map((word) => columns.map((column) => wordIn(column, word)));
  return {
    where: parts.map((any) => `(${any.map((p) => p.where).join(' OR ')})`).join(' AND '),
    params: parts.flat().flatMap((p) => p.params),
  };
}

/** The same places in a text that is already read; `inside` also takes those inside another word. */
export function wordPattern(queries: string[], flags: string, inside = false): RegExp {
  const any = queries.map((q) => `${!inside && startsWord(q) && /^[\p{L}\p{N}]/u.test(q) ? '(?<![\\p{L}\\p{M}\\p{N}])' : ''}${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '[^\\p{L}\\p{M}\\p{N}]+')}`);
  return new RegExp(`(${any.join('|')})`, flags);
}
