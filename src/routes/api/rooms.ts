// The large screen on the phones of those who are in the room (#578): the speaker's app opens a
// room, says what is shown and ends it; the page behind the QR code listens. No account is needed
// for either, and nothing is kept about who listens (docs/claude/skjerm.md).

import { Hono, type Context } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { currentLocale } from '../../lib/i18n.ts';
import { registrerMinnekilde } from '../../lib/minne-regnskap.ts';
import { rateLimiter } from '../../lib/rate-limit.ts';
import { roomItem, roomItemName } from '../../lib/room-items.ts';
import { endRoom, HOURS, isOwner, MOST_SHOWN, openRoom, roomOf, show, type Room } from '../../lib/rooms.ts';
import { senderOf } from '../../lib/sender.ts';
import { remembered } from '../../lib/content-cache.ts';
import { editionOf, RoomView } from '../../views/room.tsx';

const r = new Hono<AppEnv>();
const NO_STORE = { 'Cache-Control': 'no-store' };

const mayOpen = rateLimiter<string>(20, 60 * 60_000);
registrerMinnekilde('rooms/mayOpen', mayOpen.maaling);

const keyOf = (c: Context) => /^Bearer ([\w-]{20,100})$/.exec(c.req.header('authorization') ?? '')?.[1] ?? '';
const gone = (c: Context) => c.json({ error: 'not_found' }, 404, NO_STORE);

/** POST /api/rooms — {hours?} → the address and the key. The key is shown once. */
r.post('/', async (c) => {
  if (!mayOpen(senderOf(c) ?? 'unknown')) return c.json({ error: 'rate_limited' }, 429, NO_STORE);
  const { hours = HOURS.usual } = ((await c.req.json().catch(() => null)) ?? {}) as { hours?: unknown };
  if (typeof hours !== 'number' || !(hours >= HOURS.least && hours <= HOURS.most)) return c.json({ error: 'hours' }, 400, NO_STORE);
  const { id, key, endsAt } = await openRoom(hours);
  return c.json({ room: { id, key, endsAt, path: `/skjerm/${id}` } }, 201, NO_STORE);
});

/** POST /api/rooms/:id/shown — {from, items}: see `show()`. */
r.post('/:id/shown', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { from?: unknown; items?: unknown } | null;
  const { from, items } = body ?? {};
  if (typeof from !== 'number' || !Number.isInteger(from) || from < 0 || !Array.isArray(items) || items.length === 0) return c.json({ error: 'from_and_items' }, 400, NO_STORE);
  if (from + items.length > MOST_SHOWN) return c.json({ error: 'full' }, 409, NO_STORE);
  // The key first: the address is on the wall, and whoever has only that does not get to ask us about a thousand names.
  if (!(await isOwner(c.req.param('id'), keyOf(c)))) return gone(c);
  const unknown: unknown[] = [];
  for (const ref of items) if (typeof ref !== 'string' || (await roomItemName(ref, currentLocale())) === null) unknown.push(ref);
  if (unknown.length) return c.json({ error: 'unknown_items', items: unknown }, 422, NO_STORE);
  const room = await show(c.req.param('id'), keyOf(c), from, items as string[]);
  if (room === null) return gone(c);
  if (typeof room === 'number') return c.json({ error: 'from_beyond', count: room }, 409, NO_STORE);
  return c.json({ count: room.shown.length }, 200, NO_STORE);
});

/** DELETE /api/rooms/:id — over, now. */
r.delete('/:id', async (c) => ((await endRoom(c.req.param('id'), keyOf(c))) ? c.json({ ended: true }, 200, NO_STORE) : gone(c)));

export interface Shown { from: number; items: { ref: string; name: string }[]; endsAt: number }

/** What has been shown from number `from` on, with names in the language of the one who asks. */
export async function shownFrom(room: Room, from: number): Promise<Shown> {
  const locale = currentLocale();
  const items = await Promise.all(room.shown.slice(from).map(async (ref) => ({ ref, name: (await roomItemName(ref, locale)) ?? '' })));
  return { from, items, endsAt: room.endsAt };
}

