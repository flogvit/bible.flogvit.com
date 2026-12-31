// What the manuscript page asks for is an address the server has (#551). The page's own tests answer whatever is
// asked, and the API's tests write the address themselves: a slash too many was seen by neither.

import { afterEach, beforeEach, expect, setDefaultTimeout, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import publications from '../src/routes/api/publications.ts';
import shares from '../src/routes/api/shares.ts';
import { Hono } from 'hono';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const server = new Hono().route('/api/shares', shares).route('/api/publications', publications);
const addresses = server.routes.filter((r) => r.method !== 'ALL').map((r) => `${r.method} ${r.path}`);

beforeEach(() => GlobalRegistrator.register({ url: 'http://localhost/en/manuskripter/a-devotion' }));
afterEach(() => GlobalRegistrator.unregister());

test('every button asks for an address the server has', async () => {
  const asked: string[] = [];
  const settle = () => new Promise((r) => setTimeout(r, 5));
  document.body.innerHTML = '<div data-user-page="devotional-view" data-slug="a-devotion"><article data-article></article><p data-empty hidden></p></div>';
  (window as unknown as { fvPlus: unknown }).fvPlus = { has: () => true, gate: () => true, cta: () => {} };
  localStorage.setItem('bible-devotionals', JSON.stringify([
    { id: 'dev-1', slug: 'a-devotion', title: 'A devotion', versions: [{ id: 'v1', content: 'Text', locked: false }], updatedAt: 1 },
  ]));
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    asked.push(`${init?.method ?? 'GET'} ${url}`.replace('/dev-1', '/:itemId'));
    return Response.json({
      shares: [], publications: [], share: { token: 'a-token', itemId: 'dev-1' },
      publication: { slug: 'a-devotion', itemId: 'dev-1', status: 'pending' },
    });
  }) as unknown as typeof fetch;

  await import(`../public/js/user.js?address=${Date.now()}`);
  await settle();
  for (const button of document.querySelectorAll('button')) {
    button.click();
    await settle();
  }

  const calls = [...new Set(asked.filter((a) => /\/api\/(shares|publications)/.test(a)))];
  for (const wanted of ['GET /api/shares', 'POST /api/shares', 'DELETE /api/shares', 'GET /api/publications', 'POST /api/publications', 'DELETE /api/publications']) {
    expect(calls.some((a) => a.startsWith(wanted))).toBe(true);
  }
  expect(calls.filter((a) => !addresses.includes(a))).toEqual([]);
});
