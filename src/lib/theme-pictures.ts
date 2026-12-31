// The picture of a theme: a drawing of its own (`#theme-<id>` in
// public/img/themes.svg) and the verse it is drawn from, which is one of the
// verses of the theme. The book of that verse gives the theme its colour.

import pictures from './theme-pictures.json' with { type: 'json' };
import type { ThemeData } from './bible.ts';
import { symbolsIn } from './chapter-pictures.ts';
import { mostIn, PAGE_BOOK } from './covers.ts';

export type ThemePicture = [book: number, chapter: number, verse: number, end?: number];

/** Null for a theme that is newer than the drawings. */
export const themePicture = (id: string): ThemePicture | null => (Object.hasOwn(pictures, id) ? ((pictures as unknown as Record<string, ThemePicture>)[id] ?? null) : null);

/** The drawing itself, to stand in the page: a few kilobytes, and there with the first paint. */
export const themeDrawing = (id: string): string => symbolsIn('themes').get(`theme-${id}`)?.inside ?? '';

/** The sections of a theme; one in the old text format has a line per part, and no verses. */
const themeSections = (content: string) => {
  try {
    return (JSON.parse(content) as ThemeData).sections;
  } catch {
    return [];
  }
};

/** The book most of a theme's verses are in. */
export const themeBook = (content: string): number =>
  mostIn(themeSections(content).flatMap((s) => s.verses.flatMap((ref) => (ref.verses ?? [ref.verse]).map(() => ref.bookId)))) ?? PAGE_BOOK.themes;
