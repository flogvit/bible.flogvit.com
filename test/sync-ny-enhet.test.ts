// EN ENHET SOM ALDRI HAR HATT EN VERDI, KAN IKKE SLETTE DEN (#132)
//
// Første fulle synk på en ny enhet pushet ALLE MAP-nøklene. For en singleton
// den ikke hadde lokalt ble det `data: null, updatedAt: now` — og `now` er
// nyere enn serverens tidsstempel, så serveren skrev null over brukerens emner
// og innstillinger. Neste fulle synk på den gamle enheten kjørte så
// `localStorage.removeItem`, og dataene var borte overalt. Målt i prod-koden
// 2026-10-10 med to Chrome-profiler mot samme bruker.
//
// To halvdeler, fordi feilen har to ledd og begge skal holde alene:
//
// 1. SERVEREN (forsvar i dybden): en `null`-singleton over ekte data godtas bare
//    fra en klient som oppgir at den har SETT versjonen den sletter
//    (`baseUpdatedAt`). Det verner også mot gamle klienter som ligger igjen i
//    service worker-cachen og fortsatt sender null uten base.
// 2. KLIENTEN, i ekte Chrome med to profiler: emner og innstillinger lagd på A,
//    B åpnes for første gang, A lastes på nytt — begge har dem. Og en BEVISST
//    sletting på A synkes fortsatt (B mister verdien), så rettelsen ikke er
//    «slett aldri».

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getSql, closeSql } from '../src/lib/db.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { testUserId } from './test-users.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

// Egne bruker-id-er per kjøring, så testen aldri deler rader med en annen fil
// eller en annen testport mot samme lokale base (test/test-users.ts).
const API_USER = testUserId(0);
const CHROME_USER = testUserId(1);
const USERS = [API_USER, CHROME_USER];

const AUTH = { cookie: 'fv-session=ny-enhet-api', 'content-type': 'application/json' };

let mock: ReturnType<typeof Bun.serve>;
let server: ReturnType<typeof Bun.serve>;
let app: ReturnType<typeof createApp>;

/** While set, the answer to `/api/sync` waits here: the server has saved, the page does not know yet. */
let heldSync: { arrived: () => void; released: Promise<void> } | null = null;

/** Holds the answers to `/api/sync` until `release()`; `arrived` resolves when the first one is held. */
function holdSync() {
  const arrived = Promise.withResolvers<void>();
  const released = Promise.withResolvers<void>();
  heldSync = { arrived: arrived.resolve, released: released.promise };
  return {
    arrived: arrived.promise,
    release() {
      heldSync = null;
      released.resolve();
    },
  };
}

async function cleanup() {
  const sql = getSql();
  for (const id of USERS) {
    await sql`DELETE FROM sync_items WHERE user_id = ${id}`;
    await sql`DELETE FROM sync_cursors WHERE user_id = ${id}`;
  }
}

beforeAll(async () => {
  mock = startMockKonto({
    'ny-enhet-api': () => kontoUser({ id: API_USER, plus: true, plusUntil: '2099-01-01T00:00:00.000Z' }),
    'ny-enhet-chrome': () => kontoUser({ id: CHROME_USER, plus: true, plusUntil: '2099-01-01T00:00:00.000Z' }),
  });
  app = createApp();
  await ensureSchema(getSql());
  await cleanup();
  server = startServer({
    async fetch(req) {
      const res = await app.fetch(req);
      if (heldSync && new URL(req.url).pathname === '/api/sync') {
        heldSync.arrived();
        await heldSync.released;
      }
      return res;
    },
  });
}, 60_000);

afterAll(async () => {
  await cleanup();
  server?.stop(true);
  await closeSql();
  mock.stop(true);
});

interface Change {
  dataType: string;
  itemId: string;
  data: unknown;
  updatedAt: number;
  deleted?: boolean;
  baseUpdatedAt?: number;
}

async function post(deviceId: string, changes: Change[], lastSyncAt = 0, headers = AUTH) {
  const res = await app.request('/api/sync', {
    method: 'POST',
    headers,
    body: JSON.stringify({ deviceId, lastSyncAt, changes }),
  });
  expect(res.status).toBe(200);
  return (await res.json()) as { syncedAt: number; changes: Change[] };
}

