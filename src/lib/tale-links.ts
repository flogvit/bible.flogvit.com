// Which of the stories told on the walk, and beside it (docs/claude/vandring.md), belongs to a
// page: the verses say it. Nobody chooses, so a new story is on its pages at once.

import { BESIDE, bookOf, heartIn, STOPS, type Place, type Stop } from './walk.ts';
import { TALES } from './walk-tales.ts';

/** A passage as the stories on `/historier` have it. */
export interface Span { bookId: number; startChapter: number; startVerse: number; endChapter: number; endVerse: number }

/** Every telling of every story: one that is in three gospels is here three times, with the verses of each. */
const TOLD = [...STOPS, ...BESIDE].flatMap((stop) => stop.tellings.map((told) => {
  const places = told.filter((place) => place !== null);
  return { stop: { ...stop, told, verse: heartIn(stop, bookOf(told)) }, places };
})).filter(({ places }) => places.length > 0);

/** Which of these a verse is in, and how far into it; nothing where it is in none. */
function where({ book, chapter, from, to }: Place, spans: readonly Span[]): number | null {
  const i = spans.findIndex((s) => s.bookId === book && (chapter > s.startChapter || (chapter === s.startChapter && to >= s.startVerse)) && (chapter < s.endChapter || (chapter === s.endChapter && from <= s.endVerse)));
  return i < 0 ? null : i * 1e6 + chapter * 1e3 + from;
}
const isIn = (place: Place | null, spans: readonly Span[]) => place !== null && where(place, spans) !== null;

/** One of each story, as it is told here, in the order of the text. */
function inOrder(found: { stop: Stop; part: number; from: number }[]): Stop[] {
  const best = new Map<string, (typeof found)[number]>();
  for (const one of found) if (one.part > (best.get(one.stop.id)?.part ?? 0)) best.set(one.stop.id, one);
  return [...best.values()].sort((a, b) => a.from - b.from).map(({ stop }) => stop);
}

/** The stories of which these verses are at least half, or a third where that is the heart of it. */
export function talesOf(spans: readonly Span[]): Stop[] {
  return inOrder(TOLD.flatMap(({ stop, places }) => {
    const here = places.map((place) => where(place, spans)).filter((at) => at !== null);
    const part = here.length / places.length;
    return part >= 1 / 2 || (part >= 1 / 3 && (here.length > 1 || isIn(stop.verse, spans))) ? [{ stop, part, from: Math.min(...here) }] : [];
  }));
}

/** The verse of the stop is among these: the page is about the same thing, and not about a part of it. */
export const isHeartOf = (spans: readonly Span[], { verse }: Stop): boolean => isIn(verse, spans);

/** A chapter has the stories that are told from it, also one that goes on through several chapters. */
const byChapter = new Map<string, Stop[]>();
for (const key of new Set(TOLD.flatMap(({ places }) => places.map(({ book, chapter }) => `${book}.${chapter}`)))) {
  const its = inOrder(TOLD.flatMap(({ stop, places }) => {
    const here = places.filter(({ book, chapter }) => `${book}.${chapter}` === key);
    return here.length > 1 || here.length >= places.length / 3 ? [{ stop, part: here.length / places.length, from: Math.min(...here.map(({ from }) => from)) }] : [];
  }));
  if (its.length) byChapter.set(key, its);
}
export const talesInChapter = (book: number, chapter: number): Stop[] => byChapter.get(`${book}.${chapter}`) ?? [];
export const CHAPTERS_WITH_TALES: ReadonlySet<string> = new Set(byChapter.keys());

/** How long it takes to see them, in seconds. */
export const taleSeconds = (stops: readonly Stop[]): number => stops.reduce((sum, { id }) => sum + TALES[id]!.beats.reduce((n, beat) => n + beat.lasts, 0), 0);
