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

/**
 * A reading in several places as one label: «Jes 9,1–2; 9,6–7». Passages that
 * follow on from each other are one, and a book already named is not repeated.
 */
export function verseRefList(
  ranges: { book_id: number; chapter: number; verse_start: number; verse_end: number | null }[],
  lang = currentContentLanguage(),
): string {
  const joined: { book: number; chapter: number; start: number; end: number }[] = [];
  for (const r of ranges) {
    const end = r.verse_end ?? r.verse_start;
    const last = joined.at(-1);
    if (last && last.book === r.book_id && last.chapter === r.chapter && r.verse_start === last.end + 1) last.end = end;
    else joined.push({ book: r.book_id, chapter: r.chapter, start: r.verse_start, end });
  }
  return joined
    .map((r, i) =>
      joined[i - 1]?.book === r.book
        ? numbered('', r.chapter, r.start, r.end, lang).trim()
        : verseRefLabel(r.book, r.chapter, r.start, r.end, lang))
    .join('; ');
}

/** A passage that may run over several chapters, without the book: «1,1–2,3». */
export function verseSpan(
  { startChapter, startVerse, endChapter, endVerse }: { startChapter: number; startVerse: number; endChapter: number; endVerse: number },
  lang = currentContentLanguage(),
): string {
  if (startChapter === endChapter) return numbered('', startChapter, startVerse, endVerse, lang).trim();
  const mark = isNorwegian(lang) ? ',' : ':';
  return `${startChapter}${mark}${startVerse}–${endChapter}${mark}${endVerse}`;
}

function numbered(book: string, chapter: number, start: number | undefined, end: number | null | undefined, lang: string): string {
  const norwegian = isNorwegian(lang);
  if (!start) return `${book} ${chapter}`;
  const verses = end && end > start ? `${start}${norwegian ? '–' : '-'}${end}` : `${start}`;
  return `${book} ${chapter}${norwegian ? ',' : ':'}${verses}`;
}