async function serverItem(userId: number, dataType: string, itemId: string) {
  const [row] = (await getSql()`
    SELECT data, updated_at, deleted FROM sync_items
    WHERE user_id = ${userId} AND data_type = ${dataType} AND item_id = ${itemId}
  `) as { data: unknown; updated_at: number | bigint; deleted: number }[];
  if (!row) return undefined;
  return {
    data: typeof row.data === 'string' ? JSON.parse(row.data) : row.data,
    updatedAt: Number(row.updated_at),
    deleted: !!row.deleted,
  };
}

const serverSingleton = (userId: number, dataType: string) => serverItem(userId, dataType, '_singleton');

const TOPICS = { topics: [{ id: 't1', name: 'Nåde' }], verseTopics: [], itemTopics: [] };

describe('serveren: null over ekte data krever at klienten har sett versjonen', () => {
  test('en ny enhet som sender null UTEN base, sletter ingenting — og får serverversjonen tilbake', async () => {
    await post('enhet-a', [{ dataType: 'topics', itemId: '_singleton', data: TOPICS, updatedAt: 1000 }]);

    // Nøyaktig det gamle sync.js sendte fra en ny enhet: null, nyere tidsstempel.
    const svar = await post('enhet-b', [{ dataType: 'topics', itemId: '_singleton', data: null, updatedAt: 5000 }]);

    const rad = await serverSingleton(API_USER, 'topics');
    expect(rad?.data).toEqual(TOPICS);
    expect(rad?.updatedAt).toBe(1000);
    // Klienten må få vite at serveren har noe — ellers står den med et hull.
    const tilbake = svar.changes.find((c) => c.dataType === 'topics');
    expect(tilbake?.data).toEqual(TOPICS);
  });

  test('null med en base som er ELDRE enn serverens versjon, avvises også', async () => {
    await post('enhet-b', [
      { dataType: 'topics', itemId: '_singleton', data: null, deleted: true, updatedAt: 6000, baseUpdatedAt: 999 },
    ]);
    expect((await serverSingleton(API_USER, 'topics'))?.data).toEqual(TOPICS);
  });

  test('en BEVISST sletting fra en enhet som har sett versjonen, godtas', async () => {
    await post('enhet-a', [
      { dataType: 'topics', itemId: '_singleton', data: null, deleted: true, updatedAt: 7000, baseUpdatedAt: 1000 },
    ]);
    const rad = await serverSingleton(API_USER, 'topics');
    expect(rad?.deleted).toBe(true);
    expect(rad?.updatedAt).toBe(7000);
  });

  test('null over en allerede slettet verdi er ingen konflikt', async () => {
    const svar = await post('enhet-b', [{ dataType: 'topics', itemId: '_singleton', data: null, updatedAt: 8000 }]);
    expect((await serverSingleton(API_USER, 'topics'))?.data).toBeNull();
    expect(svar.changes.find((c) => c.dataType === 'topics')).toBeUndefined();
  });

  test('en vanlig skriving (ikke null) følger fortsatt nyeste-vinner', async () => {
    await post('enhet-b', [{ dataType: 'settings', itemId: '_singleton', data: { fontSize: 18 }, updatedAt: 1000 }]);
    await post('enhet-a', [{ dataType: 'settings', itemId: '_singleton', data: { fontSize: 20 }, updatedAt: 2000 }]);
    expect((await serverSingleton(API_USER, 'settings'))?.data).toEqual({ fontSize: 20 });
  });
});

// ── To nettleserprofiler mot samme bruker ─────────────────────────────

const base = () => server.url.origin;

/**
 * Logger profilen inn og åpner `path`. Cookien må settes på opprinnelsen først,
 * og det skjer på en side UTEN øyer: en vanlig side starter sin egen synk, og
 * da vet verken `waitForSync` eller `holdSync` hvilken av de to de traff (#155).
 */
async function openSignedIn(chrome: Chrome, path: string): Promise<Page> {
  const page = await chrome.open(`${base()}/robots.txt`);
  await page.evaluate(() => {
    document.cookie = 'fv-session=ny-enhet-chrome; path=/';
  });
  await page.navigate(`${base()}${path}`);
  return page;
}

