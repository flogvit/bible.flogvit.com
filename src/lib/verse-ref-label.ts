import { bookAbbrById, bookNameById } from './books-data.ts';
import { currentContentLanguage } from './lang.ts';

const isNorwegian = (lang: string) => lang === 'nb' || lang === 'nn';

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
  const abbr = bookAbbrById(bookId, lang);
  const book = isNorwegian(lang) ? abbr.replace(/^(\d)(?=\p{L})/u, '$1 ') : abbr;
  return numbered(book, chapter, start, end, lang);
}

/** The same with the whole name of the book: «Johannes 3,16», for a heading. */
export function verseRefName(
  bookId: number,
  chapter: number,
  start?: number,
  end?: number | null,
  lang = currentContentLanguage(),
): string {
  return numbered(bookNameById(bookId, lang), chapter, start, end, lang);
}

function numbered(book: string, chapter: number, start: number | undefined, end: number | null | undefined, lang: string): string {
  const norwegian = isNorwegian(lang);
  if (!start) return `${book} ${chapter}`;
  const verses = end && end > start ? `${start}${norwegian ? '–' : '-'}${end}` : `${start}`;
  return `${book} ${chapter}${norwegian ? ',' : ':'}${verses}`;
}
