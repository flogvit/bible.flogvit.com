// The contents of a long confession are at hand wherever one is on the page (#694).

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { CONFESSIONS_PATH, SIDE_BY_SIDE_PATH } from '../src/lib/confessions-path.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  const app = createApp();
  await initBooks();
  server = startServer({ fetch: withRootSize(app.fetch) });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 90_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  await closeSql();
});

const LONG = `${CONFESSIONS_PATH}/luthers-lille-katekisme`;
const open = async (path: string, width: number, root = 16) => {
  await page.setViewport({ width, height: 800, mobile: width < 600 });
  await page.navigate(`${server.url.origin}/nb${path}${path.includes('?') ? '&' : '?'}root=${root}px`);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
};
/** Do something, and read what the page says when it has come to rest. */
const after = (body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<{ now: string; over: string; top: number; under: number; open: boolean; marked: string[]; aside: string[]; hash: string; off: boolean[] }>, `
  const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const link = (text, under = '[data-contents]') => all(under + ' a').find((a) => a.textContent === text);
  const by = (n) => $('[data-contents-by="' + n + '"]');
  const rest = async () => { for (let y = -1; y !== scrollY;) { y = scrollY; await new Promise((r) => setTimeout(r, 120)); } };
  ${body};
  await rest();
  const bar = $('[data-contents]').getBoundingClientRect();
  const here = $('[data-contents] a[aria-current]');
  return {
    now: $('.fl-bar-now').textContent, over: $('.fl-bar-of').textContent,
    top: here ? Math.round(document.getElementById(here.hash.slice(1)).getBoundingClientRect().top) : 0, under: Math.round(bar.height ? bar.bottom : $('header').getBoundingClientRect().bottom),
    open: $('[data-contents] details').open, hash: location.hash, off: all('[data-contents-by]').map((b) => b.disabled),
    marked: all('[data-contents] a[aria-current]').map((a) => a.textContent), aside: all('[data-contents-aside] a[aria-current]').map((a) => a.textContent),
  };`);

test.each([[320, 24], [390, 16]])('%i px wide with %i px text: the list leads anywhere, and the bar says where one is', async (width, root) => {
  await open(LONG, width, root);
  expect(await after('')).toMatchObject({ now: 'Innhold', over: 'Luthers lille katekisme', marked: [], off: [true, false] });
  const sixth = await after(`$('[data-contents] summary').click(); link('Det sjette budet').click()`);
  expect(sixth).toMatchObject({ now: 'Det sjette budet', over: 'De ti bud', open: false, marked: ['Det sjette budet'], off: [false, false] });
  // Right below the bar, and not behind it.
  expect(sixth.top).toBeGreaterThanOrEqual(sixth.under);
  expect(sixth.top).toBeLessThan(sixth.under + 24);
  expect(await after('by(1).click()')).toMatchObject({ now: 'Det sjuende budet' });
  expect(await after('by(-1).click(); by(-1).click()')).toMatchObject({ now: 'Det femte budet' });
  // From far down, without going up first.
  expect(await after(`scrollTo(0, 1e6); await rest(); link('Dåpen').click()`)).toMatchObject({ now: 'Dåpen', over: 'Luthers lille katekisme' });
  // The last one is too short to come to the top of the screen.
  const last = await after(`all('[data-contents] a').at(-1).click()`);
  expect(last).toMatchObject({ off: [false, true] });
});

