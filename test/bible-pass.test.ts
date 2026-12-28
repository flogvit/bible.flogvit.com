// The pass for the Bible alone, and the apps' tokens (#414): what plus opens
// here, the pass opens too, and an app is the reader its token belongs to.
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getSql } from '../src/lib/db.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { testUserId } from './test-users.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const UID = testUserId(23);
const until = '2027-12-28T00:00:00.000Z';
let konto: ReturnType<typeof startMockKonto>;
const accountBefore = process.env.ACCOUNT_API_URL;

const clean = async () => {
  await getSql()`DELETE FROM sync_items WHERE user_id = ${UID}`;
  await getSql()`DELETE FROM sync_cursors WHERE user_id = ${UID}`;
};
beforeAll(async () => {
  konto = startMockKonto({
    'bible-pass': () => kontoUser({ id: UID, plus: false, passes: { bible: until } }),
    'other-pass': () => kontoUser({ id: UID, plus: false, passes: { puzzles: until } }),
    'has-plus': () => kontoUser({ id: UID, plus: true }),
    'has-nothing': () => kontoUser({ id: UID, plus: false }),
    broken: () => new Response('boom', { status: 502 }),
  });
  await clean();
});
afterAll(async () => {
  await clean();
  konto.stop(true);
  if (accountBefore === undefined) delete process.env.ACCOUNT_API_URL;
  else process.env.ACCOUNT_API_URL = accountBefore;
});

const cookie = (who: string) => ({ cookie: `fv-session=${who}` });
const token = (who: string) => ({ authorization: `Bearer ${who}` });
const sync = (headers: Record<string, string>, changes: unknown[] = []) =>
  app.request('/api/sync', {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ deviceId: 'pass-test', lastSyncAt: 0, changes }),
  });
const marker = (res: Response) => res.headers.getSetCookie().find((c) => c.startsWith('fv-auth='))?.match(/^fv-auth=(\d?)/)?.[1];

describe('who may keep things', () => {
  for (const [who, status, mark] of [['bible-pass', 200, '2'], ['has-plus', 200, '2'], ['other-pass', 402, '1'], ['has-nothing', 402, '1']] as const)
    test(`${who}: ${status} in the browser and in the app`, async () => {
      expect((await sync(cookie(who))).status).toBe(status);
      expect((await sync(token(who))).status).toBe(status);
      expect(marker(await app.request('/nb/innstillinger', { headers: cookie(who) }))).toBe(mark);
    });

  test('the reader with the pass has it open on the pages, without the word plus on the account', async () => {
    const own = async (who: string) => (await app.request('/nb/mine-vers', { headers: cookie(who) })).text();
    const [pass, plus, nothing] = await Promise.all(['bible-pass', 'has-plus', 'has-nothing'].map(own));
    // The offer of plus stands in the page for everybody, and is hidden for who has it.
    const offered = (page: string) => !/data-mine-out(="[^"]*")? hidden/.test(page);
    expect([offered(pass!), offered(plus!), offered(nothing!)]).toEqual([false, false, true]);
    expect([pass!.includes('account-chip-plus'), plus!.includes('account-chip-plus')]).toEqual([false, true]);
  });
});

describe('an app with a token', () => {
  test('what the app keeps, the browser of the same reader has, and the other way', async () => {
    const favorite = (verse: number) => ({ dataType: 'favorites', itemId: `43-3-${verse}`, data: { bookId: 43, chapter: 3, verse, addedAt: verse }, updatedAt: Date.now() });
    expect((await sync(token('bible-pass'), [favorite(16)])).status).toBe(200);
    const inBrowser = await (await sync(cookie('bible-pass'), [favorite(17)])).text();
    expect(inBrowser).toContain('43-3-16');
    expect(await (await sync(token('bible-pass'))).text()).toContain('43-3-17');
  });

  test('a token konto does not know is 401, and konto without an answer is 503, so the app keeps its token', async () => {
    expect((await sync(token('unknown'))).status).toBe(401);
    const res = await sync(token('broken'));
    expect([res.status, await res.json(), res.headers.get('retry-after')]).toEqual([503, { error: 'account_unavailable' }, '5']);
  });

  test('gets no cookies, and the cookie wins when both are there', async () => {
    expect((await sync(token('bible-pass'))).headers.getSetCookie()).toEqual([]);
    expect((await sync({ ...cookie('has-nothing'), ...token('has-plus') })).status).toBe(402);
  });

  // The pages lie in a cache for everybody, and it knows a reader by the cookie.
  test('a page is not made for a token', async () => {
    const page = await (await app.request('/nb/mine-vers', { headers: token('has-plus') })).text();
    expect(page).not.toContain('account-chip-in');
  });
});
