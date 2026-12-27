// The shared building blocks (#330), where they are first in use: Prophecies.
// Real Chrome, because each is about what a press does and where it lands.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { verseRefLabel } from '../src/lib/verse-ref-label.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

const open = async (path: string, width = 390) => {
  await page.setViewport({ width, height: 844 });
  await page.navigate(`${server.url.origin}${path}`);
};

beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

test('one way of writing a verse reference per language', () => {
  expect(verseRefLabel(43, 3, 16, 18, 'nb')).toBe('Joh 3,16–18');
  expect(verseRefLabel(1, 1, 1, 1, 'nn')).toBe('1 Mos 1,1');
  expect(verseRefLabel(1, 3, undefined, undefined, 'nb')).toBe('1 Mos 3');
  expect(verseRefLabel(43, 3, 16, 18, 'en')).toBe('John 3:16-18');
});

test('without JavaScript the row has both references, and every verse is a link to its place', async () => {
  const html = await (await app.request('/nb/profetier')).text();
  const row = html.slice(html.indexOf('<details class="fl-expand"'), html.indexOf('</details>', html.indexOf('<details class="fl-expand"')));
  expect(row.slice(0, row.indexOf('</summary>'))).toMatch(/1 Mos 3,15.*→.*Gal 4,4/s);
  expect(row).toContain('href="/nb/1mos/3#v15"');
  expect(row).toContain('href="/nb/gal/4#v4"');
  // The choice of topic does nothing without JavaScript, so it is not offered.
  expect(html).toMatch(/<div[^>]*data-group-chips[^>]*hidden/);
});

test('the choice of topic leaves the prophecies of that topic, and the number says how many', async () => {
  await open('/nb/profetier');
  const seen = await page.evaluate(() => {
    return [...document.querySelectorAll<HTMLButtonElement>('[data-group-chips] button')].map((o) => {
      o.click();
      const rows = [...document.querySelectorAll<HTMLElement>('.fl-expand')].filter((r) => r.offsetParent !== null).length;
      return { topic: o.value, rows, says: parseInt(o.querySelector('.fl-chip-count')!.textContent!, 10) };
    });
  });
  expect(seen.length).toBeGreaterThan(5);
  for (const s of seen) expect(s.says, s.topic).toBe(s.rows);
  expect(seen.slice(1).reduce((n, s) => n + s.rows, 0)).toBe(seen[0]!.rows);
});

// On a phone the arcs of the prophecies stay there instead, so another list is asked.
for (const [path, width] of [['/nb/historier/kategori/kongetiden', 320], ['/nb/profetier', 1280]] as const) {
  test(`the heading of the part stays below the header (${width} px)`, async () => {
    await open(path, width);
    const at = await page.evaluate(() => {
      const section = document.querySelectorAll<HTMLElement>('.fl-section')[2]!;
      scrollTo({ top: section.getBoundingClientRect().top + scrollY + 100, behavior: 'instant' });
      const h = section.querySelector('h2')!.getBoundingClientRect();
      const header = document.querySelector('.site-header')!.getBoundingClientRect();
      return { gap: h.top - header.bottom, onTop: document.elementFromPoint(h.left + 5, h.bottom - 12) === section.querySelector('h2') };
    });
    expect(Math.abs(at.gap)).toBeLessThanOrEqual(1);
    expect(at.onTop).toBe(true);
  });
}

describe('the verse sheet', () => {
  const openVerse = async () => {
    await open('/nb/profetier');
    return page.evaluate(() => {
      const row = document.querySelector<HTMLDetailsElement>('.fl-expand')!;
      row.open = true;
      const num = row.querySelector<HTMLElement>('.fl-verse-num')!;
      num.focus();
      num.click();
    });
  };
  const state = () =>
    page.evaluate(() => {
      const d = document.querySelector<HTMLDialogElement>('dialog.fl-sheet');
      const r = d?.getBoundingClientRect();
      return {
        open: d?.open ?? false,
        title: d?.querySelector('h2')?.textContent,
        read: d?.querySelector('a')?.getAttribute('href')?.replace(location.origin, ''),
        focusInside: !!d?.contains(document.activeElement),
        focusOn: document.activeElement?.className,
        bottom: r ? Math.round(innerHeight - r.bottom) : null,
        small: d ? [...d.querySelectorAll('a, button')].filter((b) => b.getBoundingClientRect().height < 44).length : null,
        path: location.pathname,
      };
    });

  test('a press on a verse opens it at the bottom, with the way into the chapter', async () => {
    await openVerse();
    const s = await state();
    expect(s).toMatchObject({ open: true, title: '1 Mos 3,15', read: '/nb/1mos/3#v15', focusInside: true, bottom: 0, small: 0, path: '/nb/profetier' });
  });

  test('Esc closes it and gives the focus back to the verse', async () => {
    await openVerse();
    await page.key('Escape');
    await Bun.sleep(100);
    expect(await state()).toMatchObject({ open: false, focusOn: 'fl-verse-num' });
  });

  test('a press outside closes it', async () => {
    await openVerse();
    await page.mouseClick(190, 60);
    await Bun.sleep(100);
    expect((await state()).open).toBe(false);
  });
});
