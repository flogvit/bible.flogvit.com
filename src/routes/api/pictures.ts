// The reader's own pictures for the manuscripts (#581). To keep one is part of plus, as the manuscripts
// are, and it takes of the room the account has. To see one takes its address, and nothing else.

import { Hono, type Context } from 'hono';
import { requirePlus, type AppEnv } from '../../lib/session.ts';
import { canKeepPictures, keepPicture, listPictures, MOST_BYTES, openPicture, PICTURE_PATH, removePicture } from '../../lib/pictures.ts';
import { OPEN_SECONDS } from '../../lib/picture-files.ts';
import { rateLimiter } from '../../lib/rate-limit.ts';
import { registrerMinnekilde } from '../../lib/minne-regnskap.ts';
import { loggFeil } from '../../lib/error-handler.ts';
import { NO_CACHE } from './util.ts';

export const pictures = new Hono<AppEnv>();

const limit = rateLimiter<number>(60);
registrerMinnekilde('pictures/rateLimitMap', limit.maaling);

/** Bytes of pictures on their way in: they are whole in memory meanwhile, and the container is small (#110). */
let arriving = 0;
const MOST_ARRIVING = 40_000_000;

// Before the question of who asks: 404 is how the one who runs the site sees that it is off.
pictures.use('*', (c, next) => (canKeepPictures() ? next() : Promise.resolve(c.json({ error: 'off' }, 404))));
pictures.use('*', requirePlus);
pictures.use('*', async (c, next) => {
  // A change comes from our own page or from an app, never from somebody else's page with the reader's cookie.
  const from = c.req.header('sec-fetch-site');
  if (c.req.method !== 'GET' && from && from !== 'same-origin') return c.json({ error: 'origin' }, 403);
  await next();
});

/** konto or the bucket does not answer: the reader tries again. */
const answered = async (c: Context<AppEnv>, what: () => Promise<Response>) => {
  try {
    return await what();
  } catch (error) {
    loggFeil('[pictures]', error);
    return c.json({ error: 'unavailable' }, 503);
  }
};

/** GET /api/pictures — the reader's pictures, the newest first, and the room there is. */
pictures.get('/', (c) => answered(c, async () => c.json({ ...(await listPictures(c.var.user!.id)), mostBytes: MOST_BYTES }, 200, NO_CACHE)));

const STATUS = { not_a_picture: 415, full: 413, many: 413 } as const;

/** POST /api/pictures — the picture itself as the body. */
pictures.post('/', async (c) => {
  if (!limit(c.var.user!.id)) return c.json({ error: 'rate_limited' }, 429);
  const size = Number(c.req.header('content-length') ?? NaN);
  if (!(size > 0)) return c.json({ error: 'length_required' }, 411);
  if (size > MOST_BYTES) return c.json({ error: 'large' }, 413);
  if (arriving + size > MOST_ARRIVING) return c.json({ error: 'busy' }, 503);
  arriving += size;
  try {
    return await answered(c, async () => {
      const kept = await keepPicture(c.var.user!.id, new Uint8Array(await c.req.arrayBuffer()));
      return typeof kept === 'string' ? c.json({ error: kept }, STATUS[kept]) : c.json({ picture: kept }, 201, NO_CACHE);
    });
  } finally {
    arriving -= size;
  }
});

/** DELETE /api/pictures/:id */
pictures.delete('/:id', (c) => answered(c, async () => c.json({ removed: await removePicture(c.var.user!.id, c.req.param('id')) }, 200, NO_CACHE)));

/** GET /bilde/<id>.jpg — shown in the manuscript, wherever it is read. */
export const pictureRoutes = new Hono<AppEnv>();
pictureRoutes.get('/bilde/:file', async (c) => {
  const id = PICTURE_PATH.exec(c.req.path)?.[1];
  const file = id && (await openPicture(id));
  if (!file) return c.notFound();
  const headers = { 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', 'cache-control': `private, max-age=${OPEN_SECONDS / 2}` };
  return typeof file === 'string' ? c.body(null, 302, { ...headers, location: file }) : c.body(await file.arrayBuffer(), 200, { ...headers, 'content-type': file.type });
});
