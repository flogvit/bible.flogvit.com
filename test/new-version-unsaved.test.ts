// «YOU HAVE UNSAVED CHANGES» IS SAID ONLY WHEN THERE ARE ANY (#381)
//
// After a release «A new version is out» comes up on an open page. ny-versjon.js
// (the portal's file) compares every field with its default in the HTML before it
// reloads. Our scripts put the reader's saved choice in a field, so on every
// chapter page and in the settings the reader who had changed nothing was told
// they had. No error count on the server shows that.
//
//   UNTOUCHED  every page in PAGES reloads at the first press.
//   SAVED      so does a page that shows what the reader has saved, before and
//              after a choice that is saved the moment it is made.
//   NOT SAVED  a text that is only on the page still gives the warning, also when
//              a choice beside it has just been saved.

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { PAGES } from './pages.ts';
import { L } from './paths.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let server: ReturnType<typeof Bun.serve>;
let konto: ReturnType<typeof startMockKonto>;
let base = '';
let chrome: Chrome;

beforeAll(async () => {
  await initBooks();
  konto = startMockKonto({ plus: () => kontoUser({ id: 9_381, plus: true }) });
  const app = createApp();
  // What the reader has stays in the browser: no sync writes to the shared database.
  server = startServer({
    fetch: (req) => {
      const { pathname } = new URL(req.url);
      if (pathname.startsWith('/api/sync')) return new Response(null, { status: 503 });
      if (pathname.startsWith('/api/shares')) return Response.json({ shares: [{ itemId: 'dev-1', token: 'shared-link' }] });
      return app.fetch(req);
    },
  });
  base = server.url.origin;
  chrome = await Chrome.launch();
}, 60_000);

afterAll(async () => {
  await chrome?.close();
  server?.stop(true);
  konto?.stop(true);
  await closeSql();
}, 30_000);

/** What the first press on «Reload» does on the page as it stands. */
const firstPress = (page: Page) =>
  page.evaluate(() => {
    let reloaded = false;
    dispatchEvent(new CustomEvent('fv-ny-versjon', { detail: { id: `test-${performance.now()}`, last: () => (reloaded = true) } }));
    const bar = document.querySelector('.fv-ny-versjon')!;
    bar.querySelector<HTMLButtonElement>('.fv-ny-versjon-last')!.click();
    bar.querySelector<HTMLButtonElement>('.fv-ny-versjon-senere')!.click();
    return reloaded ? 'reloads' : 'warns';
  });

/** Waits for what a script fetches and then puts on the page. */
const until = (page: Page, selector: string) =>
  page.evaluate(async (wanted: string) => {
    const end = Date.now() + 10_000;
    while (!document.querySelector(wanted)) {
      if (Date.now() > end) throw new Error(`never came: ${wanted}`);
      await new Promise((r) => setTimeout(r, 20));
    }
  }, selector);

describe('UNTOUCHED: the first press reloads', () => {
  let page: Page;
  beforeAll(async () => {
    page = await chrome.open(`${base}/en/om`);
  });
  afterAll(() => page?.close());

  for (const { path, name } of PAGES) {
    test(`${path} — ${name}`, async () => {
      await page.navigate(base + L(path));
      if (path === '/oversettelser') await until(page, '[data-trans-mapping] option');
      expect(await firstPress(page)).toBe('reloads');
    });
  }
});

