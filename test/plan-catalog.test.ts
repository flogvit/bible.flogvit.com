// The open catalogue has a shelf for reading plans (#571). A plan is sent in, frozen, read by a
// reviewer and found by everybody, as a manuscript is; starting it gives the reader a copy.

import { afterAll, beforeAll, beforeEach, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { testUserId } from './test-users.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const OWNER = testUserId(32);
const FREE = testUserId(33);
const TOKEN = 'plan-review-token';
const SHELF = '/manuskripter/katalog/leseplaner';
const PLAN = {
  id: 'own-catalog-test', name: 'Fjorten dager i Lukas', description: 'For den som er ny.', createdAt: 1, updatedAt: 2,
  readings: [
    { day: 1, chapters: [{ bookId: 42, chapter: 1, start: 5, end: 25 }], text: 'Les **sakte**.' },
    { day: 2, chapters: [{ bookId: 42, chapter: 2 }] },
  ],
};
const headers = (who: string) => ({ cookie: `fv-session=shelf-${who}`, 'content-type': 'application/json' });
const REVIEW = { 'x-review-token': TOKEN, 'content-type': 'application/json' };

let mock: ReturnType<typeof startMockKonto>;
let app: ReturnType<typeof createApp>;
let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;
const before = { token: process.env.REVIEW_TOKEN, reviewers: process.env.REVIEWER_EMAILS };

const cleanup = async () => {
  await getSql()`DELETE FROM devotional_publications WHERE user_id IN (${OWNER}, ${FREE})`;
  await getSql()`DELETE FROM published_texts WHERE user_id IN (${OWNER}, ${FREE})`;
  await getSql()`DELETE FROM sync_items WHERE user_id IN (${OWNER}, ${FREE})`;
};
const keep = (plan: Record<string, unknown> & { id: string }, { userId = OWNER, deleted = false, type = 'readingPlans' } = {}) => getSql()`
  INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
  VALUES (${userId}, ${type}, ${plan.id}, ${JSON.stringify(plan)}, ${Date.now()}, ${deleted})
  ON DUPLICATE KEY UPDATE data = VALUES(data), deleted = VALUES(deleted)`;
const send = (itemId = PLAN.id, who = 'owner') =>
  app.request('/api/publications', { method: 'POST', headers: headers(who), body: JSON.stringify({ itemId }) });
const decide = (slug: string, status: string) =>
  app.request('/api/publications/decide', { method: 'POST', headers: REVIEW, body: JSON.stringify({ slug, status, note: 'x' }) });
const get = (path: string, init?: RequestInit) => app.request(path, init);
const sentIn = async () => ((await (await send()).json()) as { publication: { slug: string; status: string } }).publication;
const published = async () => {
  const { slug } = await sentIn();
  expect((await decide(slug, 'approved')).status).toBe(200);
  return slug;
};

beforeAll(async () => {
  process.env.REVIEW_TOKEN = TOKEN;
  process.env.REVIEWER_EMAILS = 'reviewer@example.com';
  mock = startMockKonto({
    'shelf-owner': () => kontoUser({ id: OWNER, plus: true }),
    'shelf-free': () => kontoUser({ id: FREE, plus: false }),
    'shelf-reviewer': () => kontoUser({ id: FREE, plus: true, email: 'reviewer@example.com' }),
  });
  app = createApp();
  await initBooks();
  await ensureSchema(getSql());
  server = startServer({ fetch: withRootSize(app.fetch) });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
});
beforeEach(async () => {
  await cleanup();
  await keep(PLAN);
});
afterAll(async () => {
  await chrome?.close();
  server?.stop(true);
  await cleanup();
  mock?.stop(true);
  for (const [key, value] of [['REVIEW_TOKEN', before.token], ['REVIEWER_EMAILS', before.reviewers]] as const) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  await closeSql();
});

test('it waits until somebody has read it, and is then on its own shelf', async () => {
  const { slug, status } = await sentIn();
  expect(status).toBe('pending');
  expect((await get(`/nb${SHELF}/${slug}`)).status).toBe(404);
  expect(await (await get(`/nb${SHELF}`)).text()).not.toContain(PLAN.name);

  await decide(slug, 'approved');
  const list = await (await get(`/nb${SHELF}`)).text();
  expect(list).toContain(PLAN.name);
  expect(list).toContain(PLAN.description);
  expect(list).toContain(`${SHELF}/${slug}`);
  const one = await get(`/nb${SHELF}/${slug}`);
  expect(one.status).toBe(200);
  expect(await one.text()).toMatch(/Luk[a-z]* 1,5–25/);
  // The manuscripts, their page and the open API of the apps know nothing of it.
  expect(await (await get('/nb/manuskripter/katalog?sprak=alle')).text()).not.toContain(PLAN.name);
  expect((await get(`/nb/manuskripter/katalog/${slug}`)).status).toBe(404);
  expect((await get(`/api/publications/catalog/${slug}`)).status).toBe(404);
  expect(await (await get('/api/publications/catalog')).text()).not.toContain(PLAN.name);
});

test('what is approved is what is shown, until it is approved again', async () => {
  const slug = await published();
  await keep({ ...PLAN, name: 'Noe helt annet', readings: [{ day: 1, chapters: [{ bookId: 1, chapter: 1 }] }] });
  expect(await (await get(`/nb${SHELF}/${slug}`)).text()).toContain(PLAN.name);
  expect((await sentIn()).slug).toBe(slug);
  expect(await (await get(`/nb${SHELF}/${slug}`)).text()).toContain(PLAN.name);
  await decide(slug, 'approved');
  expect(await (await get(`/nb${SHELF}/${slug}`)).text()).toContain('Noe helt annet');
});

test('withdrawn or deleted, it is gone at once', async () => {
  const slug = await published();
  await get(`/api/publications/${PLAN.id}`, { method: 'DELETE', headers: headers('owner') });
  expect((await get(`/nb${SHELF}/${slug}`)).status).toBe(404);
  const again = await published();
  await keep(PLAN, { deleted: true });
  expect((await get(`/nb${SHELF}/${again}`)).status).toBe(404);
});

test('a copy, an empty plan and a plan without a pass are not taken', async () => {
  await keep({ ...PLAN, from: 'a-link' });
  expect((await send()).status).toBe(404);
  await keep({ ...PLAN, readings: [] });
  expect((await send()).status).toBe(404);
  expect((await send(PLAN.id, 'free')).status).toBe(402);
});

test('the reviewer reads it in words, on the page and in the terminal', async () => {
  const { slug } = await sentIn();
  const { publication } = (await (await get(`/api/publications/review/${slug}`, { headers: REVIEW })).json()) as { publication: { content: string } };
  expect(publication.content).toBe('For den som er ny.\n\n1. Luk 1:5-25\nLes **sakte**.\n\n2. Luk 2');
  const { pending } = (await (await get('/api/publications/pending', { headers: REVIEW })).json()) as { pending: { items: { slug: string; content: string }[] } };
  expect(pending.items.find((p) => p.slug === slug)?.content ?? publication.content).toBe(publication.content);

  const html = await (await get('/nb/manuskripter/gjennomgang', { headers: headers('reviewer') })).text();
  expect(html).toContain(`data-slug="${slug}"`);
  expect(html).toContain('<strong>sakte</strong>');
  expect(html).not.toContain('&quot;readings&quot;');
});

// ── In the browser ─────────────────────────────────────────────────

const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
const UNTIL = `const until = async (f) => { for (let i = 0; i < 100; i++) { const v = f(); if (v) return v; await new Promise((r) => setTimeout(r, 50)); } throw new Error('never: ' + f); };`;

test('the one who made it sends it in from its own page', async () => {
  await page.setViewport({ width: 390, height: 844 });
  await go('/nb/om');
  await run(`localStorage.clear(); document.cookie = 'fv-session=shelf-owner; path=/';`);
  await go('/nb/leseplan');
  await run(`${UNTIL} await until(() => JSON.parse(localStorage.getItem('bible-reading-plans') ?? '[]').length > 0);`);
  await go(`/nb/leseplan/egen/${PLAN.id}`);
  const said = await run<string>(`${UNTIL}
    const block = await until(() => document.querySelectorAll('.share-block')[1]);
    [...block.querySelectorAll('button')].find((b) => !b.hidden).click();
    return until(() => block.querySelector('.share-status').textContent);`);
  expect(said).toBe('Til vurdering');
  await run(`document.cookie = 'fv-session=; path=/; max-age=0'; localStorage.clear();`);
});

test('a reader without an account starts it, and gets a copy', async () => {
  const slug = await published();
  await go(`/nb${SHELF}/${slug}`);
  await run(`${UNTIL} (await until(() => document.querySelector('[data-plan-start]:not([hidden]) button'))).click(); await until(() => location.pathname.includes('/leseplan/egen/')).catch(() => {});`).catch(() => {});
  const [copy] = await run<any>(`${UNTIL} return until(() => JSON.parse(localStorage.getItem('bible-reading-plans') ?? 'null'));`);
  expect(copy).toMatchObject({ name: PLAN.name, from: slug });
  expect(copy.readings).toHaveLength(2);
  // Somebody else's work is not theirs to publish.
  await go(`/nb/leseplan/egen/${copy.id}`);
  expect(await run<number>(`${UNTIL} await until(() => document.querySelector('.pl-days li')); return document.querySelectorAll('.share-block').length;`)).toBe(0);
  await run('localStorage.clear();');
});

test('reporting it reaches the reviewer', async () => {
  const slug = await published();
  await go(`/nb${SHELF}/${slug}`);
  await run(`${UNTIL} document.querySelector('[data-report-publication]').click(); await until(() => document.querySelector('[data-report-status]').textContent);`);
  const [row] = (await getSql()`SELECT reports FROM published_texts WHERE slug = ${slug}`) as { reports: number }[];
  expect(Number(row!.reports)).toBe(1);
});

test('no page of it is wider than a small phone with large letters', async () => {
  const slug = await published();
  await page.setViewport({ width: 320, height: 640 });
  for (const lang of LOCALES) {
    for (const path of [SHELF, `${SHELF}/${slug}`]) {
      await go(`/${lang}${path}?root=24px`);
      const wide = await page.evaluate(() => [...document.querySelectorAll('main *')]
        .filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.sr-only, svg')).map((e) => e.className || e.tagName));
      expect({ lang, path, wide }).toEqual({ lang, path, wide: [] });
    }
  }
});
