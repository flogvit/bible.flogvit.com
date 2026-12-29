// A chapter the reader has read is seen where a chapter is chosen: in a book open
// on the front page and in the sheet on the reading page (#487).

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;
beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 120_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

/** Read: 2 and 4. Begun, not read: 3. Past the gate that keeps saving for plus. */
const keep = (book: number, extra: number[] = []) =>
  page.evaluate(([id, more]: [number, number[]]) => {
    const read = { count: 1, opens: 1, firstAt: null, lastAt: null };
    const all: Record<string, unknown> = { [`${id}-3`]: { ...read, count: 0, verses: '1-4' } };
    for (const chapter of [2, 4, ...more]) all[`${id}-${chapter}`] = read;
    Storage.prototype.setItem.call(localStorage, 'bible-reading-progress', JSON.stringify(all));
  }, [book, extra] as [number, number[]]);

const marked = (list: string) =>
  page.evaluate((selector: string) => [...document.querySelectorAll(`${selector} a.is-read`)].map((a) => a.getAttribute('aria-label')), list);

/** The contrast of the number against the box, for every chapter that is read. */
const contrast = (list: string) =>
  page.evaluate((selector: string) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const light = (color: string) => {
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    return Math.min(...[...document.querySelectorAll(`${selector} a.is-read`)].map((a) => {
      const style = getComputedStyle(a);
      const [x, y] = [light(style.color), light(style.backgroundColor)].sort((p, q) => q - p);
      return (x! + 0.05) / (y! + 0.05);
    }));
  }, list);

test.each([[1, 390], [43, 390], [45, 1300]])('book %i on the front page, %i px wide', async (book, width) => {
  await page.setViewport({ width, height: 900, mobile: width < 800 });
  await page.navigate(`${server.url.origin}/nb/`);
  await keep(book);
  const list = `.home-book[data-book-id="${book}"] ol`;
  await page.evaluate((id: number) => document.querySelector<HTMLElement>(`[data-book-id="${id}"] summary`)!.click(), book);
  expect(await marked(list)).toEqual(['2, lest', '4, lest']);
  expect(await contrast(list)).toBeGreaterThan(4.5);

  // Another device has read chapter 5, and the sync brings it.
  await keep(book, [5]);
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('bibel:sync-rebuilt')));
  expect(await marked(list)).toEqual(['2, lest', '4, lest', '5, lest']);
});

test.each([390, 1300])('the sheet on the reading page, %i px wide', async (width) => {
  await page.setViewport({ width, height: 900, mobile: width < 800 });
  await page.navigate(`${server.url.origin}/en/joh/1`);
  await keep(43);
  await page.evaluate(() => document.querySelector<HTMLElement>('#rd-picker')!.showPopover());
  expect(await marked('[data-picker-grid]')).toEqual(['2, read', '4, read']);
  expect(await contrast('[data-picker-grid]')).toBeGreaterThan(4.5);

  // Another book in the same sheet has nothing read.
  await page.evaluate(() => document.querySelector<HTMLElement>('[data-picker-slug="matt"]')!.click());
  expect(await marked('[data-picker-grid]')).toEqual([]);
});
