// The columns beside the text lie inside what is seen of the page (#446), wherever
// the page is scrolled, and the wheel over the panel moves the panel and not the text.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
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

/** A long chapter with a tall title, and the shortest one. */
const CHAPTERS = ['/nb/1mos/1', '/nb/sal/117'];
const SCREENS = [{ width: 1440, height: 800 }, { width: 1120, height: 640 }];

const settled = () => new Promise((r) => setTimeout(r, 250));

describe.each(CHAPTERS)('%s', (path) => {
  test.each(SCREENS)('the columns are inside the screen on $width × $height', async ({ width, height }) => {
    await page.setViewport({ width, height, mobile: false });
    await page.navigate(`${server.url.origin}${path}`);
    await page.evaluate(() => {
      document.querySelectorAll('.rd-study details').forEach((d, i) => ((d as HTMLDetailsElement).open = i < 6));
    });
    for (const part of [0, 0.1, 0.5, 1]) {
      await page.evaluate((to: number) => scrollTo({ top: to * document.documentElement.scrollHeight, behavior: 'instant' }), part);
      await settled();
      const seen = await page.evaluate(() => {
        const header = document.querySelector('.site-header')!.getBoundingClientRect().bottom;
        return ['.rd-left .rd-panel', '.rd-right .rd-study'].map((selector) => {
          const { top, bottom } = document.querySelector(selector)!.getBoundingClientRect();
          return { selector, above: Math.max(0, Math.round(header - top)), below: Math.max(0, Math.round(bottom - innerHeight)) };
        });
      });
      expect({ part, outside: seen.filter((s) => s.above > 1 || s.below > 1) }).toEqual({ part, outside: [] });
    }
  });

  test('the wheel over the panel moves the panel', async () => {
    await page.setViewport({ width: 1440, height: 800, mobile: false });
    await page.navigate(`${server.url.origin}${path}`);
    await settled();
    const at = await page.evaluate(() => {
      const panel = document.querySelector('.rd-study')!;
      panel.querySelectorAll('details').forEach((d, i) => ((d as HTMLDetailsElement).open = i < 6));
      const { left, top, width, height } = panel.getBoundingClientRect();
      return { x: left + width / 2, y: top + height / 2 };
    });
    await page.wheel(at.x, at.y, 240);
    await settled();
    await settled();
    expect(await page.evaluate(() => ({ text: scrollY, panel: document.querySelector('.rd-study')!.scrollTop > 0 }))).toEqual({ text: 0, panel: true });
  });
});
