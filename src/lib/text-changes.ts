// What is changed between two texts, line by line (#658): for the one who reviews a new text of
// something that is in the catalogue.

export interface Line { kind: 'same' | 'gone' | 'new'; text: string }

/** Beyond this many pairs of lines the middle is shown as taken out and put in, and not compared. */
const MOST_PAIRS = 4_000_000;

/** Every line of both, in order. An empty line says nothing and is left out. */
export function textChanges(before: string, after: string): Line[] {
  const [old, now] = [before, after].map((text) => text.split('\n').map((line) => line.trim()).filter(Boolean)) as [string[], string[]];
  let start = 0;
  while (start < old.length && old[start] === now[start]) start++;
  let end = 0;
  while (end < Math.min(old.length, now.length) - start && old.at(-1 - end) === now.at(-1 - end)) end++;
  const a = old.slice(start, old.length - end);
  const b = now.slice(start, now.length - end);
  const same = (lines: string[]): Line[] => lines.map((text) => ({ kind: 'same', text }));
  return [...same(old.slice(0, start)), ...middle(a, b), ...same(old.slice(old.length - end))];
}

function middle(a: string[], b: string[]): Line[] {
  const gone = (text: string): Line => ({ kind: 'gone', text });
  const added = (text: string): Line => ({ kind: 'new', text });
  if (a.length * b.length > MOST_PAIRS) return [...a.map(gone), ...b.map(added)];
  // How many lines the rest of them have in common, from each pair of places.
  const wide = b.length + 1;
  const common = new Uint32Array((a.length + 1) * wide);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i * wide + j] = a[i] === b[j] ? common[(i + 1) * wide + j + 1]! + 1 : Math.max(common[(i + 1) * wide + j]!, common[i * wide + j + 1]!);
    }
  }
  const out: Line[] = [];
  let [i, j] = [0, 0];
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ kind: 'same', text: a[i]! });
      i++;
      j++;
    } else if (common[(i + 1) * wide + j]! >= common[i * wide + j + 1]!) out.push(gone(a[i++]!));
    else out.push(added(b[j++]!));
  }
  return [...out, ...a.slice(i).map(gone), ...b.slice(j).map(added)];
}

/** Only what is changed, each with the line before it: that is enough to find the place. */
export const onlyChanged = (lines: Line[]): Line[] => lines.filter((line, i) => line.kind !== 'same' || (lines[i + 1] && lines[i + 1]!.kind !== 'same'));
