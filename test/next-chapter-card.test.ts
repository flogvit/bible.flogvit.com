// On a phone the words about the next chapter have the whole card, and the drawing
// stands below them (#468). They stood in a column beside it, and at 320 px with
// large text «Mosebok» broke in the middle.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;
beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: withRootSize(app.fetch) });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const measured = () =>
  page.evaluate(() => {
    const card = document.querySelector('.rd-next')!.getBoundingClientRect();
    const theme = document.querySelector('.rd-next-theme')!.getBoundingClientRect();
    // The first chapter of a book has the cover alone.
    const drawing = (document.querySelector('.rd-next > svg.is-front') ?? document.querySelector('.rd-next > svg'))!.getBoundingClientRect();
    return { words: theme.width / card.width, below: drawing.top - theme.bottom, wide: document.documentElement.scrollWidth - innerWidth };
  });

test('on a phone the words have the whole card, above the drawing, also with large text', async () => {
  for (const width of [320, 390]) {
    await page.setViewport({ width, height: 844, mobile: true });
    for (const root of ['100%', '150%']) {
      for (const chapter of ['1mos/4', '1mos/50', 'rom/7']) {
        await page.navigate(`${server.url.origin}/nb/${chapter}?root=${encodeURIComponent(root)}`);
        const at = await measured();
        const where = `${chapter} ${width} ${root}`;
        expect(at.words, where).toBeGreaterThan(0.85);
        expect(at.below, where).toBeGreaterThan(0);
        expect(at.wide, where).toBeLessThanOrEqual(0);
      }
    }
  }
});

test('on a wider page the drawing stands beside them', async () => {
  await page.setViewport({ width: 768, height: 900 });
  await page.navigate(`${server.url.origin}/nb/1mos/4`);
  expect((await measured()).below).toBeLessThan(0);
});
