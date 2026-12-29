// The summary of the book has a row of its own in the panel (#461). It stood below
// the summary of the chapter, in a row called «Sammendrag», and only on chapter 1:
// the owner went to Genesis 1 and could not find it.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;
beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
  await page.setViewport({ width: 1440, height: 900 });
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const open = async (path: string, settings: object) => {
  await page.navigate(`${server.url.origin}/nb/om`);
  await page.evaluate((s: string) => localStorage.setItem('bible-settings', s), JSON.stringify(settings));
  await page.navigate(`${server.url.origin}${path}`);
  return page.evaluate(() => {
    const row = document.querySelector<HTMLElement>('[data-block-id="boka"]');
    return row && getComputedStyle(row).display !== 'none' ? row.querySelector('summary')!.innerText.replace(/\s+/g, ' ').trim() : null;
  });
};

test('stands in the panel of every chapter, with a line of what it says, and opens on it', async () => {
  for (const path of ['/nb/1mos/1', '/nb/1mos/17', '/nb/jud/1']) expect(await open(path, {}), path).toMatch(/^Sammendrag av boka .{20,}/);
  const text = await page.evaluate(() => {
    const row = document.querySelector<HTMLDetailsElement>('[data-block-id="boka"]')!;
    row.querySelector('summary')!.click();
    return row.open && row.querySelector<HTMLElement>('[data-summary-kind="book"]')!.innerText;
  });
  expect(text).toContain('Om Judas');
  expect(await (await app.request('/en/1mos/2')).text()).toContain('Summary of the book');
});

test('goes when it is turned off, but not from under an introduction in a commentary that is on', async () => {
  expect(await open('/nb/1mos/17', { showBookSummary: false })).toBeNull();
  expect(await open('/nb/1mos/1', { showBookSummary: false })).not.toBeNull();
  expect(await open('/nb/1mos/1', { showBookSummary: false, commentaries: { mhc: false } })).toBeNull();
});
