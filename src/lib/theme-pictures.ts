// The picture of a theme: a drawing of its own (`#theme-<id>` in
// public/img/themes.svg) and the verse it is drawn from, which is one of the
// verses of the theme. The book of that verse gives the theme its colour.

import pictures from './theme-pictures.json' with { type: 'json' };
import { symbolsIn } from './chapter-pictures.ts';

export type ThemePicture = [book: number, chapter: number, verse: number, end?: number];

/** Null for a theme that is newer than the drawings. */
export const themePicture = (id: string): ThemePicture | null => (Object.hasOwn(pictures, id) ? ((pictures as unknown as Record<string, ThemePicture>)[id] ?? null) : null);

/** The drawing itself, to stand in the page: a few kilobytes, and there with the first paint. */
export const themeDrawing = (id: string): string => symbolsIn('themes').get(`theme-${id}`)?.inside ?? '';
