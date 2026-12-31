// The map of a chapter (#409): every one of them can be drawn, says where the
// verses are, and speaks the language of the page.
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getAllPersonsData, initBooks } from '../src/lib/bible.ts';
import { chapterMap, mappedChapters, placeName } from '../src/lib/chapter-map.ts';
import { getSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import type { PlaceLine } from '../src/lib/map.ts';
import places from '../src/lib/places.json';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
beforeAll(() => initBooks());
const PLACES = places as unknown as PlaceLine[];
const html = async (path: string) => (await app.request(path)).text();

describe('all the maps', () => {
  test('have a number everywhere, and every name inside the frame, also for large text', () => {
    const chapters = mappedChapters();
    expect(chapters.length).toBe(843);
    const wrong: string[] = [];
    for (const large of [false, true])
      for (const [book, chapter] of chapters) {
        const { svg, places: named } = chapterMap(book, chapter, 'nb', { large, label: (n) => n });
        const width = large ? 230 : 358;
        if (/NaN|undefined|Infinity/.test(svg)) wrong.push(`${book}-${chapter}: not a number`);
        if (named.length === 0 || named.some((p) => !p.name || p.verses.length === 0)) wrong.push(`${book}-${chapter}: a place without a name or a verse`);
        for (const [, x, anchor, name] of svg.matchAll(/<text x="([-\d.]+)" y="[-\d.]+" text-anchor="(\w+)" font-size="13" class="map-place"[^>]*>([^<]*)</g)) {
          const long = name!.replace(/&#?\w+;/g, '’').length * 13 * 0.565;
          const left = anchor === 'start' ? Number(x) : anchor === 'end' ? Number(x) - long : Number(x) - long / 2;
          if (left < 0 || left + long > width) wrong.push(`${book}-${chapter}: ${name}`);
        }
      }
    expect(wrong).toEqual([]);
  });

  test('every verse of a place is there', async () => {
    const rows = (await getSql()`SELECT book_id AS b, chapter AS c, verse AS v FROM verses WHERE bible = 'osnb'`) as { b: number; c: number; v: number }[];
    const verses = new Set(rows.map((r) => `${r.b}-${r.c}-${r.v}`));
    expect(PLACES.flatMap((p) => p[7].map((v) => v.join('-'))).filter((v) => !verses.has(v))).toEqual([]);
  });
});

describe('the names', () => {
  const line = (english: string) => PLACES.find((p) => p[2] === english)!;
  test('are spelled as the chapter spells them', () => {
    expect(placeName(line('Tyre'), 'nb', 'mot Tyrus').name).toBe('Tyrus');
    expect(placeName(line('Tyre'), 'nb', 'til Tyros').name).toBe('Tyros');
    expect(placeName(line('Babylon'), 'nn', 'kongen av Babel').name).toBe('Babel');
    expect(placeName(line('Babylon'), 'nn', 'til Babylon').name).toBe('Babylon');
    expect(placeName(line('Joppa'), 'nb', 'Han dro ned til Jafo').name).toBe('Jafo');
  });
  test('are in the language of the page, and marked where only the English one is known', () => {
    const names = (english: string) => LOCALES.map((l) => placeName(line(english), l, '').name);
    expect(Object.fromEntries(LOCALES.map((l, i) => [l, names('Egypt')[i]!]))).toEqual({ en: 'Egypt', nb: 'Egypt', nn: 'Egypt', sv: 'Egypten', fr: 'Égypte', es: 'Egipto', fi: 'Egypti', de: 'Ägypten' });
    expect(placeName(line('Nineveh'), 'de', '')).toEqual({ name: 'Ninive', english: false });
    expect(placeName(line('Valley of Hinnom'), 'fi', '')).toEqual({ name: 'Valley of Hinnom', english: true });
    expect(placeName(line('Nineveh'), 'en', '')).toEqual({ name: 'Nineveh', english: false });
  });
});

describe('the page of a map', () => {
  test('answers for a chapter with places, on every language, and for no other', async () => {
    for (const l of LOCALES) expect((await app.request(`/${l}/figur/kart/1sam/17`)).status, l).toBe(200);
    for (const path of ['/nb/figur/kart/sal/117', '/nb/figur/kart/1sam/99', '/nb/figur/noe/1sam/17', '/nb/figur/kart/nei/1']) expect((await app.request(path)).status, path).toBe(404);
    expect(await html('/nb/figur/kart/1sam/17')).toContain('noindex');
  });
  test('/om names where the places and the coast are from', async () => {
    const page = await html('/nb/om');
    expect(page).toContain('openbible.info');
    expect(page).toContain('CC BY 4.0');
    expect(page).toContain('naturalearthdata.com');
  });
});

describe('on the reading page', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ fetch: app.fetch });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  });
  afterAll(async () => {
    await chrome?.close();
    server?.stop(true);
  });
  const until = async (what: string) => {
    for (let i = 0; i < 100; i++) {
      if (await page.evaluate((code: string) => Boolean(new Function(`return ${code}`)()), what)) return;
      await Bun.sleep(50);
    }
    throw new Error(`never: ${what}`);
  };
  const press = (selector: string) =>
    page.evaluate((s: string) => {
      [...document.querySelectorAll(s)].find((el) => el.checkVisibility())!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }, selector);

  for (const [width, size] of [[320, 16], [320, 24], [390, 16], [390, 24], [1280, 16]] as const)
    test(`the map opens and closes, a place shows its verse, and nothing is wider than the screen (${width} px, ${size} px text)`, async () => {
      await page.setViewport({ width, height: 844 });
      await page.navigate(`${server.url.origin}/nb/1sam/17`);
      await page.evaluate((px: number) => { document.documentElement.style.fontSize = `${px}px`; }, size);
      expect(await page.measure(() => [...document.querySelectorAll<HTMLElement>('[data-figures]')].filter((f) => f.checkVisibility()).length)).toBe(1);
      await press('[data-figures] .figs-row > a');
      await until(`document.querySelector('.fig .map')`);
      await press('.map [data-place="1"]');
      const seen = await page.measure(() => {
        const card = document.querySelector<HTMLElement>('.fig-place:not([hidden])')!;
        return {
          name: card.querySelector('h3')!.textContent,
          words: card.querySelector('[data-place-text]')!.textContent!.length > 20,
          verse: card.querySelector('a')!.getAttribute('href'),
          pressed: document.querySelectorAll('.fig .fl-chip[aria-pressed="true"]').length,
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          letters: parseFloat(getComputedStyle(document.querySelector('.map-place')!).fontSize) * (document.querySelector('.map')!.getBoundingClientRect().width / (document.querySelector('.map') as SVGSVGElement).viewBox.baseVal.width),
        };
      });
      expect(seen).toMatchObject({ name: 'Betlehem', words: true, pressed: 1, over: 0 });
      expect(seen.verse).toStartWith('/nb/1sam/17#v');
      expect(seen.letters).toBeGreaterThan(size === 24 ? 15 : 10.5);
      await press('[data-figures] .figs-row > a');
      expect(await page.measure(() => document.querySelector('.fig')!.checkVisibility())).toBe(false);
    });
});
