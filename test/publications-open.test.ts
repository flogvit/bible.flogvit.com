// The catalogue for the apps, and the review page (#433), against the local MySQL and a mock konto.
//
//   - Only what has been approved, and nothing that says who the user is.
//   - An author has one key, whatever they publish.
//   - The review page and its decisions are for the accounts in REVIEWER_EMAILS, with the session's CSRF token.
//   - Nobody approves a text they have not read.
//   - The reviewer is told once for each text that comes in, and at the first report.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { testUserId } from './test-users.ts';
import { createApp } from '../src/app.ts';
import { getSql, closeSql } from '../src/lib/db.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import { L } from './paths.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const AUTHOR = testUserId(61);
const REVIEWER = testUserId(62);
const MAIL = 'reviewer@flogvit.test';
const as = (who: string, csrf?: string) => ({ cookie: `fv-session=${who}`, 'content-type': 'application/json', ...(csrf ? { 'x-csrf': csrf } : {}) });

let konto: ReturnType<typeof Bun.serve>;
let app: ReturnType<typeof createApp>;
const mails: { to: string; subject: string; text: string }[] = [];
const realFetch = globalThis.fetch;

async function cleanup() {
  const sql = getSql();
  await sql`DELETE FROM devotional_publications WHERE user_id = ${AUTHOR}`;
  await sql`DELETE FROM publication_authors WHERE user_id = ${AUTHOR}`;
  await sql`DELETE FROM sync_items WHERE user_id = ${AUTHOR}`;
}

async function submit(itemId: string, title: string, content = `Om [ref:Joh 3,16], ${itemId}.`): Promise<string> {
  const data = JSON.stringify({ id: itemId, title, versions: [{ id: 'v1', content, locked: false }] });
  await getSql()`
    INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted) VALUES (${AUTHOR}, 'devotionals', ${itemId}, ${data}, ${Date.now()}, 0)
    ON DUPLICATE KEY UPDATE data = VALUES(data)`;
  const res = await app.request('/api/publications', { method: 'POST', headers: as('open-author'), body: JSON.stringify({ itemId }) });
  expect(res.status).toBe(200);
  return ((await res.json()) as { publication: { slug: string } }).publication.slug;
}

const decide = (body: object, headers: Record<string, string> = as('open-reviewer', 'csrf')) =>
  app.request('/api/publications/decide', { method: 'POST', headers, body: JSON.stringify(body) });

type Open = { slug: string; title: string; author: { key: string; name: string | null }; publishedAt: number; content?: string };

async function catalog(): Promise<Open[]> {
  const res = await app.request('/api/publications/catalog');
  expect(res.status).toBe(200);
  return ((await res.json()) as { items: Open[] }).items;
}

beforeAll(async () => {
  konto = startMockKonto({
    'open-author': () => kontoUser({ id: AUTHOR, plus: true, displayName: 'Kari' }),
    'open-reviewer': () => kontoUser({ id: REVIEWER, plus: false, email: MAIL }),
  });
  process.env.REVIEWER_EMAILS = `other@flogvit.test, ${MAIL.toUpperCase()}`;
  process.env.SCW_TEM_API_KEY = 'test';
  process.env.SCW_DEFAULT_PROJECT_ID = 'test';
  globalThis.fetch = Object.assign(async (url: string | URL | Request, init?: RequestInit) => {
    if (!String(url).startsWith('https://api.scaleway.com/')) return realFetch(url, init);
    const mail = JSON.parse(String(init!.body));
    mails.push({ to: mail.to[0].email, subject: mail.subject, text: mail.text });
    return Response.json({});
  }, { preconnect: realFetch.preconnect });
  app = createApp();
  await ensureSchema(getSql());
});

beforeEach(async () => {
  await cleanup();
  mails.length = 0;
});

afterAll(async () => {
  await cleanup();
  await closeSql();
  konto.stop(true);
  globalThis.fetch = realFetch;
  for (const k of ['REVIEWER_EMAILS', 'SCW_TEM_API_KEY', 'SCW_DEFAULT_PROJECT_ID']) delete process.env[k];
});

