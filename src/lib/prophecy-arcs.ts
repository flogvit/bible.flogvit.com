// The drawing on /profetier: every prophecy as an arc from where it stands to
// where it is fulfilled, over a line where each book is as wide as it has
// chapters. The picture is stretched to the width of the page, so x runs from
// 0 to 1000 whatever the screen (docs/claude/farge-og-omslag.md).

import { booksData } from './books-data.ts';

const WIDTH = 1000;
/** Between the two testaments. */
const GAP = 6;
export const BASE = 138;
/** The top of an arc: the short ones still stand clear of the line. */
const LOW = 34;
const RISE = 0.15;

const total = booksData.reduce((n, b) => n + b.chapters, 0);
const scale = (WIDTH - GAP) / total;

/** The line: the books, side by side. */
export const bookLine = (() => {
  let x = 0;
  return booksData.map((b) => {
    if (b.id === 40) x += GAP;
    const at = { id: b.id, x, width: b.chapters * scale };
    x += at.width;
    return at;
  });
})();

const placeOf = (bookId: number, chapter: number) => bookLine[bookId - 1]!.x + (chapter - 0.5) * scale;

export interface ArcPlace {
  book_id: number;
  chapter: number;
}

export function arcPath(from: ArcPlace, to: ArcPlace): string {
  const a = placeOf(from.book_id, from.chapter);
  const b = placeOf(to.book_id, to.chapter);
  // A curve reaches three quarters of the way to its handles.
  const top = BASE - Math.min(BASE - 4, (LOW + RISE * Math.abs(b - a)));
  const [x1, x2, y] = [a, b, top].map((v) => v.toFixed(1));
  return `M${x1} ${BASE}C${x1} ${y} ${x2} ${y} ${x2} ${BASE}`;
}