/**
 * Venter til en synk som STARTET etter `after` er ferdig og utboksen er tom.
 * `bible-last-sync` er serverens `syncedAt` og skrives først når svaret er
 * anvendt, så den er det eneste merket som sier at hele runden — også
 * gjenoppbyggingen — er over. `after` er et `Date.now()` tatt FØR handlingen:
 * en profil som har synket før, har alt et merke, og å vente på «større enn
 * null» ville målt forrige sidelast. Server og test går på samme klokke.
 */
async function waitForSync(page: Page, after: number): Promise<void> {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    const done = await page.evaluate((a: number) => {
      const last = Number(JSON.parse(localStorage.getItem('bible-last-sync') || '0'));
      const pending = JSON.parse(localStorage.getItem('bible-sync-pending') || '[]');
      return last > a && pending.length === 0;
    }, after);
    if (done) return;
    await Bun.sleep(100);
  }
  throw new Error('Synken ble aldri ferdig');
}

const local = (page: Page, key: string) =>
  page.evaluate((k: string) => JSON.parse(localStorage.getItem(k) || 'null'), key);

describe('to enheter, samme bruker, i ekte Chrome', () => {
  let a: Chrome;
  let b: Chrome;

  beforeAll(async () => {
    await cleanup();
    a = await Chrome.launch();
    b = await Chrome.launch();
  }, 90_000);

  afterAll(async () => {
    await a?.close();
    await b?.close();
  });

  const SETTINGS = { fontSize: 21, layoutMode: 'reading' };

  test('emner og innstillinger fra A overlever at B åpnes første gang', async () => {
    let t0 = Date.now();
    const pageA = await openSignedIn(a, '/nb/emner');
    await waitForSync(pageA, t0);

    // Brukeren lager et emne og endrer en innstilling på A (gjennom de
    // patchede setItem-ene, akkurat som øyene gjør).
    t0 = Date.now();
    await pageA.evaluate(
      (t: unknown, s: unknown) => {
        localStorage.setItem('bible-topics', JSON.stringify(t));
        localStorage.setItem('bible-settings', JSON.stringify(s));
      },
      TOPICS,
      SETTINGS,
    );
    await waitForSync(pageA, t0);
    expect((await serverSingleton(CHROME_USER, 'topics'))?.data).toEqual(TOPICS);

    // B: en helt ny profil, aldri synket.
    t0 = Date.now();
    const pageB = await openSignedIn(b, '/nb/emner');
    await waitForSync(pageB, t0);
    expect(await local(pageB, 'bible-topics')).toEqual(TOPICS);
    expect(await local(pageB, 'bible-settings')).toEqual(SETTINGS);

    // Serveren har dem fortsatt …
    expect((await serverSingleton(CHROME_USER, 'topics'))?.data).toEqual(TOPICS);
    expect((await serverSingleton(CHROME_USER, 'settings'))?.data).toEqual(SETTINGS);

    // … og A, lastet på nytt, har dem også.
    t0 = Date.now();
    await pageA.navigate(`${base()}/nb/emner`);
    await waitForSync(pageA, t0);
    expect(await local(pageA, 'bible-topics')).toEqual(TOPICS);
    expect(await local(pageA, 'bible-settings')).toEqual(SETTINGS);
    // Og emnet står i lista brukeren ser, ikke bare i lagringen.
    await pageA.navigate(`${base()}/nb/emner`);
    expect(await pageA.evaluate(() => document.body.textContent?.includes('Nåde') ?? false)).toBe(true);

    await pageA.close();
    await pageB.close();
  });

  test('en BEVISST sletting på A synkes fortsatt til B', async () => {
    // Leseposisjonen er singletonen med en ekte slett-knapp (home.js: ×).
    const POS = { bookSlug: '1-mosebok', chapter: 3, verse: 1 };
    let t0 = Date.now();
    const pageA = await openSignedIn(a, '/nb/emner');
    await waitForSync(pageA, t0);
    t0 = Date.now();
    await pageA.evaluate((p: unknown) => localStorage.setItem('bible-reading-position', JSON.stringify(p)), POS);
    await waitForSync(pageA, t0);

    t0 = Date.now();
    const pageB = await openSignedIn(b, '/nb/emner');
    await waitForSync(pageB, t0);
    expect(await local(pageB, 'bible-reading-position')).toEqual(POS);

    // Slett på A, som knappen gjør, og last siden på nytt (knappen gjør det også).
    t0 = Date.now();
    await pageA.evaluate(() => localStorage.removeItem('bible-reading-position'));
    await pageA.navigate(`${base()}/nb/emner`);
    await waitForSync(pageA, t0);
    expect((await serverSingleton(CHROME_USER, 'readingPosition'))?.deleted).toBe(true);
    expect(await local(pageA, 'bible-reading-position')).toBeNull();

    t0 = Date.now();
    await pageB.navigate(`${base()}/nb/emner`);
    await waitForSync(pageB, t0);
    expect(await local(pageB, 'bible-reading-position')).toBeNull();

    // Emnene ble ikke tatt med i dragsuget.
    expect(await local(pageB, 'bible-topics')).toEqual(TOPICS);

    await pageA.close();
    await pageB.close();
  });

  // With a slow answer the test above failed too (#155): a reading position set
  // right after a page load was gone. The answer describes the server BEFORE
  // the change, and the client wrote it over the change and emptied the outbox.
  // The answer is held here, so the change always lands in that window.
  test('a change made while a sync is under way survives the answer', async () => {
    const POS = { bookSlug: '2-mosebok', chapter: 4, verse: 2 };
    const KEPT = { bookId: 1, chapter: 1, verse: 1, addedAt: 1000 };
    const REGRETTED = { bookId: 1, chapter: 1, verse: 2, addedAt: 2000 };
    const change = (page: Page, position: unknown, favorites: unknown) =>
      page.evaluate(
        (p: unknown, f: unknown) => {
          if (p === null) localStorage.removeItem('bible-reading-position');
          else localStorage.setItem('bible-reading-position', JSON.stringify(p));
          localStorage.setItem('bible-favorites', JSON.stringify(f));
        },
        position,
        favorites,
      );

    let t0 = Date.now();
    const page = await openSignedIn(a, '/nb/emner');
    await waitForSync(page, t0);

    // During the full sync of a page load: a singleton and a list item are new.
    t0 = Date.now();
    let hold = holdSync();
    await page.navigate(`${base()}/nb/emner`);
    await hold.arrived;
    await change(page, POS, [KEPT]);
    // Past the change's own 250 ms timer: it finds the sync busy and gives up.
    await Bun.sleep(500);
    hold.release();
    await waitForSync(page, t0);
    expect(await local(page, 'bible-reading-position')).toEqual(POS);
    expect(await local(page, 'bible-favorites')).toEqual([KEPT]);
    expect((await serverSingleton(CHROME_USER, 'readingPosition'))?.data).toEqual(POS);
    expect((await serverItem(CHROME_USER, 'favorites', '1-1-1'))?.data).toEqual(KEPT);

    // During a push: what is being pushed is taken away again.
    t0 = Date.now();
    hold = holdSync();
    await change(page, { ...POS, verse: 9 }, [KEPT, REGRETTED]);
    await hold.arrived;
    await change(page, null, [KEPT]);
    hold.release();
    await waitForSync(page, t0);
    expect((await serverSingleton(CHROME_USER, 'readingPosition'))?.deleted).toBe(true);
    expect((await serverItem(CHROME_USER, 'favorites', '1-1-2'))?.deleted).toBe(true);
    expect((await serverItem(CHROME_USER, 'favorites', '1-1-1'))?.deleted).toBe(false);

    // And the next page load does not bring any of it back.
    t0 = Date.now();
    await page.navigate(`${base()}/nb/emner`);
    await waitForSync(page, t0);
    expect(await local(page, 'bible-reading-position')).toBeNull();
    expect(await local(page, 'bible-favorites')).toEqual([KEPT]);

    await page.close();
  });

  // The local copy such a change is made on may be older than the server's, or
  // empty: topics and settings are one blob each, so pushing that copy would
  // wipe what the other devices have saved.
  test('a change made during the first sync of a new device wipes nothing from the others', async () => {
    const theirs = { bookId: 2, chapter: 1, verse: 1, addedAt: 3000 };
    const mine = { bookId: 2, chapter: 1, verse: 2, addedAt: 4000 };
    const now = Date.now();
    const fromOtherDevice = (changes: Change[]) =>
      post('other-device', changes, 0, { ...AUTH, cookie: 'fv-session=ny-enhet-chrome' });
    await fromOtherDevice([
      { dataType: 'topics', itemId: '_singleton', data: TOPICS, updatedAt: now },
      { dataType: 'settings', itemId: '_singleton', data: SETTINGS, updatedAt: now },
      { dataType: 'favorites', itemId: '2-1-1', data: theirs, updatedAt: now },
      { dataType: 'readingProgress', itemId: '2-1', data: { firstAt: 1000, lastAt: 2000, count: 5, opens: 6 }, updatedAt: now },
    ]);

    let t0 = Date.now();
    const page = await openSignedIn(b, '/nb/emner');
    await waitForSync(page, t0);
    await page.evaluate(() => localStorage.clear());
    t0 = Date.now();
    const hold = holdSync();
    await page.navigate(`${base()}/nb/emner`);
    await hold.arrived;
    const added = { id: 't2', name: 'Håp' };
    await page.evaluate(
      (topic: unknown, favorite: unknown) => {
        localStorage.setItem('bible-topics', JSON.stringify({ topics: [topic], verseTopics: [], itemTopics: [] }));
        localStorage.setItem('bible-settings', JSON.stringify({ fontSize: 30 }));
        localStorage.setItem('bible-favorites', JSON.stringify([favorite]));
        // The chapter is opened here for the first time, as far as this device knows.
        const opened = { firstAt: null, lastAt: 3000, count: 0, opens: 1 };
        localStorage.setItem('bible-reading-progress', JSON.stringify({ '2-1': opened }));
      },
      added,
      mine,
    );
    hold.release();
    await waitForSync(page, t0);

    const topics = { ...TOPICS, topics: [...TOPICS.topics, added] };
    const settings = { ...SETTINGS, fontSize: 30 };
    expect((await serverSingleton(CHROME_USER, 'topics'))?.data).toEqual(topics);
    expect((await serverSingleton(CHROME_USER, 'settings'))?.data).toEqual(settings);
    expect((await serverItem(CHROME_USER, 'favorites', '2-1-1'))?.deleted).toBe(false);
    expect((await serverItem(CHROME_USER, 'favorites', '2-1-2'))?.data).toEqual(mine);
    // And here at once, not only after the next page load.
    expect(await local(page, 'bible-topics')).toEqual(topics);
    expect(await local(page, 'bible-settings')).toEqual(settings);
    const favorites = (await local(page, 'bible-favorites')) as unknown[];
    expect(favorites).toContainEqual(theirs);
    expect(favorites).toContainEqual(mine);
    // Five readings elsewhere are still five: the reading map would otherwise show the chapter as unread.
    const read = { firstAt: 1000, lastAt: 3000, count: 5, opens: 6 };
    expect(((await local(page, 'bible-reading-progress')) as Record<string, unknown>)['2-1']).toEqual(read);
    expect((await serverItem(CHROME_USER, 'readingProgress', '2-1'))?.data).toEqual(read);

    // The same on a device with an older copy. A reading position is one value:
    // book from one device and verse from another is a place nobody has read.
    const positionMeanwhile = async (elsewhere: unknown, here: unknown) => {
      const t = Date.now();
      await fromOtherDevice([{ dataType: 'readingPosition', itemId: '_singleton', data: elsewhere, updatedAt: t }]);
      const held = holdSync();
      await page.navigate(`${base()}/nb/emner`);
      await held.arrived;
      await page.evaluate((p: unknown) => {
        if (p === null) localStorage.removeItem('bible-reading-position');
        else localStorage.setItem('bible-reading-position', JSON.stringify(p));
      }, here);
      held.release();
      await waitForSync(page, t);
      return [
        await local(page, 'bible-reading-position'),
        (await serverSingleton(CHROME_USER, 'readingPosition'))?.data,
      ];
    };
    const seen = { bookSlug: '2-mosebok', chapter: 4, verse: 2 };
    const moved = { ...seen, verse: 9 };
    const elsewhere = { bookSlug: 'matteus', chapter: 5, verse: 1 };
    await positionMeanwhile(elsewhere, seen);
    expect(await positionMeanwhile(elsewhere, moved)).toEqual([moved, moved]);
    // Removing it here does not remove a position this device has never seen (#132).
    expect(await positionMeanwhile(elsewhere, null)).toEqual([elsewhere, elsewhere]);

    await page.close();
  });
});