/**
 * GET /api/rooms/piece?item=&bible=&lang= — one thing as a piece of HTML, for public/js/room.js.
 *
 * It says nothing of any room and is the same for all, so it is made once for each language and
 * edition. It is here and not among the pages because the pages hold back whoever asks for many
 * at once (page-cache.ts), and that is what a hall behind one address does, in eight languages.
 */
r.get('/piece', async (c) => {
  const item = roomItem(c.req.query('item') ?? '');
  if (!item) return gone(c);
  const [edition, large] = [await editionOf(c.req.query('bible')), c.req.query('tekst') === 'stor'];
  const html = await remembered(`room-piece:${currentLocale()}:${edition}:${large}:${item.kind}:${item.id}`, async () => {
    const view = await RoomView({ item, edition, large });
    // With async parts it answers with a promise.
    return view && String(await (view.toString() as string | Promise<string>));
  });
  if (html === null) return gone(c);
  return c.html(html, 200, { 'Cache-Control': 'public, max-age=600', 'X-Robots-Tag': 'noindex' });
});

r.get('/:id', async (c) => {
  const room = await roomOf(c.req.param('id'));
  if (!room) return gone(c);
  return c.json(await shownFrom(room, 0), 200, NO_STORE);
});

/** Shorter than the server's `idleTimeout` (index.ts), and than what a phone network lets stand silent. */
const STILL_HERE_MS = Number(process.env.ROOM_STILL_HERE_MS || 20_000);
/** A line is a few kilobytes. This is far more than one hall, and less than what fills the container. */
const MOST_LISTENERS = 5000;
let listeners = 0;
registrerMinnekilde('rooms/listeners', () => ({ oppforinger: listeners }));

/**
 * GET /api/rooms/:id/stream — the same as events: all of it first, then what is new.
 * `event: ended` when the room has ended. A phone that has slept comes back and gets all of it again.
 */
r.get('/:id/stream', async (c) => {
  const room = await roomOf(c.req.param('id'));
  if (!room) return gone(c);
  if (listeners >= MOST_LISTENERS) return c.json({ error: 'full' }, 503, { ...NO_STORE, 'Retry-After': '10' });
  const text = new TextEncoder();
  let open = true;
  let leave = () => {};
  const left = new Promise<void>((done) => { leave = done; });
  const stop = () => {
    if (!open) return;
    open = false;
    listeners--;
    leave();
  };
  listeners++;
  c.req.raw.signal.addEventListener('abort', stop);

  const body = new ReadableStream<Uint8Array>({
    start(line) {
      const say = (words: string) => { if (open) line.enqueue(text.encode(words)); };
      // Not awaited: the answer is on its way while this goes on. It keeps the language of its own
      // request, for each round begins here and not where the change was made.
      void (async () => {
        let sent = -1;
        say('retry: 3000\n\n');
        while (open) {
          const { changed } = room;
          if (room.over || room.endsAt <= Date.now()) {
            say('event: ended\ndata: {}\n\n');
            break;
          }
          if (room.shown.length > sent) {
            const news = await shownFrom(room, Math.max(sent, 0));
            sent = news.from + news.items.length;
            say(`event: shown\ndata: ${JSON.stringify(news)}\n\n`);
          } else say(':\n\n');
          await quiet(Promise.race([changed, left]));
        }
      })()
        .catch((e) => console.error('[rooms] a listener was dropped:', e))
        .finally(() => {
          const wasOpen = open;
          stop();
          if (wasOpen) line.close();
        });
    },
    cancel: stop,
  });
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' } });
});

/** Until something happens, or until it is time to say that the line is still there. */
async function quiet(news: Promise<void>): Promise<void> {
  let timer: Timer | undefined;
  await Promise.race([news, new Promise((done) => { timer = setTimeout(done, STILL_HERE_MS); })]);
  clearTimeout(timer);
}

export default r;
