// What fits in the time the reader has (#573): on from where they stopped, or something that
// is whole. Never longer than the time, counted as everywhere else (readingMinutes).

import { bookName, booksData, getBookInfoById } from './books-data.ts';
import { getAllStories, hasStoriesIn, type StoryData, type StoryReference } from './bible.ts';
import { remembered } from './content-cache.ts';
import { readingMinutes, WORDS_A_MINUTE } from './covers.ts';
import { tCtx } from './i18n.ts';
import { currentContentLanguage } from './lang.ts';
import { PSALMS_TOLD, talesInChapter } from './tale-links.ts';
import { toUrlSlug } from './url-utils.ts';
import { verseCounts } from './verse-counts.ts';
import { verseRefMarks, verseRefName } from './verse-ref-label.ts';
import { VERSE_WORDS } from './verse-words.ts';
import { minutesToWatch, walkWords } from './walk-words.ts';

/** What the reader can choose between. */
export const TIMES = [5, 10, 20, 30] as const;

export interface Place { bookId: number; chapter: number; start?: number; end?: number }
export interface Reading { label: string; path: string; minutes: number }

const words = Buffer.from(VERSE_WORDS, 'base64');
/** Where a chapter begins in `words`. */
const begins = new Map<string, number>();
{
  let at = 0;
  for (const { id } of booksData) verseCounts[id]!.forEach((n, i) => (begins.set(`${id}-${i + 1}`, at), (at += n)));
}
const versesIn = (bookId: number, chapter: number) => verseCounts[bookId]?.[chapter - 1] ?? 0;

export function wordsIn({ bookId, chapter, start = 1, end }: Place): number {
  const at = begins.get(`${bookId}-${chapter}`);
  if (at === undefined) return 0;
  return words.subarray(at + start - 1, at + Math.min(end ?? Infinity, versesIn(bookId, chapter))).reduce((sum, n) => sum + n, 0);
}

const pathOf = ({ bookId, chapter, start, end }: Place) =>
  `/${toUrlSlug(getBookInfoById(bookId)!.short_name)}/${chapter}${start ? `#v${start}${end && end > start ? `-${end}` : ''}` : ''}`;

/** The first place from here on that is there: after the last chapter comes the next book, and after Revelation, Genesis. */
export function placeFrom({ bookId, chapter, start = 1 }: Place): Required<Omit<Place, 'end'>> {
  if (versesIn(bookId, chapter) >= start) return { bookId, chapter, start };
  if (versesIn(bookId, chapter + 1)) return { bookId, chapter: chapter + 1, start: 1 };
  return { bookId: bookId >= 66 ? 1 : bookId + 1, chapter: 1, start: 1 };
}

/** On from a place: the rest of its chapter and the whole chapters after it in the book, or so many verses as there is time for. */
export function readOn(from: Place, minutes: number): Reading {
  // Where they stopped is the first verse that was seen: with this few left, the chapter is read.
  const left = versesIn(from.bookId, from.chapter) - (from.start ?? 1);
  if ((from.start ?? 1) > 1 && left < 3) return readOn({ bookId: from.bookId, chapter: from.chapter + 1 }, minutes);
  const budget = minutes * WORDS_A_MINUTE;
  const { bookId, chapter, start } = placeFrom(from);
  const last = versesIn(bookId, chapter);
  const at = start > 1 ? start : undefined;
  let total = wordsIn({ bookId, chapter, start });

  if (total > budget) {
    let end = start;
    total = wordsIn({ bookId, chapter, start, end });
    for (;;) {
      const next = wordsIn({ bookId, chapter, start: end + 1, end: end + 1 });
      if (end === last || total + next > budget) break;
      total += next;
      end++;
    }
    return { label: verseRefName(bookId, chapter, start, end), path: pathOf({ bookId, chapter, start, end }), minutes: readingMinutes(total) };
  }

  let to = chapter;
  for (;;) {
    const next = wordsIn({ bookId, chapter: to + 1 });
    if (!next || total + next > budget) break;
    total += next;
    to++;
  }
  const first = at ? verseRefName(bookId, chapter, at, last) : `${bookName(getBookInfoById(bookId)!)} ${chapter}`;
  const [, dash] = verseRefMarks();
  // «John 3:16–36, 4–5», «John 3–5»
  const rest = to === chapter ? '' : at ? `, ${to === chapter + 1 ? to : `${chapter + 1}${dash}${to}`}` : `${dash}${to}`;
  return { label: first + rest, path: pathOf({ bookId, chapter, ...(at && { start: at, end: last }) }), minutes: readingMinutes(total) };
}

