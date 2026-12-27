// The church year (#346): one list of the days that come, each once, and a day
// with its texts first.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllDays, getAllReadingTexts, initBooks } from '../src/lib/bible.ts';
import { churchDayById, comingChurchDays, readingDayNames } from '../src/lib/church-year.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  server = startServer({ idleTimeout: 60, fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const html = async (path: string) => {
  const res = await app.request(path);
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
/** The rows of the list: [path, date]. The next day is a card, not a row. */
const rows = (text: string) => [...text.matchAll(/<a class="fl-row fl-link-row cy-row" href="([^"]+)"><span class="cy-dot[^>]*><\/span><time class="cy-day" datetime="([^"]+)"/g)].map((m) => [m[1]!, m[2]!] as const);
const nextPath = (text: string) => /<section class="cy-next"[\s\S]*?<a class="cy-wheel-link" href="([^"]+)"/.exec(text)?.[1];

describe('the list', () => {
  test('every day of the year is there once, in order, and none has passed', async () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const locale of LOCALES) {
      const text = await html(`/${locale}/dager`);
      const list = rows(text);
      const paths = [nextPath(text)!, ...list.map(([path]) => path)];
      expect(new Set(paths).size).toBe(paths.length);
      const dates = list.map(([, date]) => date);
      expect(dates).toEqual([...dates].sort());
      expect(dates.filter((d) => d < today)).toEqual([]);
      const missing = (await getAllDays(locale)).filter((d) => !paths.includes(`/${locale}/dager/${d.id}`)).map((d) => d.id);
      expect({ locale, missing }).toEqual({ locale, missing: [] });
    }
  });

  test('a day of the lectionary that is a day of the year stands under that one, whatever the source calls it', async () => {
    const coming = await comingChurchDays('2026-12-23', 'nb');
    const at = (date: string) => coming.filter((d) => d.date === date).map((d) => [d.name, d.day?.id]);
    expect(coming[0]).toMatchObject({ date: '2026-12-24', name: 'Julaften' });
    expect(at('2026-12-26')).toEqual([['Stefanusdag', 'stefanusdag']]);
    // Two sets of texts on one date is one row, and a Jewish feast that day is its own.
    expect(at('2027-11-07')).toEqual([['Allehelgensdag · Minnedag', 'allehelgensdag']]);
    expect(at('2026-12-27')).toEqual([['Romjulssøndag', undefined]]);
    // The day of prayer is five days late in the days of the year; the lectionary has the date.
    expect(at('2027-10-31')).toEqual([['Bots- og bønnedag · Reformasjonsdagen', 'bots-og-boennedag']]);
    expect(at('2027-11-05')).toEqual([]);
    expect(coming.filter((d) => d.name.startsWith('Julaften'))).toHaveLength(1);
    // And the date is the same in a language without the lectionary.
    expect((await churchDayById('paaskenatt', '2027-01-01', 'en'))!.date).toBe('2027-03-27');
  });

  test('from any date of the year ahead, no day is twice', async () => {
    const last = (await getAllReadingTexts('nb')).at(-1)!.date;
    for (const today of ['2026-12-24', '2026-12-25', '2027-03-22', '2027-06-10', '2028-05-01', last]) {
      const coming = await comingChurchDays(today, 'nb');
      const names = coming.map((d) => d.day?.id ?? d.name);
      expect({ today, twice: names.filter((n, i) => names.indexOf(n) !== i) }).toEqual({ today, twice: [] });
      expect(coming.filter((d) => d.date < today)).toEqual([]);
      expect(coming.length).toBeGreaterThanOrEqual(48);
    }
  });

  test('the choices say how many they leave, and leave as many', async () => {
    const all = await html('/nb/dager');
    const counts = [...all.matchAll(/<span class="fl-chip-count"> (\d+)</g)].map((m) => Number(m[1]));
    expect(rows(all).length + 1).toBe(counts[0]!);
    for (const [i, choice] of ['hoytid', 'jodisk'].entries()) {
      const text = await html(`/nb/dager?utvalg=${choice}`);
      expect(rows(text).length).toBe(counts[i + 1]!);
      expect(counts[i + 1]!).toBeGreaterThan(5);
    }
  });

  test('the old list of readings leads here, in every language', async () => {
    for (const locale of LOCALES) {
      const res = await app.request(`/${locale}/lesetekster`);
      expect([res.status, res.headers.get('location')]).toEqual([301, `/${locale}/dager`]);
    }
  });
});

describe('one day', () => {
  test('Christmas Day ends Micah 5:4a before Assyria (#359)', async () => {
    const text = await html('/nb/lesetekster/2026-12-25');
    expect(text).toContain('Og dette skal være fred:');
    expect(text).not.toContain('Assyria');
  });

  test('Christmas Eve has the church’s own text, before what the day is about', async () => {
    const text = await html('/nb/dager/julaften');
    const first = text.indexOf('Luk 2,1–20');
    expect(first).toBeGreaterThan(0);
    expect(text.indexOf('I de dager gikk det ut en befaling')).toBeGreaterThan(first);
    expect(text.indexOf('Om dagen')).toBeGreaterThan(first);
    // Without the lectionary: the day's own main text.
    expect(await html('/en/dager/julaften')).toMatch(/fl-row-name">Matt 1:18-25</);
  });

  test('the date in the lectionary leads to the day, and the day has every reference it had', async () => {
    const { date } = (await churchDayById('julaften', undefined, 'nb'))!;
    expect(await html(`/nb/lesetekster/${date}`)).toContain('href="/nb/dager/julaften"');
    const row = (await getAllDays('nb')).find((d) => d.id === 'julaften')!;
    const text = await html('/nb/dager/julaften');
    for (const ref of JSON.parse(row.content).references) expect(text).toMatch(new RegExp(`/${ref.chapterId}\\?verses=|/${ref.chapterId}#v`));
  });

  test('one press from the list to the text, on a phone (#363)', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate(`${server.url.origin}/nb/dager?utvalg=hoytid`);
    const press = async (selector: string) => {
      const loaded = page.evaluate((s: string) => document.querySelector<HTMLElement>(s)!.click(), selector);
      await loaded.catch(() => {});
      await Bun.sleep(800);
    };
    const visible = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.fl-verse')].some((v) => v.checkVisibility()));
    await press('a[href="/nb/dager/julaften"]');
    expect(await page.evaluate(() => location.pathname)).toBe('/nb/dager/julaften');
    expect(await visible()).toBe(true);
    // Every text stands open, and one can still be closed.
    expect(await page.evaluate(() => document.querySelectorAll('.cy-readings details:not([open])').length)).toBe(0);
    await press('.cy-readings summary');
    expect(await page.evaluate(() => document.querySelectorAll('.cy-readings details:not([open])').length)).toBe(1);
  });

  test('a text in the card of the next day opens on its page', async () => {
    const text = await html('/nb/dager');
    const [, href] = /<a class="cy-text" href="([^"]+)"/.exec(text)!;
    await page.navigate(`${server.url.origin}${href}`);
    await Bun.sleep(300);
    const id = decodeURIComponent(href!.split('#')[1]!);
    expect(await page.evaluate((i: string) => document.getElementById(i)!.checkVisibility(), id)).toBe(true);
  });
});

test('a day’s names, once each', () => {
  expect(readingDayNames([{ name: 'Julenatt /Ottesang' }, { name: 'Julenatt / Ottesang' }])).toBe('Julenatt / Ottesang');
  expect(readingDayNames([{ name: 'Julenatt' }, { name: 'Juledag' }])).toBe('Julenatt · Juledag');
});
