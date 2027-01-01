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

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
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
// One each for the tests of #370: the API takes 30 calls a minute per user.
const REPLAY_USER = testUserId(20);
const SIMULTANEOUS_USER = testUserId(21);
const OFFLINE_USER = testUserId(22);
const USERS = [API_USER, CHROME_USER, REPLAY_USER, SIMULTANEOUS_USER, OFFLINE_USER];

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

/**
 * How `/api/sync` fails while set. `down`: the call never reaches the server, as
 * when the network is gone. `unanswered`: the server saves it, but the page never
 * gets the answer, as when the reader leaves while the call is on its way.
 */
let syncFailure: 'down' | 'unanswered' | null = null;
/** The numbers the page has put on its singletons. */
const sentNumbers: number[] = [];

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
    replay: () => kontoUser({ id: REPLAY_USER, plus: true, plusUntil: '2099-01-01T00:00:00.000Z' }),
    simultaneous: () => kontoUser({ id: SIMULTANEOUS_USER, plus: true, plusUntil: '2099-01-01T00:00:00.000Z' }),
    offline: () => kontoUser({ id: OFFLINE_USER, plus: true, plusUntil: '2099-01-01T00:00:00.000Z' }),
  });
  app = createApp();
  await ensureSchema(getSql());
  await cleanup();
  server = startServer({
    async fetch(req) {
      const isSync = new URL(req.url).pathname === '/api/sync';
      if (isSync) {
        const { changes } = (await req.clone().json()) as { changes: Change[] };
        sentNumbers.push(...changes.filter((ch) => ch.itemId === '_singleton').map((ch) => ch.updatedAt));
      }
      if (isSync && syncFailure === 'down') return new Response(null, { status: 503 });
      const res = await app.fetch(req);
      if (isSync && syncFailure === 'unanswered') return new Response(null, { status: 503 });
      if (heldSync && isSync) {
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
  base?: unknown;
  unanswered?: number[];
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

// The device says which version its copy was made from, and the server replays
// only the difference when it has a newer one (#370).
describe('the server: a write on a copy older than its own is replayed on top', () => {
  const topic = (id: string, name = id) => ({ id, name });
  const link = (topicId: string) => ({ itemType: 'verse', itemId: '1-1-1', topicId });
  const topics = (list: unknown[], itemTopics: unknown[] = []) => ({ topics: list, verseTopics: [], itemTopics });
  const saved = (dataType = 'topics') => serverSingleton(REPLAY_USER, dataType);
  const push = async (change: Partial<Change>) => {
    const full = { dataType: 'topics', itemId: '_singleton', data: null, updatedAt: 0, ...change };
    const { changes } = await post('device', [full], 0, { ...AUTH, cookie: 'fv-session=replay' });
    return changes.find((c) => c.dataType === full.dataType);
  };

  beforeEach(cleanup);

  // The reader leaves while two pushes are on their way, so neither is answered. The first was put on
  // top of what the other device had, and the number that result got was the second one's (#635).
  test('a replayed version never has the number of a push from the client', async () => {
    await push({ data: topics([topic('theirs')]), updatedAt: 2999, baseUpdatedAt: 0 });
    const mine = { data: topics([topic('mine')]), baseUpdatedAt: 0 };
    await push({ ...mine, updatedAt: 2998 });
    await push({ ...mine, updatedAt: 3000, unanswered: [2998] });
    await push({ ...mine, updatedAt: 3400, unanswered: [2998, 3000] });
    expect((await saved())?.data).toEqual(topics([topic('theirs'), topic('mine')]));
    expect((await saved())!.updatedAt % 2).toBe(1);
  });

  test('both devices added, edited and removed something: all of it is kept', async () => {
    const before = topics([topic('a'), topic('b')], [link('a'), link('b')]);
    await push({ data: before, updatedAt: 1000, baseUpdatedAt: 0 });
    // The other device renames a, adds c and takes away the link to b.
    const theirs = topics([topic('a', 'renamed'), topic('b'), topic('c')], [link('a')]);
    await push({ data: theirs, updatedAt: 2000, baseUpdatedAt: 1000, base: before });
    // This one, offline meanwhile, adds d and takes away the link to a.
    const mine = topics([topic('a'), topic('b'), topic('d')], [link('b')]);
    const answer = await push({ data: mine, updatedAt: 3000, baseUpdatedAt: 1000, base: before });

    const all = topics([topic('a', 'renamed'), topic('b'), topic('c'), topic('d')], []);
    expect((await saved())?.data).toEqual(all);
    // In the same answer, with the number it is saved under: not the one this device sent.
    expect(answer?.data).toEqual(all);
    expect(answer?.updatedAt).toBe((await saved())!.updatedAt);
    expect(answer?.updatedAt).toBeGreaterThan(3000);
  });

  test('the same setting changed on both: the last one, and only that setting', async () => {
    const before = { fontSize: 'small', layoutMode: 'normal' };
    const settings = { dataType: 'settings', baseUpdatedAt: 1000, base: before };
    await push({ dataType: 'settings', data: before, updatedAt: 1000, baseUpdatedAt: 0 });
    await push({ ...settings, data: { fontSize: 'medium', layoutMode: 'reading' }, updatedAt: 2000 });
    await push({ ...settings, data: { ...before, fontSize: 'large' }, updatedAt: 3000 });
    expect((await saved('settings'))?.data).toEqual({ fontSize: 'large', layoutMode: 'reading' });
  });

  test('a reading position is one value, never the book from one device and the verse from another', async () => {
    const [seen, theirs, mine] = [
      { bookSlug: '1-mosebok', chapter: 1, verse: 1 },
      { bookSlug: 'matteus', chapter: 5, verse: 1 },
      { bookSlug: '1-mosebok', chapter: 1, verse: 9 },
    ];
    const position = { dataType: 'readingPosition', baseUpdatedAt: 1000, base: seen };
    await push({ dataType: 'readingPosition', data: seen, updatedAt: 1000, baseUpdatedAt: 0 });
    await push({ ...position, data: theirs, updatedAt: 2000 });
    // Not moved here: the other device's place stands.
    await push({ ...position, data: seen, updatedAt: 3000 });
    expect((await saved('readingPosition'))?.data).toEqual(theirs);
    await push({ ...position, data: mine, updatedAt: 4000 });
    expect((await saved('readingPosition'))?.data).toEqual(mine);
  });

  test('a device whose clock is behind is not ignored, and the number never goes down', async () => {
    await push({ data: topics([topic('a')]), updatedAt: 9000, baseUpdatedAt: 0 });
    const answer = await push({ data: topics([]), updatedAt: 500, baseUpdatedAt: 9000, base: topics([topic('a')]) });
    expect((await saved())?.data).toEqual(topics([]));
    expect((await saved())?.updatedAt).toBeGreaterThan(9000);
    expect(answer?.updatedAt).toBe((await saved())!.updatedAt);
  });

  test('a deletion that names another version than the server has is refused, also a higher number', async () => {
    await push({ data: TOPICS, updatedAt: 1000, baseUpdatedAt: 0 });
    const answer = await push({ data: null, deleted: true, updatedAt: 5000, baseUpdatedAt: 2000 });
    expect((await saved())?.data).toEqual(TOPICS);
    expect(answer?.data).toEqual(TOPICS);
  });

  test('undone after a push that got no answer: the undo holds, for a write and for a deletion', async () => {
    const before = topics([topic('a')]);
    const offline = { baseUpdatedAt: 1000, base: before };
    await push({ data: before, updatedAt: 1000, baseUpdatedAt: 0 });
    await push({ ...offline, data: topics([topic('a'), topic('b')]), updatedAt: 2000 });
    // The device never heard about 2000, nor whether 2500 arrived.
    await push({ ...offline, data: before, updatedAt: 3000, unanswered: [2000, 2500] });
    expect((await saved())?.data).toEqual(before);
    await push({ ...offline, data: null, deleted: true, updatedAt: 4000, unanswered: [2000, 2500, 3000] });
    expect((await saved())?.deleted).toBe(true);
  });

  test('changed here after another device deleted the value: only the change is saved', async () => {
    const before = topics([topic('a')]);
    await push({ data: before, updatedAt: 1000, baseUpdatedAt: 0 });
    await push({ data: null, deleted: true, updatedAt: 2000, baseUpdatedAt: 1000 });
    await push({ data: topics([topic('a'), topic('b')]), updatedAt: 3000, baseUpdatedAt: 1000, base: before });
    expect(await saved()).toMatchObject({ data: { topics: [topic('b')] }, deleted: false });
  });

  test('a number without its content, from the old sync.js: nothing of the other device is removed', async () => {
    const before = topics([topic('a')]);
    await push({ data: before, updatedAt: 1000, baseUpdatedAt: 0 });
    await push({ data: topics([topic('a'), topic('b')]), updatedAt: 2000, baseUpdatedAt: 1000, base: before });
    await push({ data: topics([topic('a'), topic('c')]), updatedAt: 3000, baseUpdatedAt: 1000 });
    expect((await saved())?.data).toEqual(topics([topic('a'), topic('b'), topic('c')]));
  });

  test('several devices at the same moment, the first value ever and later ones: nobody is lost', async () => {
    const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
    const savedTopics = async () => (await serverSingleton(SIMULTANEOUS_USER, 'topics'))!;
    const savedIds = async () => ((await savedTopics()).data as typeof TOPICS).topics.map((x) => x.id).toSorted();
    // With a favourite first, as a real push has: reading it fixes what the rest of
    // the transaction sees. And in opposite orders, which must not end as a deadlock:
    // the outbox has them in the order they were changed.
    const pushAll = (changes: Omit<Change, 'dataType' | 'itemId'>[]) =>
      Promise.all(
        changes.map((change, i) => {
          const { updatedAt } = change;
          const favorite = { dataType: 'favorites', itemId: `f${updatedAt}`, data: {}, updatedAt };
          const both = ['topics', 'settings'].map((dataType) => ({ dataType, itemId: '_singleton', ...change }));
          return post('device', [favorite, ...(i % 2 ? both : both.toReversed())], 0, {
            ...AUTH,
            cookie: 'fv-session=simultaneous',
          });
        }),
      );
    await pushAll(ids.map((id, i) => ({ data: topics([topic(id)]), updatedAt: 1000 + i, baseUpdatedAt: 0 })));
    expect(await savedIds()).toEqual(ids);

    const { data, updatedAt } = await savedTopics();
    const before = data as typeof TOPICS;
    const more = ids.map((id) => `${id}2`);
    await pushAll(
      more.map((id, i) => ({
        data: { ...before, topics: [...before.topics, topic(id)] },
        updatedAt: 9000 + i,
        baseUpdatedAt: updatedAt,
        base: before,
      })),
    );
    expect(await savedIds()).toEqual([...ids, ...more].toSorted());
  });
});

// ── To nettleserprofiler mot samme bruker ─────────────────────────────

const base = () => server.url.origin;

/**
 * Logger profilen inn og åpner `path`. Cookien må settes på opprinnelsen først,
 * og det skjer på en side UTEN øyer: en vanlig side starter sin egen synk, og
 * da vet verken `waitForSync` eller `holdSync` hvilken av de to de traff (#155).
 */
async function openSignedIn(chrome: Chrome, path: string, session = 'ny-enhet-chrome'): Promise<Page> {
  const page = await chrome.open(`${base()}/robots.txt`);
  await page.evaluate((s: string) => {
    document.cookie = `fv-session=${s}; path=/`;
  }, session);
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

  // The change is made before any call has got through, on a copy older than the
  // server's. Topics and settings are one blob each, and that copy replaced what
  // the other devices had saved (#370).
  test('a change made before the first sync, or while offline, neither wipes nor is lost', async () => {
    const topics = (...names: string[]) => ({ ...TOPICS, topics: names.map((name) => ({ id: name, name })) });
    /** Another device, which has seen what the server has. */
    const elsewhere = async (values: Record<string, unknown>) => {
      const changes = await Promise.all(
        Object.entries(values).map(async ([dataType, data]) => ({
          dataType,
          itemId: '_singleton',
          data,
          updatedAt: Date.now(),
          baseUpdatedAt: (await serverSingleton(OFFLINE_USER, dataType))?.updatedAt ?? 0,
        })),
      );
      await post('other-device', changes, 0, { ...AUTH, cookie: 'fv-session=offline' });
    };
    const save = (page: Page, values: { topics: unknown; settings: unknown }) =>
      page.evaluate((v: { topics: unknown; settings: unknown }) => {
        localStorage.setItem('bible-topics', JSON.stringify(v.topics));
        localStorage.setItem('bible-settings', JSON.stringify(v.settings));
      }, values);
    /** The next page load, with the network back: what is here, which the server has too. */
    const synced = async (page: Page) => {
      const t0 = Date.now();
      syncFailure = null;
      await page.navigate(`${base()}/nb/emner`);
      await waitForSync(page, t0);
      const both = { topics: await local(page, 'bible-topics'), settings: await local(page, 'bible-settings') };
      expect((await serverSingleton(OFFLINE_USER, 'topics'))?.data).toEqual(both.topics);
      expect((await serverSingleton(OFFLINE_USER, 'settings'))?.data).toEqual(both.settings);
      return both;
    };

    try {
      // A new device: nothing is stored here, and the first sync has not got through.
      await elsewhere({ topics: topics('Nåde', 'Tro'), settings: { fontSize: 'large', layoutMode: 'reading' } });
      syncFailure = 'down';
      const page = await openSignedIn(b, '/nb/emner', 'offline');
      await page.evaluate(() => localStorage.clear());
      await page.navigate(`${base()}/nb/emner`);
      await save(page, { topics: topics('Håp'), settings: { showVerseFootnotes: false } });
      expect(await synced(page)).toEqual({
        topics: topics('Nåde', 'Tro', 'Håp'),
        settings: { fontSize: 'large', layoutMode: 'reading', showVerseFootnotes: false },
      });

      // Offline while another device saves: both add and remove a topic, and change a setting.
      syncFailure = 'down';
      await save(page, {
        topics: topics('Tro', 'Håp', 'Fred'),
        settings: { fontSize: 'small', layoutMode: 'reading', showVerseFootnotes: false },
      });
      await elsewhere({
        topics: topics('Nåde', 'Håp', 'Glede'),
        settings: { fontSize: 'large', layoutMode: 'normal', showVerseFootnotes: false },
      });
      const merged = {
        topics: topics('Håp', 'Glede', 'Fred'),
        settings: { fontSize: 'small', layoutMode: 'normal', showVerseFootnotes: false },
      };
      expect(await synced(page)).toEqual(merged);

      // A push gets through but its answer does not, and the reader undoes the change.
      syncFailure = 'unanswered';
      await save(page, {
        topics: topics('Håp', 'Glede', 'Fred', 'Angret'),
        settings: { ...merged.settings, fontSize: 'medium' },
      });
      const deadline = Date.now() + 20_000;
      while (!JSON.stringify((await serverSingleton(OFFLINE_USER, 'topics'))?.data).includes('Angret')) {
        if (Date.now() > deadline) throw new Error('The push never reached the server');
        await Bun.sleep(50);
      }
      syncFailure = 'down';
      await save(page, merged);
      await Bun.sleep(500); // past the 250 ms timer: this push fails too, and does not hide the first
      expect(await synced(page)).toEqual(merged);
      // Even numbers are the client's, odd ones the server's own (#635).
      expect(sentNumbers.length).toBeGreaterThan(0);
      expect(sentNumbers.filter((n) => n % 2)).toEqual([]);

      await page.close();
    } finally {
      syncFailure = null;
    }
  });

  // The service worker still has the module from the last visit. The new sync.js
  // used to get that one, and an import it does not export stopped the whole
  // script: what the reader changed was never sent. The import map gives sync.js
  // the module of its own version (sw-module-versions.test.ts has every script).
  test('a replay-change.js left from the last visit is not used, and a change is sent', async () => {
    const page = await openSignedIn(b, '/nb/emner', 'offline');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      const cache = await caches.open('bibel-static-v1');
      // The exports as they were in #155.
      const old = 'export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b); export const replayChange = (before, now) => now;';
      await cache.put('/js/replay-change.js', new Response(old, { headers: { 'content-type': 'text/javascript' } }));
    });
    let t0 = Date.now();
    await page.navigate(`${base()}/nb/emner`);
    // The old one takes no notice of what the server has: two parameters, not three.
    const parameters = await page.evaluate(async () => (await import('/js/replay-change.js' as string)).replayChange.length);
    expect(parameters).toBe(3);
    await waitForSync(page, t0);

    t0 = Date.now();
    const topics = { ...TOPICS, topics: [{ id: 'old-copy', name: 'Tålmod' }] };
    await page.evaluate((v: unknown) => localStorage.setItem('bible-topics', JSON.stringify(v)), topics);
    await waitForSync(page, t0);
    expect((await serverSingleton(OFFLINE_USER, 'topics'))?.data).toEqual(topics);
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
