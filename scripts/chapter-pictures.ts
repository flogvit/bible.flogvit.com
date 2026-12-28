// bun scripts/chapter-pictures.ts [out.js]
//
// Writes public/js/chapter-lines.js: which things the picture of every chapter is
// put together from, and where each of them stands on a square of 72. What is in
// the pictures is chosen by hand in chapter-pictures.txt; the drawings are the
// symbols in public/img/things.svg.
//
// The thing the picture is about stands to the right and as large as there is
// room for. What is beside it is smaller, lower and in front, so it looks nearer.

import { readFileSync } from 'node:fs';

type Box = readonly [x: number, y: number, width: number, height: number];
type Placed = readonly [thing: string, ...Box];

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const rows = (text: string) => text.split('\n').filter((row) => row.trim() && !row.startsWith('#'));

const boxes = new Map<string, Box>(
  [...read('../public/img/things.svg').matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)"/g)].map(([, id, box]) => [id!, box!.split(' ').map(Number) as unknown as Box]),
);
const boxOf = (thing: string): Box => {
  const box = boxes.get(thing);
  if (!box) throw new Error(`There is no drawing of «${thing}» in public/img/things.svg`);
  return box;
};
const isWide = (thing: string) => boxOf(thing)[2] / boxOf(thing)[3] > 1.45;

/** The things that hang in the air. */
const floating = new Set(rows(read('chapter-pictures-words.txt')).flatMap((row) => /^(\S+)~ /.exec(row)?.[1] ?? []));

type Side = 'left' | 'middle' | 'right';

/**
 * A thing as large as the room lets it be, and no larger than `most`. What
 * stands, stands on the floor of the room; what hangs, hangs in the middle of it.
 */
function place(thing: string, [left, right]: [number, number], [top, floor]: [number, number], most: number, side: Side = 'middle'): Placed {
  const [, , w, h] = boxOf(thing);
  const scale = Math.min((right - left) / w, (floor - top) / h, most);
  const width = w * scale;
  const height = h * scale;
  const x = side === 'left' ? left : side === 'right' ? right - width : (left + right - width) / 2;
  const y = floating.has(thing) ? (top + floor - height) / 2 : floor - height;
  return [thing, x, y, width, height];
}

const FLOOR = 68;
const WATER = new Set(['sea', 'waves']);

/** From the back to the front. */
export function compose(spec: string): Placed[] {
  const [front, ...rest] = spec.split(/(?=[+^/])/) as [string, ...string[]];
  const part = (sign: string) => rest.find((p) => p.startsWith(sign))?.slice(1);
  const [beside, air, ground] = [part('+'), part('^'), part('/')];
  const wide = isWide(front);
  const placed: Placed[] = [];
  let floor = FLOOR;

  if (ground) {
    placed.push(place(ground, [-6, 78], [40, 71], 1.3));
    floor = WATER.has(ground) ? 62 : 63;
  }
  if (air) placed.push(place(air, [1, 31], [2, 26], 1));

  if (!beside) {
    const left = air ? (wide ? 12 : 26) : wide ? 2 : 4;
    placed.push(place(front, [left, 72], [8, floor], 1.45, air ? 'right' : 'middle'));
  } else if (floating.has(beside)) {
    placed.push(place(beside, [1, 29], [3, 30], 1), place(front, [wide ? 8 : 24, 72], [8, floor], 1.3, 'right'));
  } else if (floating.has(front)) {
    placed.push(place(front, [24, 72], [2, 46], 1.3, 'right'), place(beside, [0, 40], [34, floor + 1], 1, 'left'));
  } else if (wide && isWide(beside)) {
    // Two wide things: one above the other.
    placed.push(place(front, [14, 74], [8, floor - 10], 1.2, 'right'), place(beside, [-2, 38], [40, floor + 2], 1, 'left'));
  } else if (wide) {
    placed.push(place(front, [17, 74], [12, floor], 1.2, 'right'), place(beside, [-3, 25], [26, floor + 2], 1, 'left'));
  } else {
    placed.push(place(front, [27, 73], [7, floor], 1.3, 'right'), place(beside, [-3, 29], [32, floor + 2], 1, 'left'));
  }
  return placed;
}

export interface Chosen {
  spec: string;
  verse: number;
  /** The verse says it in words the list of words does not know. */
  other: boolean;
}

/** Book -> chapter -> what was chosen; null is the chapter the cover is drawn from. */
export function chosen(): Map<number, Map<number, Chosen | null>> {
  const books = new Map<number, Map<number, Chosen | null>>();
  let chapters: Map<number, Chosen | null> | undefined;
  for (const row of read('chapter-pictures.txt').split('\n')) {
    const book = /^# (\d+) /.exec(row);
    if (book) books.set(Number(book[1]), (chapters = new Map()));
    if (!row.trim() || row.startsWith('#')) continue;
    const [, chapter, spec, verse, other] = /^(\d+) (\S+)(?: :(\d+)(!)?)?$/.exec(row) ?? [];
    if (!chapters || !chapter || (spec !== '=' && !verse)) throw new Error(`I do not understand «${row}» in chapter-pictures.txt`);
    chapters.set(Number(chapter), spec === '=' ? null : { spec: spec!, verse: Number(verse), other: Boolean(other) });
  }
  return books;
}

/** `\\b` and `\\w` in JavaScript know no letter beyond z, and «ørn» begins with one. */
const LETTER = '[\\p{L}\\d]';
const EDGE = `(?:(?<=${LETTER})(?!${LETTER})|(?<!${LETTER})(?=${LETTER}))`;

/** The words that say a thing in the Norwegian text. */
export const words = () =>
  new Map(rows(read('chapter-pictures-words.txt')).map((row) => {
    const [, thing, regex] = /^(\S+?)~? (.+)$/.exec(row)!;
    return [thing!, new RegExp(regex!.replaceAll('\\b', EDGE).replaceAll('\\w', LETTER), 'iu')];
  }));

const short = (n: number) => String(Math.round(n * 10) / 10);

/** What public/js/chapter-lines.js says. */
export function written(): string {
  const lines = [...chosen()].map(([book, chapters]) => {
    const all = Array.from({ length: Math.max(...chapters.keys()) }, (_, i) => {
      const it = chapters.get(i + 1);
      if (it === undefined) throw new Error(`Chapter ${i + 1} of book ${book} is not in chapter-pictures.txt`);
      return it ? [...compose(it.spec).map(([thing, ...box]) => [thing, ...box.map(short)].join(' ')), it.verse].join(';') : '';
    });
    return `  ${book}: [\n${all.map((line) => `    '${line}',`).join('\n')}\n  ],`;
  });
  return `// Made by scripts/chapter-pictures.ts. Do not edit: change chapter-pictures.txt.
//
// The picture of every chapter: «thing x y width height;…;verse» on a square of 72,
// from the back to the front. The things are symbols in /img/things.svg. An empty
// line is the chapter the cover of the book is drawn from.

export default {
${lines.join('\n')}
};
`;
}

if (import.meta.main) await Bun.write(process.argv[2] ?? 'public/js/chapter-lines.js', written());
