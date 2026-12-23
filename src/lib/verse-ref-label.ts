import { bookAbbrById } from './books-data.ts';
import { currentContentLanguage } from './lang.ts';

const NORWEGIAN = new Set(['nb', 'nn']);

/**
 * How a verse reference is WRITTEN, everywhere (#330): «Joh 3,16–18» and
 * «1 Mos 1,1» in Norwegian, «John 3:16-18» in the other languages. The same page
 * used to say «Johannes 3,1-21» and «Joh 3:1».
 *
 * Only the label. The address comes from `verseUrl()`.
 */
export function verseRefLabel(
  bookId: number,
  chapter: number,
  start?: number,
  end?: number | null,
  lang = currentContentLanguage(),
): string {
  const norwegian = NORWEGIAN.has(lang);
  const abbr = bookAbbrById(bookId, lang);
  const book = norwegian ? abbr.replace(/^(\d)(?=\p{L})/u, '$1 ') : abbr;
  if (!start) return `${book} ${chapter}`;
  const verses = end && end > start ? `${start}${norwegian ? '–' : '-'}${end}` : `${start}`;
  return `${book} ${chapter}${norwegian ? ',' : ':'}${verses}`;
}