describe('the open catalogue', () => {
  test('shows what is approved, with one key for the author and no user id', async () => {
    const [one, two, waiting] = [await submit('dev-o1', 'Første'), await submit('dev-o2', 'Andre'), await submit('dev-o3', 'Venter')];
    expect((await decide({ slug: one, status: 'approved' })).status).toBe(200);
    expect((await decide({ slug: two, status: 'approved' })).status).toBe(200);
    const mine = (await catalog()).filter((p) => p.author.name === 'Kari');
    expect(mine.map((p) => p.slug).sort()).toEqual([one, two].sort());
    expect(mine[0]!.author.key).toMatch(/^[0-9a-f]{16}$/);
    expect(mine[1]!.author.key).toBe(mine[0]!.author.key);

    const res = await app.request(`/api/publications/catalog/${one}`);
    const text = await res.text();
    expect((JSON.parse(text) as { publication: Open }).publication).toMatchObject({ slug: one, title: 'Første', content: 'Om [ref:Joh 3,16], dev-o1.' });
    expect(text).not.toContain(String(AUTHOR));
    expect(text).not.toContain('dev-o1"');
    expect((await app.request(`/api/publications/catalog/${waiting}`)).status).toBe(404);
  });

  test('a page that is not a number is refused, and one past the end is the last', async () => {
    expect((await app.request('/api/publications/catalog?page=x')).status).toBe(400);
    const res = (await (await app.request('/api/publications/catalog?page=9999')).json()) as { page: number; pageCount: number };
    expect(res.page).toBe(res.pageCount);
  });
});

describe('the review page', () => {
  test('is there for a reviewer only', async () => {
    const slug = await submit('dev-o1', 'Til vurdering');
    const page = await app.request(L('/manuskripter/gjennomgang'), { headers: as('open-reviewer') });
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain(`data-slug="${slug}"`);
    expect(html).toContain('data-review="csrf"');
    expect((await app.request(L('/manuskripter/gjennomgang'), { headers: as('open-author') })).status).toBe(404);
    const anonymous = await app.request(L('/manuskripter/gjennomgang'));
    expect(anonymous.status).toBe(302);
    expect(anonymous.headers.get('location')).toContain('/konto/');
  });

  test('a decision needs the reviewer, and the CSRF token', async () => {
    const slug = await submit('dev-o1', 'Til vurdering');
    for (const headers of [as('open-author', 'csrf'), as('open-reviewer'), as('open-reviewer', 'wrong')]) {
      expect([403, 404]).toContain((await decide({ slug, status: 'approved' }, headers)).status);
    }
    expect((await app.request(`/api/publications/catalog/${slug}`)).status).toBe(404);
  });

  test('a text that came after the one that was read is not approved', async () => {
    const slug = await submit('dev-o1', 'Til vurdering');
    const [row] = (await getSql()`SELECT submitted_at FROM devotional_publications WHERE slug = ${slug}`) as { submitted_at: number }[];
    const seen = Number(row!.submitted_at);
    await Bun.sleep(5);
    await submit('dev-o1', 'Til vurdering', 'Noe helt annet');
    expect((await decide({ slug, status: 'approved', seen })).status).toBe(409);
    expect((await app.request(`/api/publications/catalog/${slug}`)).status).toBe(404);
  });
});

describe('the reviewer is told', () => {
  test('once when a text comes in, and again when an approved one is replaced', async () => {
    const slug = await submit('dev-o1', 'Nytt\r\nliv');
    await submit('dev-o1', 'Nytt\r\nliv');
    const mine = () => mails.filter((m) => m.to === MAIL);
    expect(mine()).toHaveLength(1);
    expect(mine()[0]!.subject).toBe('Manuskript venter på deg: Nytt liv');
    expect(mine()[0]!.text).toContain('/nb/manuskripter/gjennomgang');
    await decide({ slug, status: 'approved' });
    await submit('dev-o1', 'Nytt liv');
    expect(mine()).toHaveLength(2);
  });

  test('at the first report, and not at the next', async () => {
    const slug = await submit('dev-o1', 'Rapportert');
    await decide({ slug, status: 'approved' });
    mails.length = 0;
    for (let i = 0; i < 2; i++) await app.request(`/api/publications/report/${slug}`, { method: 'POST' });
    expect(mails.filter((m) => m.to === MAIL).map((m) => m.subject)).toEqual(['Manuskript er rapportert: Rapportert']);
  });
});
