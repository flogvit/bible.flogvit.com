// The arithmetic of the years, for the server and the page (src/lib/lifetimes.ts).
// Before Christ a year is negative, and there is no year 0.

/** From one year to another. */
export const span = (from, to) => to - from - (from < 0 && to > 0 ? 1 : 0);

/** Years the two shared, or null when one was gone before the other is known. */
export function sharedYears(a, b) {
  const from = Math.max(a.from, b.from);
  const to = Math.min(a.to, b.to);
  return from > to ? null : span(from, to);
}
