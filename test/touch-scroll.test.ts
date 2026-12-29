// A finger that scrolls colours nothing (#459). Chrome on Android draws its own
// colour on what can be pressed as soon as it is touched. A headless Chrome does
// not draw it, so the test reads the value it would have drawn.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { Glob } from 'bun';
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
  server = startServer({ idleTimeout: 60, fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

test('nothing on a page gets a colour from the touch alone', async () => {
  await page.setViewport({ width: 390, height: 844 });
  for (const path of ['/nb/joh/3', '/nb', '/nb/temaer/kjerlighet', '/nb/personer/moses', '/nb/personer']) {
    await page.navigate(`${server.url.origin}${path}`);
    const seen = await page.measure(() => {
      const all = [...document.querySelectorAll('body *')];
      const coloured = all.filter((el) => getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color') !== 'rgba(0, 0, 0, 0)');
      return { some: all.length > 50, coloured: coloured.slice(0, 5).map((el) => `${el.tagName} ${el.className}`) };
    });
    expect({ path, ...seen }).toEqual({ path, some: true, coloured: [] });
  }
});

test('a hover colour asks for a fine pointer too, since some phones say they hover', async () => {
  const files = ['styles.css', ...(await Array.fromAsync(new Glob('css/*.css').scan('public')))];
  const wrong: string[] = [];
  let asked = 0;
  for (const file of files) {
    for (const [query] of (await Bun.file(`public/${file}`).text()).matchAll(/@media[^{]*\(hover: hover\)[^{]*/g)) {
      asked++;
      if (!query.includes('(pointer: fine)')) wrong.push(`${file}: ${query}`);
    }
  }
  expect(asked).toBeGreaterThan(20);
  expect(wrong).toEqual([]);
});
