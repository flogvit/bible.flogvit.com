// The films from FLOGVIT.video, and the games made of them on FLOGVIT.games, on the
// chapters, verses and stories they tell (#402).
//
// Both read one public index that bibel-video publishes to media.flogvit.com/video/;
// bibel reads it too, through media-index.ts. A film has a language entry for each
// language it is spoken in, and an entry with a `game` can be played.
//
// What a film tells is written in its reference, «1 Mosebok 7,1–8,22; 9,8–17». The
// Norwegian ones are in osnb numbering, which is bibel's own, so they are read first.

import type { Locale } from './i18n.ts';
import { MediaIndex, chapterMarks } from './media-index.ts';

const DEFAULT_INDEX_URL = 'https://media.flogvit.com/video/index.json';
const VIDEO_SITE = 'https://video.flogvit.com';
const GAMES_SITE = 'https://games.flogvit.com';

export interface FilmSpan {
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
}

export interface FilmLanguage {
  title: string;
  ref: string;
  minutes: number;
  /** Absolute; '' without one. */
  poster: string;
  game: boolean;
}

export interface IndexFilm {
  id: string;
  bookId: number;
  spans: FilmSpan[];
  languages: Record<string, FilmLanguage>;
}

export interface FilmIndex {
  films: IndexFilm[];
}

/** A film as a page shows it: in the language this reader gets it in. */
export interface Film extends Omit<FilmLanguage, 'game'> {
  lang: string;
  watch: string;
  /** Null when there is no game of it for this reader. */
  play: string | null;
}

/** «7,1–8,22; 9,8–17» or «7:1–8:22; 9:8–17» at the end of a reference. Null when it is not one. */
export function spansOf(ref: string): FilmSpan[] | null {
  const numbers = /\d+[,:]\d.*$/.exec(ref)?.[0];
  if (!numbers) return null;
  const spans: FilmSpan[] = [];
  for (const part of numbers.split(';')) {
    const m = /^\s*(\d+)[,:](\d+)(?:[–-](?:(\d+)[,:])?(\d+))?\s*$/.exec(part);
    if (!m) return null;
    const startChapter = Number(m[1]);
    const startVerse = Number(m[2]);
    spans.push({ startChapter, startVerse, endChapter: Number(m[3] ?? startChapter), endVerse: Number(m[4] ?? startVerse) });
  }
  return spans;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Only what a page reads. One bad entry is dropped, and never takes a page or the other films with it. */
function readFilms(raw: unknown, url: string): FilmIndex | null {
  const list = isRecord(raw) ? raw.films : null;
  if (!Array.isArray(list)) return null;
  const films = list.flatMap((f): IndexFilm[] => {
    if (!isRecord(f) || typeof f.id !== 'string' || typeof f.book !== 'number' || !isRecord(f.languages)) return [];
    const languages: Record<string, FilmLanguage> = {};
    for (const [lang, v] of Object.entries(f.languages)) {
      if (!isRecord(v) || typeof v.title !== 'string' || typeof v.ref !== 'string') continue;
      languages[lang] = {
        title: v.title,
        ref: v.ref,
        minutes: Math.max(1, Math.round((Number(v.seconds) || 0) / 60)),
        poster: typeof v.poster === 'string' ? new URL(v.poster, url).href : '',
        game: typeof v.game === 'string',
      };
    }
    const told = languages.nb ?? languages.nn ?? Object.values(languages)[0];
    const spans = told && spansOf(told.ref);
    return spans ? [{ id: f.id, bookId: f.book, spans, languages }] : [];
  });
  return { films };
}

/** `VIDEO_INDEX_URL=` (empty) turns the films off; unset is FLOGVIT.video's own index. */
const index = new MediaIndex<FilmIndex>({
  name: 'films',
  url: () => process.env.VIDEO_INDEX_URL ?? DEFAULT_INDEX_URL,
  read: readFilms,
});

export const filmIndex = () => index.get();
export const resetFilmIndex = () => index.reset();

/** The languages a reader gets a film in, best first. A film in none of them is not shown. */
function spokenTo(locale: Locale): string[] {
  if (locale === 'nb') return ['nb', 'nn', 'en'];
  if (locale === 'nn') return ['nn', 'nb', 'en'];
  return [locale, 'en'];
}

function forReader(films: IndexFilm[], locale: Locale): Film[] {
  return films.flatMap((film) => {
    const chain = spokenTo(locale);
    const lang = chain.find((l) => film.languages[l]);
    if (!lang) return [];
    const { game: _game, ...spoken } = film.languages[lang]!;
    const path = `/${locale}/${encodeURIComponent(film.id)}/`;
    return [{
      ...spoken,
      lang,
      // The site plays the page's language unless it is told another one.
      watch: `${VIDEO_SITE}${path}${lang === locale ? '' : `?speech=${lang}`}`,
      play: chain.some((l) => film.languages[l]?.game) ? `${GAMES_SITE}${path}` : null,
    }];
  });
}

const at = (chapter: number, verse: number) => chapter * 1000 + verse;

const tells = (film: IndexFilm, bookId: number, span: FilmSpan) =>
  film.bookId === bookId &&
  film.spans.some(
    (s) => at(s.startChapter, s.startVerse) <= at(span.endChapter, span.endVerse) && at(span.startChapter, span.startVerse) <= at(s.endChapter, s.endVerse),
  );

/** From `verse`, or from the first verse of the chapter to the last. */
const spanIn = (chapter: number, verse?: number): FilmSpan => ({
  startChapter: chapter, startVerse: verse ?? 0, endChapter: chapter, endVerse: verse ?? 999,
});

const inChapter = (value: FilmIndex, bookId: number, chapter: number) => value.films.filter((f) => tells(f, bookId, spanIn(chapter)));

/** The films that tell something of these chapters, or — with a verse — that verse. */
export function filmsForPassage(value: FilmIndex | null, locale: Locale, bookId: number, chapters: number[], verse?: number): Film[] {
  return forReader((value?.films ?? []).filter((f) => chapters.some((ch) => tells(f, bookId, spanIn(ch, verse)))), locale);
}

/** The films that tell a part of the story. */
export function filmsForStory(value: FilmIndex | null, locale: Locale, references: (FilmSpan & { bookId: number })[]): Film[] {
  return forReader((value?.films ?? []).filter((f) => references.some((r) => tells(f, r.bookId, r))), locale);
}

/** Which films a chapter page shows now, for chapter-pages.ts. */
export const filmsMark = chapterMarks(index, inChapter);