describe('WITH WHAT THE READER HAS', () => {
  let page: Page;

  const NOW = 1_790_000_000_000;
  const STORED = {
    'bible-settings': {
      showVerseNumbers: false,
      flowingText: true,
      fontSize: 'large',
      layoutMode: 'reading',
      secondaryBible: 'user:mine',
      showVerseFootnotes: false,
      hiddenBibles: ['kjv'],
    },
    'bible-devotionals': [
      {
        id: 'dev-1',
        slug: 'my-text',
        title: 'My text',
        tags: [],
        type: 'andakt',
        verses: [],
        date: '2026-12-01',
        createdAt: NOW,
        updatedAt: NOW,
        versions: [{ id: 'v-1', name: '', content: 'What I wrote', createdAt: NOW, locked: false, presentations: [] }],
      },
    ],
    'bible-verse-lists': [{ id: 'list-1', name: 'Mine', refs: ['joh-18-38'], createdAt: NOW, updatedAt: NOW }],
    'bible-notes': [{ id: 'note-1', bookId: 43, chapter: 3, verse: 17, content: 'My note', createdAt: NOW, updatedAt: NOW }],
  };

  beforeEach(async () => {
    page = await chrome.open(`${base}/en/om`);
    await page.evaluate(async (stored: Record<string, unknown>) => {
      document.cookie = 'fv-session=plus; path=/';
      for (const [name, value] of Object.entries(stored)) Storage.prototype.setItem.call(localStorage, name, JSON.stringify(value));
      const idb = await import('/js/offline-db.js' as string);
      await idb.addUserBible({ id: 'user:mine', name: 'My own', mappingId: 'osnb', verseCounts: {}, uploadedAt: 1 });
    }, STORED);
  });
  afterEach(async () => {
    await page.evaluate(() => {
      document.cookie = 'fv-session=; path=/; max-age=0';
      localStorage.clear();
    });
    await page.close();
  });

  /** Presses a field the way a reader does, and says whether it is then on. */
  const press = (selector: string) =>
    page.evaluate((s: string) => {
      const field = document.querySelector<HTMLInputElement>(s)!;
      field.click();
      return field.checked;
    }, selector);
  const write = (selector: string, text: string) =>
    page.evaluate(
      (s: string, value: string) => {
        const field = document.querySelector<HTMLTextAreaElement>(s)!;
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
      },
      selector,
      text,
    );
  const settings = () => page.evaluate(() => JSON.parse(localStorage.getItem('bible-settings')!));

  test('SAVED: a chapter with the text settings, and one of them changed', async () => {
    await page.navigate(`${base}/en/matt/1`);
    const shown = await page.evaluate(() =>
      Object.fromEntries([...document.querySelectorAll<HTMLInputElement>('[data-text-toggle]')].map((b) => [b.dataset.textToggle, b.checked])),
    );
    expect(shown).toEqual({ showVerseNumbers: false, flowingText: true });
    expect(await firstPress(page)).toBe('reloads');
    expect(await press('[data-text-toggle="showVerseNumbers"]')).toBe(true);
    expect((await settings()).showVerseNumbers).toBe(true);
    expect(await firstPress(page)).toBe('reloads');
  });

  test('SAVED: a chapter with an edition of the reader’s own under the text', async () => {
    await page.navigate(`${base}/en/matt/1?secondary=user:mine`);
    await until(page, '[data-secondary-select] [data-user-bible]');
    expect(await page.evaluate(() => document.querySelector<HTMLSelectElement>('[data-secondary-select]')!.value)).toBe('user:mine');
    expect(await firstPress(page)).toBe('reloads');
  });

  test('SAVED: the settings with an edition of their own, and each kind of choice changed', async () => {
    await page.navigate(`${base}/en/innstillinger`);
    await until(page, '[data-edition-shown="user:mine"]');
    const held = await page.evaluate(() => ({
      second: document.querySelector<HTMLSelectElement>('[data-setting="secondaryBible"]')!.value,
      size: document.querySelector<HTMLInputElement>('[data-setting="fontSize"]:checked')!.value,
      footnotes: document.querySelector<HTMLInputElement>('[data-setting="showVerseFootnotes"]')!.checked,
      kjv: document.querySelector<HTMLInputElement>('[data-edition-shown="kjv"]')!.checked,
    }));
    expect(held).toEqual({ second: 'user:mine', size: 'large', footnotes: false, kjv: false });
    expect(await firstPress(page)).toBe('reloads');

    await press('[data-setting="showVerseFootnotes"]');
    expect(await firstPress(page)).toBe('reloads');
    await press('[data-setting="fontSize"][value="small"]');
    expect(await firstPress(page)).toBe('reloads');
    await press('[data-edition-shown="kjv"]');
    expect(await firstPress(page)).toBe('reloads');
    await page.evaluate(() => {
      const select = document.querySelector<HTMLSelectElement>('[data-setting="layoutMode"]')!;
      select.value = 'normal';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(await firstPress(page)).toBe('reloads');
    expect(await settings()).toMatchObject({ showVerseFootnotes: true, fontSize: 'small', layoutMode: 'normal', hiddenBibles: [] });
  });

  /** John 18 with the panel of verse 38 open: it has other versions, and what is fetched for it in place. */
  const openVerse = async () => {
    await page.navigate(`${base}/nb/joh/18`);
    await page.evaluate(() => {
      const verse = document.querySelector<HTMLElement>('.verse[data-verse-id="43-18-38"]')!;
      if (document.querySelector('[data-verse-lists-items] input')) return;
      (verse.querySelector<HTMLElement>('button, a') ?? verse).click();
    });
    await until(page, '[data-verse-lists-items] input');
    await until(page, '[data-version-radio]');
  };

  test('SAVED: a verse in a list and a version of it, both changed, and the panel opened again', async () => {
    await openVerse();
    expect(await firstPress(page)).toBe('reloads');
    expect(await press('[data-verse-lists-items] input')).toBe(false);
    expect(await firstPress(page)).toBe('reloads');
    expect(await press('[data-version-radio]:not(:checked)')).toBe(true);
    expect(await firstPress(page)).toBe('reloads');
    await page.navigate(`${base}/en/om`);
    await openVerse();
    expect(await page.evaluate(() => document.querySelector<HTMLInputElement>('[data-version-radio]:checked')!.value)).not.toBe('');
    expect(await firstPress(page)).toBe('reloads');
  });

  test('NOT SAVED: a note being written, also when a choice beside it has just been saved', async () => {
    await openVerse();
    await write('[data-note-input]', 'Half a thought');
    expect(await firstPress(page)).toBe('warns');
    await press('[data-verse-lists-items] input');
    await press('[data-version-radio]:not(:checked)');
    await press('[data-text-toggle="showVerseNumbers"]');
    expect(await firstPress(page)).toBe('warns');
  });

  test('SAVED, then NOT SAVED, then SAVED: a manuscript opened, written in, and stored', async () => {
    const content = () => page.evaluate(() => document.querySelector<HTMLTextAreaElement>('[data-editor-content]')!.value);
    await page.navigate(`${base}/en/manuskripter/my-text/rediger`);
    expect(await content()).toBe('What I wrote');
    expect(await firstPress(page)).toBe('reloads');
    await write('[data-editor-content]', 'What I wrote, and more');
    expect(await firstPress(page)).toBe('warns');
    await page.evaluate(async () => {
      while (!document.querySelector('[data-ms-saved]')!.textContent) await new Promise((r) => setTimeout(r, 20));
    });
    expect(await firstPress(page)).toBe('reloads');
    expect(await content()).toBe('What I wrote, and more');
  });

  test('SAVED: a manuscript that is shared, with its link in place', async () => {
    await page.navigate(`${base}/en/manuskripter/my-text`);
    await until(page, '.share-row:not([hidden])');
    expect(await page.evaluate(() => document.querySelector<HTMLInputElement>('.share-link')!.value)).toContain('/en/delt/shared-link');
    expect(await firstPress(page)).toBe('reloads');
  });

  // The place comes from the address, and a reload writes it again.
  for (const query of ['vers=joh-3-16', 'ref=John+3:16']) {
    test(`UNTOUCHED, then NOT SAVED: a new manuscript about a place (?${query})`, async () => {
      await page.navigate(`${base}/en/manuskripter/ny?${query}`);
      expect(await page.evaluate(() => document.querySelector<HTMLTextAreaElement>('[data-editor-content]')!.value)).toStartWith('[ref:');
      expect(await firstPress(page)).toBe('reloads');
      await write('[data-editor-content]', 'My own words');
      expect(await firstPress(page)).toBe('warns');
    });
  }

  test('NOT SAVED: a manuscript written by a reader without plus', async () => {
    await page.evaluate(() => (document.cookie = 'fv-session=; path=/; max-age=0'));
    await page.navigate(`${base}/en/manuskripter/ny`);
    await write('[data-editor-content]', 'Only here');
    await Bun.sleep(800); // past the 600 ms after which it is stored for those with plus
    expect(await firstPress(page)).toBe('warns');
  });

  test('SAVED, then NOT SAVED: a note opened to be edited, and written in', async () => {
    await page.navigate(`${base}/en/notater`);
    await until(page, '[data-note="note-1"] [data-mv-edit]');
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-note="note-1"] [data-mv-edit]')!.click());
    await until(page, '.mv-field');
    expect(await firstPress(page)).toBe('reloads');
    await write('.mv-field', 'My note, longer');
    expect(await firstPress(page)).toBe('warns');
  });

  test('NOT SAVED: a contribution being written', async () => {
    await page.navigate(`${base}/en/bidra`);
    expect(await firstPress(page)).toBe('reloads');
    await write('[data-comment]', 'I found this');
    expect(await firstPress(page)).toBe('warns');
  });

  test('NOT SAVED, then SAVED: a translation pasted in, and imported', async () => {
    await page.navigate(`${base}/en/oversettelser`);
    await until(page, '[data-trans-mapping] option');
    await write('[data-trans-name]', 'Pasted');
    await write('[data-trans-text]', 'Joh 3,16 For God so loved the world');
    expect(await firstPress(page)).toBe('warns');
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-trans-parse]')!.click());
    await until(page, '[data-trans-import]:not([hidden])');
    expect(await firstPress(page)).toBe('warns');
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-trans-import]')!.click());
    await until(page, '[data-trans-import][hidden]');
    expect(await firstPress(page)).toBe('reloads');
  });
});
