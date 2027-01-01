import { Hono } from 'hono';
import { fits, minutesOf, psalmToWatch, readOn, readWhole, TIMES, type Place } from '../../lib/time-to-read.ts';
import { getChapterVerseCount } from '../../lib/verse-counts.ts';
import { NO_CACHE, internFeil } from './util.ts';

const r = new Hono();

/** `43-3`, `43-3-16` (from a verse) or `43-3-16-21` → a place, or null when there is none. */
function place(written: string): Place | null {
  const [bookId, chapter, start, end] = written.split('-').map(Number) as [number, number, number?, number?];
  if (![bookId, chapter, start ?? 1, end ?? 1].every((n) => Number.isInteger(n) && n > 0) || !getChapterVerseCount(bookId, chapter)) return null;
  return { bookId, chapter, ...(start && { start }), ...(end && { end }) };
}

/** GET /api/time-to-read?minutes=5 — something that fits in the time (#573). */
r.get('/', async (c) => {
  const minutes = Number(c.req.query('minutes'));
  if (!(TIMES as readonly number[]).includes(minutes)) return c.json({ error: `minutes must be one of ${TIMES.join(', ')}` }, 400);
  const plan = (c.req.query('plan') ?? '').split(',').filter(Boolean).slice(0, 50).map(place);
  const from = place(c.req.query('from') ?? '');
  const nr = Math.abs(Math.trunc(Number(c.req.query('nr')) || 0)) % 1e6;
  try {
    // One with five minutes can watch a psalm in them.
    const watch = minutes === TIMES[0] ? { watch: await psalmToWatch(nr) } : {};
    const known = plan.filter((p): p is Place => p !== null);
    if (known.length > 0 && known.length === plan.length && fits(known, minutes)) {
      return c.json({ kind: 'plan', minutes: minutesOf(known), ...watch }, 200, NO_CACHE);
    }
    if (from) return c.json({ kind: 'on', ...readOn(from, minutes), ...watch }, 200, NO_CACHE);
    return c.json({ kind: 'whole', ...(await readWhole(minutes, nr)), ...watch }, 200, NO_CACHE);
  } catch (error) {
    return internFeil(c, 'Error finding something to read', error);
  }
});

export default r;
