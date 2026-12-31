import { Hono } from 'hono';
import { searchContent } from '../../lib/content-search.ts';
import { NO_CACHE, internFeil } from './util.ts';

const r = new Hono();

/** GET /api/content?q= — what can be put into a text, by its name (#582). */
r.get('/', async (c) => {
  const query = (c.req.query('q') ?? '').trim().slice(0, 100);
  if (query.length < 2 && !/^\d+$/.test(query)) return c.json({ hits: [] }, 200, NO_CACHE);
  try {
    return c.json({ hits: await searchContent(query) }, 200, NO_CACHE);
  } catch (error) {
    return internFeil(c, 'Error finding content', error);
  }
});

export default r;
