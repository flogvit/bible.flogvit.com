// Verses as running text (#348): which verses a list of references gives, put
// together where they follow on, and read with one query per chapter. What is
// not in the edition is left out, so a page never promises a text it lacks.

import { defaultBibleForLanguage, type VerseRef } from './bible.ts';
import { getSql } from './db.ts';

export interface PassageVerse {
  chapter: number;
  verse: number;
  text: string;
}

export interface Passage {
  bookId: number;
  verses: PassageVerse[];
}

const numbersOf = (ref: VerseRef) => ref.verses ?? (ref.verse ? [ref.verse] : []);

/** Every verse of a chapter in the edition of the language, once per page. */
export async function chapterReader(): Promise<(bookId: number, chapter: number) => Promise<PassageVerse[]>> {
  const bible = await defaultBibleForLanguage();
  const read = new Map<string, Promise<PassageVerse[]>>();
  return (bookId, chapter) => {
    const key = `${bookId}-${chapter}`;
    if (!read.has(key)) {
      read.set(
        key,
        // The hint: without it MySQL reads the whole edition (#332, CHAPTER_VERSES_SQL).
        getSql()`SELECT /*+ INDEX(verses uq_verses) */ chapter, verse, text FROM verses WHERE book_id = ${bookId} AND chapter = ${chapter} AND bible = ${bible} ORDER BY verse` as Promise<PassageVerse[]>,
      );
    }
    return read.get(key)!;
  };
}
type Reader = Awaited<ReturnType<typeof chapterReader>>;

/** The passages of a list of references. A reference that begins where the one before ended continues it. */
export async function passages(refs: VerseRef[], read?: Reader): Promise<Passage[]> {
  read ??= await chapterReader();
  const out: Passage[] = [];
  for (const ref of refs) {
    const wanted = new Set(numbersOf(ref));
    const verses = (await read(ref.bookId, ref.chapter)).filter((v) => wanted.has(v.verse));
    const [first] = verses;
    if (!first) continue;
    const before = out.at(-1);
    const last = before?.verses.at(-1);
    if (before && last && before.bookId === ref.bookId && last.chapter === first.chapter && last.verse + 1 === first.verse) before.verses.push(...verses);
    else out.push({ bookId: ref.bookId, verses });
  }
  return out;
}

/** A passage from one verse to another, over as many chapters as it takes. */
export async function passageSpan(
  bookId: number,
  { startChapter, startVerse, endChapter, endVerse }: { startChapter: number; startVerse: number; endChapter: number; endVerse: number },
  read?: Reader,
): Promise<PassageVerse[]> {
  read ??= await chapterReader();
  const out: PassageVerse[] = [];
  for (let chapter = startChapter; chapter <= endChapter; chapter++) {
    for (const v of await read(bookId, chapter)) {
      if ((chapter > startChapter || v.verse >= startVerse) && (chapter < endChapter || v.verse <= endVerse)) out.push(v);
    }
  }
  return out;
}
