// The menu, the settings, the editions, Offline and What is new (#353).
// In real Chrome: whether a menu fits a screen, and whether a row shows the value
// that applies, is not in the HTML.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { createApp } from '../src/app.ts';
import { getBibleEditions, initBooks } from '../src/lib/bible.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
// @ts-expect-error — shared client module without types
import { settingOn } from '../public/js/store.js';
import { startServer } from './test-server.ts';
import { CONFESSIONS_LOCALES } from '../src/lib/confessions-path.ts';
import { WORDS_LOCALES } from '../src/lib/words-path.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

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

const open = async (path: string, settings?: object, height = 844) => {
  await page.setViewport({ width: 390, height, mobile: true });
  if (settings) {
    await page.navigate(`${server.url.origin}/nb/om`);
    await page.evaluate((s: string) => localStorage.setItem('bible-settings', s), JSON.stringify(settings));
  }
  await page.navigate(`${server.url.origin}${path}`);
};

describe('the menu on a phone', () => {
  for (const locale of LOCALES) {
    test(`/${locale}/: all of it on one screen`, async () => {
      await open(`/${locale}/om`);
      const m = await page.evaluate(() => {
        document.querySelector<HTMLDetailsElement>('.mobile-menu')!.open = true;
        const panel = document.querySelector('.mobile-panel')!;
        const links = [...panel.querySelectorAll('a')].map((a) => a.getBoundingClientRect());
        return {
          links: links.length,
          below: panel.scrollHeight - panel.clientHeight,
          lowest: Math.max(...links.map((r) => r.bottom)),
          low: Math.min(...links.map((r) => Math.round(r.height))),
        };
      });
      expect(m.links).toBe(23 + Number(WORDS_LOCALES.includes(locale)) + Number(CONFESSIONS_LOCALES.includes(locale)));
      expect(m.below).toBeLessThanOrEqual(0);
      expect(m.lowest).toBeLessThanOrEqual(844);
      expect(m.low).toBeGreaterThanOrEqual(44);
    });
  }
});

describe('the settings (the page itself: settings-page.test.ts)', () => {
  test('the church year is one choice, and what the reader had turned off stays off', () => {
    expect(settingOn({}, 'showChurchYear')).toBe(true);
    expect(settingOn({ showTodaysDay: false, showReadingTexts: false }, 'showChurchYear')).toBe(false);
    expect(settingOn({ showTodaysDay: false }, 'showChurchYear')).toBe(true);
    expect(settingOn({ showChurchYear: true, showTodaysDay: false, showReadingTexts: false }, 'showChurchYear')).toBe(true);
    expect(settingOn({ searchResultTypes: { days: false } }, 'searchResultTypes.days')).toBe(false);
  });

  test('the original text under a verse can be turned off', async () => {
    const rows = (settings: object) =>
      open('/nb/joh/3', settings, 1000).then(async () => {
        await page.evaluate(() => document.querySelector<HTMLElement>('.verse[data-verse-num="16"] .verse-text')!.click());
        for (let i = 0; i < 50; i++) {
          const ids = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-fetched]')].map((r) => r.dataset.blockId!));
          if (ids.length > 0) return ids;
          await Bun.sleep(100);
        }
        return [];
      });
    expect(await rows({})).toContain('original');
    const without = await rows({ showOriginalText: false });
    expect(without.length).toBeGreaterThan(0);
    expect(without).not.toContain('original');
  });
});

describe('the editions are one list, by language', () => {
  const groupsOf = (part: string) => [...part.matchAll(/<summary>([^<]+?) <span/g)].map((m) => m[1]!);

  test('the language of the page first, and the same order everywhere', async () => {
    for (const [locale, first] of [['nb', 'Norsk'], ['de', 'Deutsch'], ['es', 'Español']] as const) {
      const offline = groupsOf(await html(`/${locale}/offline`)).filter((g) => g !== DICTIONARIES[locale]['off.books']);
      expect(offline[0]).toBe(first);
      const shown = [...(await html(`/${locale}/innstillinger`)).matchAll(/data-shown-language="([^"]+)"/g)].map((m) => m[1]!);
      expect(shown).toEqual(offline);
      expect(groupsOf(await html(`/${locale}/oversettelser`))[0]).toBe(first);
    }
  });

  test('every edition has its row, and the search finds it by language', async () => {
    await open('/nb/oversettelser');
    const shown = await page.evaluate(() => {
      const input = document.querySelector<HTMLInputElement>('[data-edition-search] input')!;
      input.value = 'tysk';
      input.dispatchEvent(new Event('input'));
      return [...document.querySelectorAll<HTMLElement>('[data-edition]')].filter((r) => r.checkVisibility()).map((r) => r.dataset.edition!);
    });
    const editions = await getBibleEditions();
    expect(shown.toSorted()).toEqual(editions.filter((e) => e.lang_iso639_1 === 'de').map((e) => e.id).toSorted());
    const page_ = await html('/nb/oversettelser');
    for (const e of editions) expect(page_).toContain(`data-edition="${e.id}"`);
  });
});

test('Offline says nothing about what is not downloaded', async () => {
  await open('/nb/offline');
  await Bun.sleep(300);
  const m = await page.measure(() => ({
    has: document.querySelector<HTMLElement>('[data-offline-has]')!.hidden,
    chosen: [...document.querySelectorAll<HTMLInputElement>('[data-dl-bible]:checked')].map((i) => i.dataset.dlBible),
  }));
  expect(m).toEqual({ has: true, chosen: ['osnb'] });
});

test('What is new: ten in full, the rest by month, and nothing technical', async () => {
  const page = await html('/nb/changes');
  expect(page).not.toContain('Behind the scenes');
  const [newest, months] = page.split('class="changes-months"');
  expect(newest!.match(/<article/g)).toHaveLength(10);
  expect(months!.match(/<details/g)!.length).toBeGreaterThan(3);
});

test('About: the help stands first', async () => {
  const page = await html('/nb/om');
  expect(page.indexOf('id="hjelp"')).toBeLessThan(page.indexOf(DICTIONARIES.nb['about.project']));
  expect(page.match(/<details class="set-group"/g)).toHaveLength(11);
  expect(page.slice(page.indexOf('id="hjelp"'))).toMatch(/^id="hjelp"><details class="set-group" open/);
});
