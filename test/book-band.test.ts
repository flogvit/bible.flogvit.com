// The band over a chapter (#392): the name of the book in at most two lines, and
// never on top of the drawing, in every language on the phones that are common.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { bookNameById, booksData } from '../src/lib/books-data.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { titleLength } from '../src/views/cover.tsx';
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

/** Each title is put in the band of one page: 528 page loads would say the same. */
const titles = LOCALES.flatMap((lang) =>
  booksData.map((b) => {
    const title = `${bookNameById(b.id, lang)} ${b.chapters}`;
    return { lang, title, len: titleLength(title) };
  }),
);

for (const width of [360, 390]) {
  test(`${width} px: every title is on at most two lines and beside the drawing`, async () => {
    await page.setViewport({ width, height: 780 });
    await page.navigate(`${server.url.origin}/nb/joh/3`);
    const wrong = await page.evaluate((all: typeof titles) => {
      const band = document.querySelector<HTMLElement>('.band')!;
      const h1 = band.querySelector<HTMLElement>('h1')!;
      const art = band.querySelector('.band-art')!.getBoundingClientRect();
      const out: string[] = [];
      for (const { lang, title, len } of all) {
        document.documentElement.lang = lang;
        band.dataset.len = String(len);
        h1.textContent = title;
        const range = document.createRange();
        range.selectNodeContents(h1);
        const lines = [...range.getClientRects()].filter((r) => r.width > 0);
        const rows = new Set(lines.map((r) => Math.round(r.top))).size;
        const right = Math.max(...lines.map((r) => r.right));
        if (rows > 2) out.push(`${lang} «${title}»: ${rows} lines`);
        if (right > art.left + art.width * 0.3) out.push(`${lang} «${title}»: ${Math.round(right - art.left)} px into the drawing`);
      }
      return out;
    }, titles);
    expect(wrong).toEqual([]);
  });
}

test('on paper the title is dark: the cloth is not printed', () => {
  const css = readFileSync(new URL('../public/css/covers.css', import.meta.url), 'utf8');
  expect(css.slice(css.indexOf('@media print'))).toMatch(/\.band \{ background: none; color: #000; \}/);
});
