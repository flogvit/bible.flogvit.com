// Lesekart-siden for en INNLOGGET plus-bruker (GitHub #16): SSR-en skal lese
// ekte readingProgress-rader og vise dem som tall og varmekart. Gratisbrukere
// får siden, men uten data (husking = plus).

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { testUserId } from './test-users.ts';
import { createApp } from '../src/app.ts';
import { getSql, closeSql } from '../src/lib/db.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const TEST_USER_ID = testUserId(4);
let mock: ReturnType<typeof Bun.serve>;
let app: ReturnType<typeof createApp>;

const PLUS = { cookie: 'fv-session=plus' };
const FREE = { cookie: 'fv-session=gratis' };

const userJson = (plus: boolean) =>
  kontoUser({ id: TEST_USER_ID, plus, plusUntil: plus ? '2099-01-01T00:00:00.000Z' : null });

async function seed(itemId: string, data: unknown) {
  const sql = getSql();
  await sql`
    INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
    VALUES (${TEST_USER_ID}, 'readingProgress', ${itemId}, ${JSON.stringify(data)}, ${Date.now()}, 0)
  `;
}

beforeAll(async () => {
  mock = startMockKonto(
    { plus: () => userJson(true), gratis: () => userJson(false) },
    () => new Response('unauthorized', { status: 401 }),
  );
  await ensureSchema(getSql());
  const sql = getSql();
  await sql`DELETE FROM sync_items WHERE user_id = ${TEST_USER_ID}`;

  // 1 Mos 1-2 lest, 1 Mos 3 lest fem ganger, Matt 1 lest uten tidspunkt,
  // Matt 2 kun delvis (skal ikke telle som lest).
  await seed('1-1', { firstAt: 1000, lastAt: 1000, count: 1, opens: 2 });
  await seed('1-2', { firstAt: 1000, lastAt: 2000, count: 1, opens: 1 });
  await seed('1-3', { firstAt: 1000, lastAt: 3000, count: 5, opens: 9 });
  await seed('40-1', { firstAt: null, lastAt: null, count: 1, opens: 1 });
  await seed('40-2', { firstAt: null, lastAt: null, count: 0, opens: 3, verses: '1-4' });

  app = createApp();
});

afterAll(async () => {
  const sql = getSql();
  await sql`DELETE FROM sync_items WHERE user_id = ${TEST_USER_ID}`;
  mock.stop(true);
  await closeSql();
});

describe('/lesekart', () => {
  test('plus-bruker ser antall leste kapitler (delvis lest teller ikke)', async () => {
    const html = await (await app.request('/nb/lesekart', { headers: PLUS })).text();
    expect(html).toContain('data-stat-chapters="true">4<');
  });

  /** The levels of the chapters of one book, in order. */
  const levels = async (bookId: number) => {
    const html = await (await app.request('/nb/lesekart', { headers: PLUS })).text();
    const open = html.split(`id="rm-${bookId}"`)[1]!.split('</section>')[0]!;
    return [...open.matchAll(/data-level="([\d.]+)" data-chapter="\d+"/g)].map((m) => m[1]);
  };

  test('gjenlest kapittel får høyere intensitet enn engangslest', async () => {
    expect((await levels(1)).slice(0, 4)).toEqual(['1', '1', '3', '0']);
  });

  test('delvis lest kapittel har sitt eget nivå', async () => {
    expect((await levels(40)).slice(0, 3)).toEqual(['1', '0.5', '0']);
  });

  test('gratisbruker får siden, men uten framdrift', async () => {
    const res = await app.request('/nb/lesekart', { headers: FREE });
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('data-stat-chapters="true">0<');
  });

  // «En leseplan blir bare et spørsmål mot kartet» (#16): forslaget utledes av
  // dekningen, og planene gjenbrukes som kapittelsett.
  test('plus-bruker med framdrift får neste kapittel, og hva som mangler', async () => {
    const html = await (await app.request('/nb/lesekart', { headers: PLUS })).text();
    expect(/class="rm-next"[\s\S]*?<\/a>/.exec(html)?.[0]).toMatch(/du mangler (\d+ kapitler|1 kapittel)/);
  });

  test('gratisbruker har ingen framdrift, og dermed ingen forslag', async () => {
    expect(await (await app.request('/nb/lesekart', { headers: FREE })).text()).not.toContain('class="rm-next"');
  });
});

// Motsatt vei av samme kobling: planen forteller hva du alt har lest, uten å
// røre sitt eget dag-regnskap.
describe('/leseplan viser dekning fra kartet', () => {
  test('plus-bruker ser hvor mye av planen som er lest fra før', async () => {
    const html = await (await app.request('/nb/leseplan', { headers: PLUS })).text();
    const covered = [...html.matchAll(/(\d+ av \d+) kapitler er lest fra før/g)];
    expect(covered.length).toBeGreaterThan(0);
  });

  test('gratisbruker ser ingen dekning — husking er plus', async () => {
    const html = await (await app.request('/nb/leseplan', { headers: FREE })).text();
    expect(html).not.toContain('lest fra før');
  });
});
