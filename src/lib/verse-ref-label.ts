import { bookAbbrById, bookNameById } from './books-data.ts';
import { currentContentLanguage } from './lang.ts';

const isNorwegian = (lang: string) => lang === 'nb' || lang === 'nn';
/** Norwegian and German write a comma between chapter and verse. */
const withComma = (lang: string) => isNorwegian(lang) || lang === 'de';

/**
 * How a verse reference is WRITTEN, everywhere (#330): «Joh 3,16–18» and
 * «1 Mos 1,1» in Norwegian and German, «John 3:16-18» in the other languages. The same page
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
  return numbered(verseRefBook(bookId, lang), chapter, start, end, lang);
}

/** What stands between chapter and verse, and between two verses: «3,16–18» and «3:16-18». */
export const verseRefMarks = (lang = currentContentLanguage()) => (withComma(lang) ? [',', '–'] : [':', '-']) as [mark: string, dash: string];

/** The book in such a label: «1 Mos». */
export function verseRefBook(bookId: number, lang = currentContentLanguage()): string {
  const abbr = bookAbbrById(bookId, lang);
  return isNorwegian(lang) ? abbr.replace(/^(\d)(?=\p{L})/u, '$1 ') : abbr;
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

/** Verses of one chapter that need not follow on: «1 Joh 4,8.16» and «1 John 4:8, 16». */
export function verseListLabel(bookId: number, chapter: number, verses: number[], lang = currentContentLanguage()): string {
  const [mark, dash] = verseRefMarks(lang);
  const runs: [number, number][] = [];
  for (const v of verses) {
    const last = runs.at(-1);
    if (last && last[1] + 1 === v) last[1] = v;
    else runs.push([v, v]);
  }
  const parts = runs.map(([from, to]) => (to > from ? `${from}${dash}${to}` : `${from}`));
  return `${verseRefBook(bookId, lang)} ${chapter}${mark}${parts.join(withComma(lang) ? '.' : ', ')}`;
}

/** A passage that may run over several chapters, without the book: «1,1–2,3». */
export function verseSpan(
  { startChapter, startVerse, endChapter, endVerse }: { startChapter: number; startVerse: number; endChapter: number; endVerse: number },
  lang = currentContentLanguage(),
): string {
  if (startChapter === endChapter) return numbered('', startChapter, startVerse, endVerse, lang).trim();
  const mark = withComma(lang) ? ',' : ':';
  return `${startChapter}${mark}${startVerse}–${endChapter}${mark}${endVerse}`;
}

function numbered(book: string, chapter: number, start: number | undefined, end: number | null | undefined, lang: string): string {
  if (!start) return `${book} ${chapter}`;
  const [mark, dash] = verseRefMarks(lang);
  return `${book} ${chapter}${mark}${end && end > start ? `${start}${dash}${end}` : start}`;
}
