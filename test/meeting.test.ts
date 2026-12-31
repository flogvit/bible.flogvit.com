// A hall follows the large screen on its own phones (#578, docs/claude/skjerm.md): two hundred phones
// behind one address, each in its own language, and nothing left when it is over.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { roomItem } from '../src/lib/room-items.ts';
import { forgetHeldRooms, HOURS, MOST_SHOWN } from '../src/lib/rooms.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

interface Opened { id: string; key: string; endsAt: number; path: string }

let app: ReturnType<typeof createApp>;
let server: ReturnType<typeof startServer>;
let base: string;
const opened: string[] = [];
let sender = 0;

/** Each from an address of its own, unless the test is about one: twenty rooms an hour is the most. */
const open = async (body: object | null = null, from = `10.0.0.${++sender}`) =>
  app.request('/api/rooms', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': from }, body: body && JSON.stringify(body) });
const room = async (hours?: number): Promise<Opened> => {
  const { room } = (await (await open(hours === undefined ? null : { hours })).json()) as { room: Opened };
  opened.push(room.id);
  return room;
};
const say = (r: Pick<Opened, 'id' | 'key'>, from: number, ...items: unknown[]) =>
  app.request(`/api/rooms/${r.id}/shown`, { method: 'POST', headers: { authorization: `Bearer ${r.key}`, 'content-type': 'application/json' }, body: JSON.stringify({ from, items }) });
const end = (r: Opened) => app.request(`/api/rooms/${r.id}`, { method: 'DELETE', headers: { authorization: `Bearer ${r.key}` } });
const refs = async (id: string) => ((await (await app.request(`/api/rooms/${id}`)).json()) as { items: { ref: string }[] }).items.map((i) => i.ref);

beforeAll(async () => {
  await ensureSchema(getSql());
  await initBooks();
  app = createApp();
  server = startServer({ fetch: withRootSize((req) => app.fetch(req)), idleTimeout: 35 });
  base = `http://127.0.0.1:${server.port}`;
});
afterAll(async () => {
  for (const id of opened) {
    await getSql()`DELETE FROM room_shown WHERE room_id = ${id}`;
    await getSql()`DELETE FROM rooms WHERE id = ${id}`;
  }
  await server.stop(true);
  await closeSql();
});

describe('the speaker', () => {
  test('opens a room without an account, and says what is shown', async () => {
    const r = await room(3);
    expect(r.path).toBe(`/skjerm/${r.id}`);
    expect(Math.abs(r.endsAt - Date.now() - 3 * 3_600_000)).toBeLessThan(60_000);
    expect(await (await say(r, 0, 'vers:43.3.16')).json()).toEqual({ count: 1 });
    expect(await (await say(r, 1, 'historie:adam-og-eva-i-eden', 'kart:44.13')).json()).toEqual({ count: 3 });
    expect(await refs(r.id)).toEqual(['vers:43.3.16', 'historie:adam-og-eva-i-eden', 'kart:44.13']);
  });

  test('sends again what may have been lost on the way, and it is not shown twice', async () => {
    const r = await room();
    await say(r, 0, 'vers:43.3.16', 'vers:43.3.17');
    expect(await (await say(r, 0, 'vers:43.3.16', 'vers:43.3.17', 'vers:43.3.18')).json()).toEqual({ count: 3 });
    expect(await refs(r.id)).toEqual(['vers:43.3.16', 'vers:43.3.17', 'vers:43.3.18']);
    const beyond = await say(r, 7, 'vers:43.3.16');
    expect([beyond.status, await beyond.json()]).toEqual([409, { error: 'from_beyond', count: 3 }]);
  });

  test('is the only one who can: the address on the wall is not enough', async () => {
    const [r, other] = [await room(), await room()];
    for (const key of ['', 'x'.repeat(43), other.key]) {
      expect((await say({ id: r.id, key }, 0, 'vers:43.3.16')).status).toBe(404);
      expect((await end({ ...r, key })).status).toBe(404);
    }
    expect(await refs(r.id)).toEqual([]);
    const [row] = (await getSql()`SELECT * FROM rooms WHERE id = ${r.id}`) as object[];
    expect(JSON.stringify(row)).not.toContain(r.key);
  });

  test('cannot send words, only what we have', async () => {
    const r = await room();
    for (const ref of ['Come to my shop', 'vers:43.3.99', 'vers:67.1.1', 'vers:43.3', 'kapittel:43.22', 'kart:43.99', 'kart:journey.9', 'historie:no-such-story', 'person:<b>x</b>', 'person:nobody-has-this-name', 'manuskript:mine', 7, null]) {
      const res = await say(r, 0, 'vers:43.3.16', ref);
      expect([ref, res.status]).toEqual([ref, 422]);
    }
    expect(await refs(r.id)).toEqual([]);
    expect((await say(r, 0, ...Array(MOST_SHOWN + 1).fill('vers:43.3.16'))).status).toBe(409);
    expect((await say(r, 0)).status).toBe(400);
  });

  test('decides how long, within a week', async () => {
    for (const hours of [0, HOURS.most + 1, '3', null]) expect((await open({ hours })).status).toBe(400);
    const same = '10.9.9.9';
    const answers = await Promise.all(Array.from({ length: 21 }, () => open(null, same)));
    for (const a of answers) if (a.status === 201) opened.push(((await a.json()) as { room: Opened }).room.id);
    expect(answers.filter((a) => a.status === 429)).toHaveLength(1);
  });
});

describe('when it is over', () => {
  const nothingLeft = async (id: string) => {
    expect((await getSql()`SELECT 1 FROM rooms WHERE id = ${id}`) as unknown[]).toHaveLength(0);
    expect((await getSql()`SELECT 1 FROM room_shown WHERE room_id = ${id}`) as unknown[]).toHaveLength(0);
  };

  test('it is gone at once, and an unknown one answers the same', async () => {
    const r = await room();
    await say(r, 0, 'vers:43.3.16');
    expect((await app.request(`/en/skjerm/${r.id}`)).status).toBe(200);
    expect((await end(r)).status).toBe(200);
    const page = async (id: string) => { const res = await app.request(`/en/skjerm/${id}`); return [res.status, (await res.text()).replaceAll(id, '')]; };
    expect(await page(r.id)).toEqual(await page('AAAAAAAAAAAAAAAA'));
    expect((await page(r.id))[0]).toBe(404);
    expect((await app.request(`/api/rooms/${r.id}`)).status).toBe(404);
    expect((await app.request(`/api/rooms/${r.id}/stream`)).status).toBe(404);
    await nothingLeft(r.id);
  });

  test('it goes away by itself when the time is out', async () => {
    const r = await room();
    await say(r, 0, 'vers:43.3.16');
    await getSql()`UPDATE rooms SET ends_at = ${Date.now() - 1} WHERE id = ${r.id}`;
    forgetHeldRooms();
    expect((await app.request(`/en/skjerm/${r.id}`)).status).toBe(404);
    await room(); // The next one that opens clears away.
    await nothingLeft(r.id);
  });

  test('a new version of the site does not end it', async () => {
    const r = await room();
    await say(r, 0, 'vers:43.3.16');
    forgetHeldRooms();
    expect(await refs(r.id)).toEqual(['vers:43.3.16']);
    expect((await say(r, 1, 'vers:43.3.17')).status).toBe(200);
  });
});

describe('what the phones get', () => {
  test('each thing has a name and a piece of its own in all eight languages', async () => {
    const all = ['vers:43.3.16-18', 'kapittel:1.12', 'bok:19', 'kart:44.13', 'kart:journey.1', 'kart:city', 'kart:all', 'person:moses', 'vandring:abraham-call', 'tema:guds-hellighet', 'parallell:genealogy', 'historie:adam-og-eva-i-eden', 'profeti:seed-of-woman', 'dag:advent-1'];
    const r = await room();
    expect((await say(r, 0, ...all)).status).toBe(200);
    for (const l of LOCALES) {
      const { items } = (await (await app.request(`/api/rooms/${r.id}?lang=${l}`)).json()) as { items: { ref: string; name: string }[] };
      for (const { ref, name } of items) {
        expect([l, ref, name.length > 0]).toEqual([l, ref, true]);
        const res = await app.request(`/api/rooms/piece?item=${ref}&lang=${l}`);
        expect([l, ref, res.status, res.headers.get('x-robots-tag')]).toEqual([l, ref, 200, 'noindex']);
        const html = await res.text();
        expect(html).toStartWith('<article');
        // Every way on leads to a page we have.
        const way = /<p class="rm-ways"><a [^>]*href="([^"#]+)/.exec(html)![1]!;
        expect([way, (await app.request(way)).status]).toEqual([way, 200]);
      }
    }
  }, 120_000);

  test('the same verses in the edition of each, also where they are numbered otherwise', async () => {
    const said = async (l: string, ref: string, bible = '') => (await (await app.request(`/api/rooms/piece?item=${ref}&lang=${l}&bible=${bible}`)).text()).replace(/<[^>]+>/g, ' ');
    // Our Psalm 51:3 is 51:1 in the King James Version: the numbers are not what decides.
    expect(await said('nb', 'vers:19.51.3')).toContain('nådig');
    expect(await said('en', 'vers:19.51.3', 'kjv')).toMatch(/Have mercy upon me/);
    expect(await said('de', 'vers:19.51.3')).toContain('gnädig');
    // An edition without the Old Testament leaves it to the one of the language.
    expect(await said('en', 'vers:19.51.3', 'sblgnt')).toMatch(/mercy|gracious/i);
    expect(roomItem('vers:43.3.35-99')).toMatchObject({ from: 35, to: 36 });
  });
});

describe('two hundred phones behind one address', () => {
  test('all of them follow, and none is refused', async () => {
    const r = await room();
    await say(r, 0, 'vers:43.3.16');
    const headers = { 'x-forwarded-for': '10.8.8.8' };
    const editions = ['', 'kjv', 'osnn'];
    let arrived = 0;
    let gotEnd = 0;
    const waiting: (() => void)[] = [];
    const all = (n: number) => new Promise<void>((done) => { waiting.push(() => { if (arrived >= n) done(); }); });
    const refused: number[] = [];

    const phone = async (n: number) => {
      const l = LOCALES[n % LOCALES.length]!;
      const page = await fetch(`${base}/${l}/skjerm/${r.id}`, { headers });
      if (page.status !== 200) refused.push(page.status);
      await page.text();
      const line = await fetch(`${base}/api/rooms/${r.id}/stream?lang=${l}`, { headers });
      if (line.status !== 200) refused.push(line.status);
      const text = new TextDecoder();
      let rest = '';
      for await (const bytes of line.body!) {
        rest += text.decode(bytes, { stream: true });
        const events = rest.split('\n\n');
        rest = events.pop()!;
        for (const event of events) {
          if (event.startsWith('event: ended')) gotEnd++;
          const data = /^event: shown\ndata: (.*)$/s.exec(event);
          if (!data) continue;
          const { items } = JSON.parse(data[1]!) as { items: { ref: string }[] };
          const piece = await fetch(`${base}/api/rooms/piece?item=${items.at(-1)!.ref}&lang=${l}&bible=${editions[n % 3]}`, { headers });
          if (piece.status !== 200) refused.push(piece.status);
          await piece.text();
          arrived++;
          for (const look of waiting) look();
        }
      }
    };
    const phones = Array.from({ length: 200 }, (_, n) => phone(n));
    await all(200);
    const before = performance.now();
    const second = all(400);
    await say(r, 1, 'historie:adam-og-eva-i-eden');
    await second;
    const took = performance.now() - before;
    expect(refused).toEqual([]);
    // «Within a second or two», with the content. The machine of the tests is a busy one.
    expect(took).toBeLessThan(5000);
    await end(r);
    await Promise.all(phones);
    expect(gotEnd).toBe(200);
  }, 60_000);
});

describe('on the phone', () => {
  let chrome: Chrome;
  let page: Page;
  let r: Opened;
  beforeAll(async () => {
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  });
  afterAll(async () => { await chrome.close(); });
  beforeEach(async () => {
    r = await room();
    await say(r, 0, 'vers:43.3.16', 'person:moses');
    await page.setViewport({ width: 390, height: 800 });
    await page.navigate(`${base}/nb/skjerm/${r.id}`);
    await until('Moses', 'Vises nå');
  });

  const seen = () => page.evaluate(() => ({
    title: document.querySelector('.rm-item h2')?.textContent ?? '',
    state: document.querySelector('[data-room-state]')!.textContent!,
    now: (document.querySelector('[data-room-now]') as HTMLElement).hidden ? null : document.querySelector('[data-room-now] span')!.textContent,
    list: [...document.querySelectorAll('.rm-list button')].map((b) => b.textContent),
  }));
  /** Until the page says both; what it says instead is in the failure. */
  async function until(title: string, state: string) {
    let is = await seen();
    for (let i = 0; i < 100 && !(is.title === title && is.state === state); i++) {
      await Bun.sleep(50);
      is = await seen();
    }
    expect([is.title, is.state]).toEqual([title, state]);
    return is;
  }
  const press = (selector: string) => page.evaluate((s: string) => (document.querySelector(s) as HTMLElement).click(), selector);

  test('it follows, goes back without losing its place, and one press leads to now', async () => {
    await say(r, 2, 'vers:45.8.28');
    expect((await until('Romerne 8,28', 'Vises nå')).list).toEqual(['Rom 8,28', 'Moses', 'Joh 3,16']);
    await press('.rm-list li:last-child button');
    expect((await until('Johannes 3,16', 'Vist tidligere')).now).toBe('Rom 8,28');
    await say(r, 3, 'historie:adam-og-eva-i-eden');
    for (let i = 0; i < 100 && (await seen()).now === 'Rom 8,28'; i++) await Bun.sleep(50);
    expect(await until('Johannes 3,16', 'Vist tidligere')).toMatchObject({ now: 'Adam og Eva i Edens hage' });
    await press('[data-room-now]');
    expect((await until('Adam og Eva i Edens hage', 'Vises nå')).now).toBeNull();
    await say(r, 4, 'vers:43.3.16');
    await until('Johannes 3,16', 'Vises nå');
  });

  test('what is open stays when it is over', async () => {
    await end(r);
    expect((await until('Moses', 'Det er slutt. Det du har åpnet, blir stående til du lukker siden.')).list).toHaveLength(2);
  });

  test('an edition is chosen for the room, and a language keeps it', async () => {
    await say(r, 2, 'vers:43.3.16');
    await until('Johannes 3,16', 'Vises nå');
    await page.evaluate(() => {
      const select = document.querySelector('[data-room-edition]') as HTMLSelectElement;
      select.value = 'kjv';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const text = () => page.evaluate(() => document.querySelector('.rm-verses')?.textContent ?? '');
    for (let i = 0; i < 100 && !/begotten/.test(await text()); i++) await Bun.sleep(50);
    expect(await text()).toContain('only begotten Son');
    const loaded = `${base}/de/skjerm/${r.id}?bible=kjv`;
    await page.evaluate(() => {
      const select = document.querySelector('[data-room-language]') as HTMLSelectElement;
      select.value = 'de';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    for (let i = 0; i < 100 && (await page.evaluate(() => location.href).catch(() => '')) !== loaded; i++) await Bun.sleep(50);
    await until('Johannes 3,16', 'Wird jetzt gezeigt');
    expect(await text()).toContain('only begotten Son');
  });

  test('nothing is wider than the screen, and the text has the width', async () => {
    await say(r, 2, 'vers:43.3.16-18', 'kart:journey.1', 'kapittel:44.13', 'vandring:abraham-call', 'profeti:seed-of-woman');
    for (const l of ['de', 'fi'] as const) for (const width of [320, 390]) for (const root of ['16px', '24px']) {
      await page.setViewport({ width, height: 800 });
      await page.navigate(`${base}/${l}/skjerm/${r.id}?root=${root}`);
      for (let n = 0; n < 7; n++) {
        const name = await page.evaluate((i: number) => {
          const button = document.querySelectorAll('.rm-list button')[i] as HTMLElement;
          button.click();
          return button.textContent!;
        }, n);
        for (let i = 0; i < 100 && !(await page.evaluate((at: number) => document.querySelectorAll('.rm-list button')[at]!.hasAttribute('aria-current'), n)); i++) await Bun.sleep(20);
        await Bun.sleep(150);
        const is = await page.evaluate(() => {
          const { scrollWidth, clientWidth } = document.documentElement;
          const main = document.querySelector('.rm-page')!.getBoundingClientRect();
          return { over: scrollWidth - clientWidth, share: main.width / clientWidth };
        });
        expect([l, width, root, name, is.over]).toEqual([l, width, root, name, 0]);
        expect(is.share).toBeGreaterThan(0.86);
      }
    }
  }, 60_000);
});

test('the address in the code leads to the language of the phone', async () => {
  const r = await room();
  const to = async (headers: Record<string, string>) => (await app.request(`/skjerm/${r.id}`, { headers })).headers.get('location');
  expect(await to({ 'accept-language': 'fi-FI,fi;q=0.9' })).toBe(`/fi/skjerm/${r.id}`);
  // Chosen on the page: a language chosen for the site does not take it back.
  const chosen = { cookie: `fv-prefs=${encodeURIComponent(JSON.stringify({ 'bible.lang': 'nb' }))}`, accept: 'text/html', 'sec-fetch-mode': 'navigate' };
  expect((await app.request(`/fi/skjerm/${r.id}`, { headers: chosen })).status).toBe(200);
  const page = await app.request(`/fi/skjerm/${r.id}`);
  expect(page.headers.get('cache-control')).toContain('no-store');
  expect(await page.text()).toContain('noindex');
});

test('where the app is installed it opens the addresses of rooms, and no others', async () => {
  const file = async (name: string) => {
    const res = await app.request(`/.well-known/${name}`);
    expect([name, res.status, res.headers.get('content-type')]).toEqual([name, 200, 'application/json']);
    return JSON.stringify(await res.json());
  };
  const apple = await file('apple-app-site-association');
  expect([...apple.matchAll(/"\/":"([^"]+)"/g)].map((m) => m[1])).toEqual(['/skjerm/*', '/??/skjerm/*']);
  expect(await file('assetlinks.json')).toContain('com.flogvit.bible');
});

test('the address of a room is not that of a book', async () => {
  // `/rom/1` is Romans 1: the first address the rooms had took the whole book.
  for (const at of ['/nb/rom/1', '/en/rom/16']) expect([at, (await app.request(at)).status]).toEqual([at, 200]);
});
