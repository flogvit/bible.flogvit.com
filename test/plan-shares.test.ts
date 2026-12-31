// A reading plan is shared by a link, as a manuscript is (#570): the owner can replace it and
// take it back, anybody can follow the plan, and what they follow is a copy of their own.

import { afterAll, beforeAll, beforeEach, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { testUserId } from './test-users.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { sharedPlan } from '../src/lib/shared-plan.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const OWNER = testUserId(30);
const FREE = testUserId(31);
const PLAN = {
  id: 'own-share-test', name: 'Sju dager med Rut', description: 'For oss i gruppa.', createdAt: 1, updatedAt: 2,
  readings: [
    { day: 4, chapters: [{ bookId: 8, chapter: 1 }, { bookId: 8, chapter: 2 }], text: 'Les **sakte**. [ref:Rut 1,16]' },
    { day: 2, chapters: [{ bookId: 43, chapter: 3, start: 16, end: 17 }] },
    { day: 9, chapters: [], text: '<img src=x onerror=alert(1)>' },
  ],
};
const headers = (who: string) => ({ cookie: `fv-session=plan-${who}`, 'content-type': 'application/json' });

let mock: ReturnType<typeof startMockKonto>;
let app: ReturnType<typeof createApp>;
let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;

const cleanup = async () => {
  for (const id of [OWNER, FREE]) {
    await getSql()`DELETE FROM devotional_shares WHERE user_id = ${id}`;
    await getSql()`DELETE FROM sync_items WHERE user_id = ${id}`;
  }
};
const keep = (userId: number, plan: object & { id: string }, deleted = false) => getSql()`
  INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
  VALUES (${userId}, 'readingPlans', ${plan.id}, ${JSON.stringify(plan)}, ${Date.now()}, ${deleted})
  ON DUPLICATE KEY UPDATE data = VALUES(data), deleted = VALUES(deleted)`;
const share = (body: object, who = 'owner') => app.request('/api/shares', { method: 'POST', headers: headers(who), body: JSON.stringify(body) });
const link = async (regenerate = false) => ((await (await share({ itemId: PLAN.id, regenerate })).json()) as { share: { token: string } }).share.token;
const status = async (token: string) => (await app.request(`/nb/delt/${token}`)).status;

beforeAll(async () => {
  mock = startMockKonto({ 'plan-owner': () => kontoUser({ id: OWNER, plus: true }), 'plan-free': () => kontoUser({ id: FREE, plus: false }) });
  app = createApp();
  await initBooks();
  await ensureSchema(getSql());
  server = startServer({ fetch: withRootSize(app.fetch) });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 90_000);
beforeEach(async () => {
  await cleanup();
  await keep(OWNER, PLAN);
});
afterAll(async () => {
  await cleanup();
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  mock.stop(true);
  await closeSql();
}, 30_000);

test('a subscriber makes the link; without a subscription, or for a plan of another, there is none', async () => {
  expect((await share({ itemId: PLAN.id })).status).toBe(200);
  expect((await share({ itemId: PLAN.id }, 'free')).status).toBe(402);
  expect((await share({ itemId: 'own-of-another' })).status).toBe(404);
  await keep(OWNER, { ...PLAN, id: 'own-a-copy', from: 'the-link-it-came-by' } as typeof PLAN);
  expect((await share({ itemId: 'own-a-copy' })).status).toBe(404);
});

test('whoever has the link sees the whole plan, in every language, and it is not kept or indexed', async () => {
  const token = await link();
  for (const lang of LOCALES) {
    const res = await app.request(`/${lang}/delt/${token}`);
    const html = await res.text();
    expect([res.status, res.headers.get('cache-control')]).toEqual([200, 'private, no-store']);
    expect(html).toContain('noindex');
    expect(html).toContain('Sju dager med Rut');
    expect([...html.matchAll(/data-day="(\d+)"/g)].map((m) => m[1])).toEqual(['1', '2', '3']);
    expect(html).toContain('<strong>sakte</strong>');
    expect(html).not.toContain('<img src=x');
    // Nothing of who made it.
    expect(html).not.toContain(PLAN.id);
  }
});

test('a new link ends the old one, and taking it back or deleting the plan ends it too', async () => {
  const first = await link();
  const second = await link(true);
  expect([await status(first), await status(second)]).toEqual([404, 200]);
  await app.request(`/api/shares/${PLAN.id}`, { method: 'DELETE', headers: headers('owner') });
  expect(await status(second)).toBe(404);
  const third = await link();
  await keep(OWNER, PLAN, true);
  expect(await status(third)).toBe(404);
});

test('what is no plan is not shown, and places that are not there are left out', () => {
  for (const data of [null, 'x', {}, { readings: 'x' }, { readings: [] }, { readings: [null, { chapters: [{ bookId: 99, chapter: 1 }] }] }]) expect(sharedPlan(data)).toBeNull();
  const chapters = [{ bookId: 43, chapter: 3, start: 30, end: 99 }, { bookId: 43, chapter: 22 }, { bookId: '43', chapter: 1.5 }, { bookId: 57, chapter: 1, start: -1 }];
  expect(sharedPlan({ name: 7, readings: [{ day: 3, chapters, text: 5 }] })).toEqual({
    name: '', description: '', readings: [{ day: 1, chapters: [{ bookId: 43, chapter: 3, start: 30, end: 36 }, { bookId: 57, chapter: 1 }] }],
  });
});

// ── In the browser ─────────────────────────────────────────────────

const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
const UNTIL = `const until = async (f) => { for (let i = 0; i < 100; i++) { const v = f(); if (v) return v; await new Promise((r) => setTimeout(r, 50)); } throw new Error('never: ' + f); };`;
const kept = (key: string) => run<any>(`return JSON.parse(localStorage.getItem('${key}'));`);

test('one without an account follows a copy, which stays when the link is taken back', async () => {
  const token = await link();
  await go(`/nb/delt/${token}`);
  await run(`localStorage.clear(); location.reload();`).catch(() => {});
  await go(`/nb/delt/${token}`);
  await run(`${UNTIL} (await until(() => document.querySelector('[data-plan-start]:not([hidden]) button'))).click(); await until(() => location.pathname.includes('/leseplan/egen/')).catch(() => {});`).catch(() => {});
  const [copy] = await kept('bible-reading-plans');
  expect(copy).toMatchObject({ name: PLAN.name, from: token });
  expect(copy.id).not.toBe(PLAN.id);

  await getSql()`DELETE FROM devotional_shares WHERE user_id = ${OWNER}`;
  await keep(OWNER, PLAN, true);
  await go(`/nb/leseplan/egen/${copy.id}`);
  expect(await run<string>(`${UNTIL} await until(() => !document.querySelector('[data-plan-today]').hidden); return document.querySelector('[data-plan-day]').textContent;`)).toBe('Dag 1/3');
  expect(await run<boolean>(`return Boolean(document.querySelector('.share-block'));`)).toBe(false);
  await run(`document.querySelector('[data-plan-done]').click();`);
  expect((await kept('readingPlanProgress'))[copy.id].completedDays).toEqual([1]);
  // It is on the front page, as other plans are.
  await go('/nb');
  expect(await run<string>(`${UNTIL} return (await until(() => { const row = document.getElementById('home-plan'); return !row.hidden && row; })).textContent;`)).toContain(PLAN.name);
});

test('the page of the link knows the reader who has a copy', async () => {
  const token = await link();
  await go('/nb/om');
  await run(`localStorage.setItem('bible-reading-plans', ${JSON.stringify(JSON.stringify([{ ...PLAN, id: 'own-mine', from: token }]))});`);
  await go(`/nb/delt/${token}`);
  expect(await run<string>(`${UNTIL} return new URL((await until(() => document.querySelector('[data-plan-mine]:not([hidden]) a'))).href).pathname;`)).toBe('/nb/leseplan/egen/own-mine');
});

test('without a subscription nothing but copies is kept', async () => {
  await go('/nb/om');
  const [plans, active, progress] = await run<unknown[]>(`
    localStorage.clear();
    const read = (k) => JSON.parse(localStorage.getItem(k));
    const copy = { id: 'own-a', from: 'x', readings: [] };
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('bible-reading-plans', [copy, { id: 'own-b', readings: [] }]);
    const none = read('bible-reading-plans');
    set('bible-reading-plans', [copy]);
    set('activeReadingPlan', 'romerbrevet');
    const other = read('activeReadingPlan');
    set('activeReadingPlan', 'own-a');
    set('readingPlanProgress', { 'own-a': { completedDays: [1] } });
    set('readingPlanProgress', { 'own-a': { completedDays: [1] }, romerbrevet: { completedDays: [1] } });
    set('bible-favorites', [1]);
    return [[none, read('bible-reading-plans')], [other, read('activeReadingPlan')], [read('readingPlanProgress'), read('bible-favorites')]];`);
  expect(plans).toEqual([null, [{ id: 'own-a', from: 'x', readings: [] }]]);
  expect(active).toEqual([null, 'own-a']);
  expect(progress).toEqual([{ 'own-a': { completedDays: [1] } }, null]);
});

test('the owner makes the link where the plan is, and is told that a copy stays', async () => {
  await page.navigate('about:blank');
  await go('/nb/om');
  await run(`document.cookie = 'fv-session=plan-owner; path=/'; localStorage.clear(); localStorage.setItem('bible-reading-plans', '[]');`);
  await go('/nb/leseplan');
  await run(`${UNTIL} await until(() => JSON.parse(localStorage.getItem('bible-reading-plans') ?? '[]').length > 0);`);
  await go(`/nb/leseplan/egen/${PLAN.id}`);
  const [hint, value] = await run<string[]>(`${UNTIL} const block = await until(() => document.querySelector('.share-block'));
    [...block.querySelectorAll('button')].find((b) => b.textContent === 'Lag lenke' || !b.hidden).click();
    const input = await until(() => block.querySelector('.share-link').value && block.querySelector('.share-link'));
    return [block.querySelector('.user-note').textContent, input.value];`);
  expect(hint).toContain('Du kan trekke tilbake lenken, men ikke kopiene');
  expect(await status(value!.split('/delt/')[1]!)).toBe(200);
  await run(`document.cookie = 'fv-session=; path=/; max-age=0'; localStorage.clear();`);
});
