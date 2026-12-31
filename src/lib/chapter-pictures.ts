// The picture of a chapter: which things stand in it, where, and the verse it
// leads to. What is chosen and how it is put together: scripts/chapter-pictures.ts.
// The browser reads the same lines when it shows many chapters at once
// (public/js/chapter-pictures.js).

import { readFileSync } from 'node:fs';
// @ts-expect-error — shared client module without types
import lines from '../../public/js/chapter-lines.js';

const LINES = lines as Record<number, string[]>;

export type Placed = [thing: string, x: number, y: number, width: number, height: number];
export interface ChapterPicture {
  /** From the back to the front. */
  things: Placed[];
  /** The verse the thing stands in. */
  verse: number;
}

/** Null for the chapter the cover of the book is drawn from, and for one that does not exist. */
export function chapterPicture(book: number, chapter: number): ChapterPicture | null {
  const line = LINES[book]?.[chapter - 1];
  if (!line) return null;
  const parts = line.split(';');
  const verse = Number(parts.pop());
  const things = parts.map((part) => {
    const [thing, ...box] = part.split(' ');
    return [thing!, ...box.map(Number)] as Placed;
  });
  return { things, verse };
}

export interface Drawing {
  box: [x: number, y: number, width: number, height: number];
  inside: string;
}

const files = new Map<string, Map<string, Drawing>>();

/** The symbols in a file in public/img as they are drawn, read once. */
export function symbolsIn(name: 'things' | 'themes' | 'answers'): Map<string, Drawing> {
  let drawings = files.get(name);
  if (!drawings) {
    const file = readFileSync(new URL(`../../public/img/${name}.svg`, import.meta.url), 'utf8');
    drawings = new Map(
      [...file.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)"[^>]*>(.*?)<\/symbol>/gs)].map(([, id, box, inside]) => [
        id!,
        { box: box!.split(' ').map(Number) as Drawing['box'], inside: inside! },
      ]),
    );
    files.set(name, drawings);
  }
  return drawings;
}
export const drawn = () => symbolsIn('things');

const round = (n: number) => Math.round(n * 100) / 100;

/** A viewBox with the things in the middle, `ratio` times as wide as it is high. */
export function pictureBox({ things }: ChapterPicture, ratio: number): string {
  const [left, top] = [Math.min(...things.map(([, x]) => x)), Math.min(...things.map(([, , y]) => y))];
  const [right, bottom] = [Math.max(...things.map(([, x, , width]) => x + width)), Math.max(...things.map(([, , y, , height]) => y + height))];
  const height = 1.3 * Math.max(bottom - top, (right - left) / ratio);
  return [(left + right - height * ratio) / 2, (top + bottom - height) / 2, height * ratio, height].map(round).join(' ');
}

/** The picture as SVG, to stand in the page itself: half a kilobyte, and there with the first paint. */
export function pictureSvg({ things }: ChapterPicture): string {
  return things
    .map(([thing, x, y, width]) => {
      const it = drawn().get(thing);
      if (!it) return '';
      const [bx, by, bw] = it.box;
      const scale = width / bw;
      return `<g transform="translate(${round(x - bx * scale)} ${round(y - by * scale)}) scale(${round(scale)})">${it.inside}</g>`;
    })
    .join('');
}