/** The minutes of today's reading in a plan. */
export const minutesOf = (places: Place[]) => readingMinutes(places.reduce((sum, p) => sum + wordsIn(p), 0));
export const fits = (places: Place[], minutes: number) => places.reduce((sum, p) => sum + wordsIn(p), 0) <= minutes * WORDS_A_MINUTE;

function wordsOfStory({ bookId, startChapter, startVerse, endChapter, endVerse }: StoryReference): number {
  let sum = 0;
  for (let ch = startChapter; ch <= endChapter; ch++) {
    sum += wordsIn({ bookId, chapter: ch, start: ch === startChapter ? startVerse : 1, end: ch === endChapter ? endVerse : undefined });
  }
  return sum;
}

type Whole = { label: string; path: string; words: number };

/** Laws, lists and prophecies are not what one with five minutes to spare is given. */
const TOLD = new Set(['skapelsen', 'patriarkene', 'dommerne', 'jesus-liv', 'jesu-lignelser', 'jesu-mirakler', 'jesu-lidelse', 'urkirken']);

/** Everything that is whole in itself: the short books, the psalms, and the stories where the language has them. */
async function wholes(): Promise<Whole[]> {
  const lang = currentContentLanguage();
  return remembered(`time-to-read/${lang}`, async () => {
    const books = booksData.map((b) => ({
      label: bookName(b),
      path: pathOf({ bookId: b.id, chapter: 1 }),
      words: Array.from({ length: b.chapters }, (_, i) => wordsIn({ bookId: b.id, chapter: i + 1 })).reduce((a, n) => a + n, 0),
    }));
    const psalms = Array.from({ length: 150 }, (_, i) => ({
      label: `${bookName(getBookInfoById(19)!)} ${i + 1}`,
      path: pathOf({ bookId: 19, chapter: i + 1 }),
      words: wordsIn({ bookId: 19, chapter: i + 1 }),
    }));
    const stories = (await hasStoriesIn(lang)) ? await getAllStories(lang) : [];
    return [
      ...books,
      ...psalms,
      ...stories.filter((s) => TOLD.has(s.category)).map((s) => ({
        label: s.title,
        path: `/historier/${s.slug}`,
        words: (JSON.parse(s.content) as StoryData).references.reduce((sum, ref) => sum + wordsOfStory(ref), 0),
      })),
    ];
  });
}

/** Something whole that takes most of the time. The next `nr` gives another one. */
export async function readWhole(minutes: number, nr: number): Promise<Reading> {
  const most = minutes * WORDS_A_MINUTE;
  const those = (await wholes()).filter((w) => w.words <= most && w.words >= most * 0.55);
  // A step that has nothing in common with the length goes through all of them, and far between.
  let step = Math.floor(those.length * 0.618) || 1;
  while (gcd(step, those.length) !== 1) step++;
  const chosen = those[(((nr * step) % those.length) + those.length) % those.length]!;
  return { label: chosen.label, path: chosen.path, minutes: readingMinutes(chosen.words) };
}
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const PSALMS = [...PSALMS_TOLD].sort((a, b) => a - b);

/** A psalm to watch, which takes less than five minutes. The next `nr` gives another one, and all of them come before one comes again. */
export async function psalmToWatch(nr: number): Promise<Reading> {
  const t = tCtx();
  const psalm = PSALMS[(nr * 5) % PSALMS.length]!;
  const { stops } = await walkWords(t, talesInChapter(19, psalm));
  return { label: t('walk.psalm', { n: psalm }), path: `${pathOf({ bookId: 19, chapter: psalm })}#se`, minutes: minutesToWatch(stops) };
}
