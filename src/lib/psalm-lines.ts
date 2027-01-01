// A psalm that can be watched is read a few words at a time, in large type (docs/claude/vandring.md).
// Where a verse is divided: at the end of a sentence if it can be, then at a dash or a semicolon,
// then at a comma, and between two words only where nothing else is near.

/** As much as is read at a glance, and three lines on a phone. */
export const AT_A_GLANCE = 64;
const MOST = 96;
const LEAST = 16;
/** Two sentences in one line are two thoughts at once. */
const INSIDE = 3.5;

/** What it costs to stop after this. */
const stop = (piece: string): number => {
  const last = piece.trimEnd().replace(/[»”’"')\]]+$/, '').at(-1) ?? '';
  return '.!?…'.includes(last) ? 0 : ';:–—'.includes(last) ? 0.5 : ',،'.includes(last) ? 1.2 : 6;
};
const size = (line: string): number => {
  const { length } = line;
  const sentences = line.match(/[.!?…][»”’"')\]]*\s/g)?.length ?? 0;
  return ((length - AT_A_GLANCE) / 30) ** 2 + sentences * INSIDE + (length > MOST ? (length - MOST) * 0.6 : 0) + (length < LEAST ? ((LEAST - length) / 7) ** 2 : 0);
};

/** The pieces it may be divided into: up to each mark, and a piece without one word by word. */
const pieces = (text: string): string[] =>
  (text.match(/[^.!?…;:–—,]*[.!?…;:–—,]+[»”’"')\]]*\s*|[^.!?…;:–—,]+$/g) ?? []).flatMap((piece) => (piece.length > MOST ? (piece.match(/\S+\s*/g) ?? []) : [piece]));

/** The text of a beat as lines to read, one at a time. Joined with a space they are the text again. */
export function linesOf(text: string): string[] {
  const its = pieces(text.replace(/\s+/g, ' ').trim());
  // The cheapest way to divide what comes before each piece.
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let to = 1; to <= its.length; to++) {
    let found = { cost: Infinity, from: 0 };
    let line = '';
    for (let from = to - 1; from >= 0; from--) {
      line = its[from]! + line;
      const cost = best[from]!.cost + size(line.trim()) + (to < its.length ? stop(its[to - 1]!) : 0);
      if (cost < found.cost) found = { cost, from };
      if (line.length > MOST * 2) break;
    }
    best.push(found);
  }
  const lines: string[] = [];
  for (let to = its.length; to > 0; to = best[to]!.from) lines.unshift(its.slice(best[to]!.from, to).join('').trim());
  return lines;
}

/** How many sentences stand over these psalms, before the text in the first verse: «A psalm of David.». In the others it is a verse of its own, or there is none. */
const OVER: Record<number, number> = { 23: 1, 27: 1, 103: 1, 121: 1, 130: 1, 139: 2 };

/** The words a psalm is known by, «The Lord is my shepherd, I lack nothing.»: the first sentence after what stands over it. */
export function knownBy(psalm: number, text: string): string {
  const sentences = text.match(/[^.!?…]+(?:[.!?…]+[»”’"')\]]*\s*|$)/g) ?? [text];
  return sentences[Math.min(OVER[psalm] ?? 0, sentences.length - 1)]!.trim();
}
