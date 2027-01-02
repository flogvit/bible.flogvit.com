// Which cover a page has, and what is known about each of them
// (docs/claude/farge-og-omslag.md). A chapter has its own book's; the pages
// below have the one whose drawing says what the page is.

import { BOOK_WORDS } from './book-words.ts';
import { booksData } from './books-data.ts';
import coverVerses from './cover-verses.json' with { type: 'json' };

export const PAGE_BOOK = {
  persons: 13, // the family tree
  stories: 9, // the sling and Goliath's helmet
  timeline: 21, // a time for everything
  inside: 11, // the house with the two pillars
  themes: 48, // the nine fruits of the Spirit
  prophecies: 23, // the shoot from the stump
  parallels: 40, // the first Gospel
  churchYear: 26, // the wheel within the wheel
  numbers: 4, // Numbers
  statistics: 14, // the four hundred pomegranates
  confessions: 45, // «if you confess with your mouth», Rom 10:9
  words: 16, // the law read aloud and explained (Neh 8)
  search: 36, // searching Jerusalem with lamps
  translations: 44, // tongues of fire
  plans: 20, // the path at dawn
  readingMap: 15, // stone upon stone
  myVerses: 5, // the ten words
  manuscripts: 63, // paper and ink
  catalog: 55, // the books and the parchments
  offline: 32, // three days out of reach
  subscription: 40, // the treasure that lasts, Matt 6:20
  map: 6, // the land that is divided
  settings: 30, // the plumb line against the wall
  about: 35, // the watchman in his tower
  changes: 66, // «I am making all things new»
  assistants: 57, // the open door
  accessibility: 64, // two who are helped on their way
  contribute: 60, // living stones
  notFound: 42, // the sheep that went astray
} as const;

/** The book whose cover a period has. Between the testaments there is no book. */
export const PERIOD_BOOK: Record<string, number> = {
  creation: 1, patriarchs: 13, exodus: 2, conquest: 6, 'united-kingdom': 10, 'divided-kingdom': 12, exile: 27, return: 15, jesus: 43, 'early-church': 44,
};

/** The colours of the days of Holy Week: palms, gold of the temple, wine, the night. */
export const DAY_BOOK: Record<string, number> = { 'palm-sunday': 3, monday: 41, tuesday: 6, wednesday: 19, thursday: 24, friday: 62, saturday: 66, easter: 43 };

/** The colours of the five parts of the road the book came: the tents, the scrolls, the books written by hand, the first printed ones, and home. */
export const ROAD_BOOK: Record<string, number> = { told: 9, scrolls: 24, 'by-hand': 58, printed: 19, 'with-you': 2 };

/** What gives a cover and its colours: a book, or the time between the testaments, with a cover of its own (Num 24:17: the star that is seen, but not now). */
export type Cloth = number | 'between';
export const periodCover = (period: string): Cloth => PERIOD_BOOK[period] ?? DAY_BOOK[period] ?? ROAD_BOOK[period] ?? 'between';
/** The class with the colours (covers.css). */
export const clothClass = (cloth: Cloth) => (cloth === 'between' ? 'is-between' : `book-${cloth}`);

/** The verse a cover is drawn from, in osnb's numbering. `excerpt` is what it said when the drawing was made; test/book-covers.test.ts sees that it is still that verse. */
export const coverVerse = (book: number) => coverVerses[book - 1]!;

export const WORDS_A_MINUTE = 200;
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / WORDS_A_MINUTE));
export const bookMinutes = (book: number) => readingMinutes(BOOK_WORDS[book - 1]!);

const EVENING_MINUTES = 30;
const DAY_MS = 86_400_000;

/** Four books that can be read in an evening, others each day and far apart in the Bible. */
export function eveningBooks(date: string, count = 4): number[] {
  const short = booksData.map((b) => b.id).filter((id) => bookMinutes(id) < EVENING_MINUTES);
  const day = Date.parse(date) / DAY_MS;
  return Array.from({ length: count }, (_, i) => short[(day + i * Math.floor(short.length / count)) % short.length]!);
}

/** The book most of the verses are in; of equals the last one. */
export function mostIn(bookIds: Iterable<number>): number | null {
  const count = new Map<number, number>();
  for (const id of bookIds) count.set(id, (count.get(id) ?? 0) + 1);
  let best: number | null = null;
  for (const [id, n] of count) {
    const lead = best === null ? 1 : n - count.get(best)!;
    if (lead > 0 || (lead === 0 && id > best!)) best = id;
  }
  return best;
}
