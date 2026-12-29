// The header is one line on a phone, whoever is logged in and however large the text
// (#470). With plus, the name of the account pushed three buttons to a second line.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { startServer, withRootSize } from './test-server.ts';
import { testUserId } from './test-users.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const accountBefore = process.env.ACCOUNT_API_URL;
const reader = (id: number, displayName: string, plus: boolean) => () => kontoUser({ id, displayName, plus });
let konto: ReturnType<typeof startMockKonto>;
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

/** `?who=` is the reader who is logged in. */
const asReader = (req: Request) => {
  const url = new URL(req.url);
  const who = url.searchParams.get('who');
  if (!who) return app.fetch(req);
  url.searchParams.delete('who');
  const headers = new Headers(req.headers);
  headers.set('cookie', `fv-session=${who}`);
  return app.fetch(new Request(url, { headers }));
};

beforeAll(async () => {
  await initBooks();
  konto = startMockKonto({ plus: reader(testUserId(24), 'Flogvit', true), long: reader(testUserId(25), 'Wilhelmina Alexandersdatter', true), free: reader(testUserId(26), 'Åse', false) });
  server = startServer({ fetch: withRootSize(asReader) });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  konto?.stop(true);
  if (accountBefore === undefined) delete process.env.ACCOUNT_API_URL;
  else process.env.ACCOUNT_API_URL = accountBefore;
}, 30_000);

const header = async (width: number, root: string, who: string, lang = 'nb') => {
  await page.setViewport({ width, height: 844, mobile: true });
  await page.navigate(`${server.url.origin}/${lang}/temaer?root=${encodeURIComponent(root)}${who && `&who=${who}`}`);
  return page.evaluate(() => {
    const inner = document.querySelector('.site-header-inner')!;
    const parts = [...inner.querySelectorAll<HTMLElement>('.wordmark, .cmdk-trigger, .account-chip, .icon-btn')]
      .filter((e) => e.checkVisibility() && e.getClientRects().length)
      .map((e) => e.getBoundingClientRect())
      .sort((a, b) => a.left - b.left);
    const middles = parts.map((r) => (r.top + r.bottom) / 2);
    return {
      parts: parts.length,
      lines: Math.max(...middles) - Math.min(...middles) < 14 ? 1 : 2,
      outside: parts.some((r) => r.left < 0 || r.right > innerWidth),
      over: parts.some((r, i) => i > 0 && r.left < parts[i - 1]!.right - 1),
      whole: Boolean(document.querySelector<HTMLElement>('.fvmenu-rest')?.getClientRects().length),
      label: document.querySelector<HTMLElement>('.account-chip')!.textContent!.trim(),
    };
  });
};

test('one line at every phone width and text size, logged in and out', async () => {
  for (const who of ['', 'plus', 'long', 'free'])
    for (const width of [320, 360, 390, 412])
      for (const root of ['100%', '133%', '150%']) {
        const at = await header(width, root, who);
        const where = `${who || 'logged out'} ${width} ${root}`;
        expect(at.parts, where).toBe(5);
        expect([at.lines, at.outside, at.over], where).toEqual([1, false, false]);
      }
}, 120_000);

test('the name is whole where there is room for it, and the account keeps its words for a screen reader', async () => {
  for (const [width, root] of [[320, '100%'], [390, '100%'], [390, '150%']] as const) expect((await header(width, root, 'plus')).whole, `${width} ${root}`).toBe(true);
  const large = await header(320, '150%', 'plus');
  expect(large.whole).toBe(false);
  expect(large.label).toMatch(/Flogvit\s*plus$/);
});

test('between a phone and a desktop nothing leaves the screen', async () => {
  for (const width of [481, 600, 769, 1024]) for (const root of ['100%', '150%']) expect((await header(width, root, 'long')).outside, `${width} ${root}`).toBe(false);
});
