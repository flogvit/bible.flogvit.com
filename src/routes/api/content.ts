import { Hono } from 'hono';
// @ts-expect-error — shared client module without types
import { CONTENT_KINDS } from '../../../public/js/content-refs.js';
import { searchContent } from '../../lib/content-search.ts';
import { NO_CACHE, internFeil } from './util.ts';

const r = new Hono();

/** GET /api/content?q=&kind= — what can be put into a text, by its name (#582), and all there is of one kind (#581). */
r.get('/', async (c) => {
  const query = (c.req.query('q') ?? '').trim().slice(0, 100);
  const asked = c.req.query('kind') ?? '';
  const kind = asked === 'ord' || Object.hasOwn(CONTENT_KINDS, asked) ? asked : undefined;
  // One letter names too much, one digit is a number.
  if (query.length === 1 && !/^\d$/.test(query)) return c.json({ hits: [] }, 200, NO_CACHE);
  try {
    return c.json({ hits: await searchContent(query, kind) }, 200, NO_CACHE);
  } catch (error) {
    return internFeil(c, 'Error finding content', error);
  }
});

export default r;
