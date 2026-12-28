// No drawing reaches under the words of an open book on the front page (#447).
// The drawings go on past their square, so what counts is the box they are cut to.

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

test.each([[1440, 100], [1440, 150], [390, 100], [390, 150], [320, 150]])('at %i px with the text at %i %%', async (width, size) => {
  await page.setViewport({ width, height: 900, mobile: width < 800 });
  await page.navigate(`${server.url.origin}/nb/`);
  const under = await page.evaluate((percent: number) => {
    document.documentElement.style.fontSize = `${percent}%`;
    const out: string[] = [];
    for (const book of document.querySelectorAll<HTMLDetailsElement>('.home-book')) {
      book.open = true;
      // The nearest box around the drawing that cuts it; without one it reaches as far as it is drawn.
      let cut: Element | null = book.querySelector('.home-cover svg')!;
      while (cut && getComputedStyle(cut).overflowX !== 'hidden') cut = cut.parentElement;
      const art = cut!.getBoundingClientRect();
      for (const text of book.querySelectorAll('.home-cover-name, .home-start, .home-chapters li')) {
        const range = document.createRange();
        range.selectNodeContents(text);
        // What fades at the edge is the last 26 px; the words may touch the outer half of it.
        const hit = [...range.getClientRects()].some((r) => r.width > 0 && r.right > art.left + 13 && r.left < art.right - 13 && r.bottom > art.top && r.top < art.top + 116);
        if (hit) out.push(`${book.dataset.name}: ${text.className || text.textContent}`);
      }
    }
    return out;
  }, size);
  expect(under).toEqual([]);
});