test('what is folded is opened when it is asked for, and the list is put away with Escape or a press beside it', async () => {
  await open(LONG, 390);
  const first = await after(`link('Luthers forord').click()`);
  expect(first.now).toBe('Luthers forord');
  expect(await page.measure(() => document.querySelector<HTMLDetailsElement>('.cf-preface')!.open)).toBe(true);
  expect((await after(`$('[data-contents] details').open = true`)).open).toBe(true);
  expect((await after(`$('.cf-text').click()`)).open).toBe(false);
  expect((await after(`$('[data-contents] details').open = true; $('[data-contents] summary').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)).open).toBe(false);
});

test('opening the list moves nothing, and it is no wider than the screen', async () => {
  for (const [width, root] of [[320, 16], [320, 24], [390, 24]] as const) {
    await open(LONG, width, root);
    const moved = await page.evaluate(async () => {
      const place = document.querySelectorAll('.cf-part')[30]!;
      place.scrollIntoView();
      await new Promise((r) => setTimeout(r, 150));
      const before = place.getBoundingClientRect().top;
      document.querySelector<HTMLDetailsElement>('[data-contents] details')!.open = true;
      await new Promise((r) => setTimeout(r, 150));
      const list = document.querySelector('[data-contents] ol')!.getBoundingClientRect();
      return { by: place.getBoundingClientRect().top - before, wide: document.documentElement.scrollWidth > innerWidth, right: list.right <= innerWidth, bottom: list.bottom <= innerHeight };
    });
    expect({ width, root, ...moved }).toEqual({ width, root, by: 0, wide: false, right: true, bottom: true });
  }
});

test('on a wide screen the list stands beside the text, and follows', async () => {
  await open(LONG, 1280);
  const seen = await after(`link('Trosbekjennelsen', '[data-contents-aside]').click()`);
  expect(seen.aside).toEqual(['Trosbekjennelsen']);
  expect(await page.measure(() => {
    const box = document.querySelector('[data-contents-aside]')!.getBoundingClientRect();
    const here = document.querySelector('[data-contents-aside] a[aria-current]')!.getBoundingClientRect();
    return [getComputedStyle(document.querySelector('[data-contents]')!).display, here.top >= box.top && here.bottom <= box.bottom && box.bottom <= innerHeight];
  })).toEqual(['none', true]);
});

test('the last of the list can be reached without moving the text, from the top of the page too', async () => {
  for (const [width, height, root] of [[1280, 800, 16], [1280, 600, 24]] as const) {
    await open(`${CONFESSIONS_PATH}/den-augsburgske-bekjennelse`, width, root);
    await page.setViewport({ width, height, mobile: false });
    for (const y of [0, 3000]) {
      expect(await page.evaluate(async (to: number) => {
        const wait = () => new Promise((r) => setTimeout(r, 120));
        scrollTo(0, to);
        await wait();
        const box = document.querySelector('[data-contents-aside]')!;
        const more = box.classList.contains('has-more');
        box.scrollTop = 1e6;
        await wait();
        const last = [...box.querySelectorAll('a')].at(-1)!.getBoundingClientRect();
        return { more, stood: scrollY === to, seen: last.bottom <= innerHeight && last.top > 0, left: box.classList.contains('has-more') };
      }, y)).toEqual({ more: true, stood: true, seen: true, left: false });
    }
  }
  // On a phone the bar may be far down when it is pressed.
  await open(LONG, 390);
  expect(await page.evaluate(async () => {
    const bar = document.querySelector('[data-contents]')!;
    scrollTo(0, bar.getBoundingClientRect().top + scrollY - innerHeight + 90);
    await new Promise((r) => setTimeout(r, 120));
    bar.querySelector('summary')!.click();
    await new Promise((r) => setTimeout(r, 200));
    return bar.querySelector('ol')!.getBoundingClientRect().bottom <= innerHeight;
  })).toBe(true);
});

test('side by side has its subjects in the same bar; a short confession needs none', async () => {
  for (const width of [390, 1280]) {
    await open(SIDE_BY_SIDE_PATH, width);
    const all = await page.measure(() => [...document.querySelectorAll('[data-contents] a')].map((a) => a.textContent));
    expect(all).toEqual(await page.measure(() => [...document.querySelectorAll('.cf-row > h2')].map((h) => h.textContent)));
    expect((await after(`all('[data-contents] a')[7].click()`)).now).toBe(all[7]!);
  }
  await open(`${CONFESSIONS_PATH}/nikensk`, 390);
  expect(await page.measure(() => document.querySelector('[data-contents]'))).toBeNull();
});
