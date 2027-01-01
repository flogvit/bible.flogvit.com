// Which of the stories told on the walk (docs/claude/vandring.md) belongs to a page:
// the verses say it. Nobody chooses, so a new story on the walk is on its pages at once.

import { STOPS, type Place, type Stop } from './walk.ts';
import { TALES } from './walk-tales.ts';

/** A passage as the stories on `/historier` have it. */
export interface Span { bookId: number; startChapter: number; startVerse: number; endChapter: number; endVerse: number }

const TOLD = STOPS.map((stop) => ({ stop, places: stop.told.filter((place) => place !== null) })).filter(({ places }) => places.length > 0);

const isIn = ({ book, chapter, from, to }: Place, spans: readonly Span[]) =>
  spans.some((s) => s.bookId === book && (chapter > s.startChapter || (chapter === s.startChapter && to >= s.startVerse)) && (chapter < s.endChapter || (chapter === s.endChapter && from <= s.endVerse)));

/** The stories of which these verses are at least half, or a third where that is the heart of it: in the order of the walk. */
export function talesOf(spans: readonly Span[]): Stop[] {
  return TOLD.filter(({ stop, places }) => {
    const part = places.filter((place) => isIn(place, spans)).length;
    return part >= places.length / 2 || (part >= places.length / 3 && (part > 1 || (stop.verse !== null && isIn(stop.verse, spans))));
  }).map(({ stop }) => stop);
}

/** The verse of the stop is among these: the page is about the same thing, and not about a part of it. */
export const isHeartOf = (spans: readonly Span[], { verse }: Stop): boolean => verse !== null && isIn(verse, spans);

/** A chapter has the stories that are told from it, also one that goes on through several chapters. */
const byChapter = new Map<string, Stop[]>();
for (const { stop, places } of TOLD) {
  const counts = new Map<string, number>();
  for (const { book, chapter } of places) counts.set(`${book}.${chapter}`, (counts.get(`${book}.${chapter}`) ?? 0) + 1);
  for (const [key, count] of counts) if (count > 1 || count >= places.length / 3) byChapter.set(key, [...(byChapter.get(key) ?? []), stop]);
}
export const talesInChapter = (book: number, chapter: number): Stop[] => byChapter.get(`${book}.${chapter}`) ?? [];
export const CHAPTERS_WITH_TALES: ReadonlySet<string> = new Set(byChapter.keys());

/** How long it takes to see them, in seconds. */
export const taleSeconds = (stops: readonly Stop[]): number => stops.reduce((sum, { id }) => sum + TALES[id]!.beats.reduce((n, beat) => n + beat.lasts, 0), 0);
