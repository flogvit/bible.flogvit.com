// The pictures of the themes: each has a drawing of its own and the verse it is drawn
// from, the page of a theme has both in its band, and the words stay off the motif.
// That every theme in free-bible has one is asked in scripts/check-drawings.ts: a new
// theme is shown without, and must not stop anything.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllThemes, initBooks, themeTitle } from '../src/lib/bible.ts';
import { symbolsIn } from '../src/lib/chapter-pictures.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { localeToContentLanguage } from '../src/lib/lang.ts';
import { themeDrawing, themePicture } from '../src/lib/theme-pictures.ts';
import pictures from '../src/lib/theme-pictures.json' with { type: 'json' };
import { verseCounts } from '../src/lib/verse-counts.ts';
import { verseRefLabel } from '../src/lib/verse-ref-label.ts';
import { titleLength } from '../src/views/cover.tsx';
import { themeBand, ThemePicture } from '../src/views/theme.tsx';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const ids = Object.keys(pictures);
const FILE = /\/img\/themes\.svg[^"#]*#theme-([^"]+)"/;

beforeAll(initBooks);

describe('the pictures', () => {
  test('every drawing has its verse, and every verse its drawing', () => {
    expect(ids.length).toBeGreaterThan(100);
    expect([...symbolsIn('themes').keys()].sort()).toEqual(ids.map((id) => `theme-${id}`).sort());
    expect(ids.filter((id) => themeDrawing(id).length < 1000)).toEqual([]);
  });

  test('the verse is in the Bible', () => {
    const wrong = ids.filter((id) => {
      const [book, chapter, verse, end = verse] = themePicture(id)!;
      return !(verse >= 1 && verse <= end && end <= (verseCounts[book]?.[chapter - 1] ?? 0));
    });
    expect(wrong).toEqual([]);
  });

  test('a drawing has only the colours a book gives, and the clock of the other drawings', async () => {
    const known = new Set(['--a', '--d', '--m', '--l', '--g', '--t', ...((await Bun.file('public/css/live.css').text()).match(/--\w+/g) ?? [])]);
    const asked = new Set(ids.flatMap((id) => themeDrawing(id).match(/(?<=var\()--[\w-]+/g) ?? []));
    expect([...asked].filter((name) => !known.has(name))).toEqual([]);
    expect(ids.filter((id) => !/var\(--(?:sway|lean|shake|glow2?|out|turn),0\)/.test(themeDrawing(id)))).toEqual([]);
  });

  test('a theme that is newer than the drawings has the cover of its book', () => {
    expect(themePicture('not-drawn-yet')).toBeNull();
    expect(themeBand('not-drawn-yet', 45)).toEqual({ book: 45 });
    expect(String(ThemePicture({ id: 'not-drawn-yet', book: 45 }))).toContain('#cover-45"');
  });
});

describe('on the pages', () => {
  test('/temaer: every theme has its own picture, in the colour of the verse', async () => {
    const tiles = [...(await html('/nb/temaer')).matchAll(/<a href="\/nb\/temaer\/([^"]+)">(.*?)<\/a>/gs)];
    expect(tiles.length).toBe((await getAllThemes('nb')).length);
    const drawn = tiles.filter(([, id]) => themePicture(decodeURIComponent(id!)));
    expect(drawn.length).toBeGreaterThan(100);
    const wrong = drawn.filter(([, id, tile]) => FILE.exec(tile!)?.[1] !== decodeURIComponent(id!) || !tile!.includes(` book-${themePicture(decodeURIComponent(id!))![0]} `));
    expect(wrong.map(([, id]) => id)).toEqual([]);
  });

  test('the page of a theme has the drawing in the band, the colour of the verse and the way to it, in every language', async () => {
    for (const locale of LOCALES) {
      const page = await html(`/${locale}/temaer/omvendelse`);
      expect(page, locale).toMatch(/<html[^>]* book-29"/);
      const band = page.slice(page.indexOf('<header class="band'), page.indexOf('</header>', page.indexOf('<header class="band')));
      expect(band, locale).toContain(themeDrawing('omvendelse'));
      expect(band, locale).toMatch(new RegExp(`<a href="/${locale}/[^"/]+/2#v12-13">[^<]+\\s2[:,.]12.13</a>`));
      expect(band, locale).toContain(DICTIONARIES[locale]['pe.onDrawing']);
    }
  });

  test('the file with all the drawings is asked for where there are many, not where there is one or the list is closed', async () => {
    const asks = (page: string) => / href="\/img\/themes\.svg/.test(page);
    expect(asks(await html('/nb/temaer'))).toBe(true);
    expect(asks(await html('/nb/sok?q=bønn&slag=themes'))).toBe(true);
    expect(asks(await html('/nb/temaer/omvendelse'))).toBe(false);
    const search = await html('/nb/sok?q=bønn');
    expect(search).toContain(themeDrawing('bonn'));
    expect(asks(search)).toBe(false);
    const chapter = await html('/nb/rom/5');
    expect(chapter).toMatch(/ data-href="\/img\/themes\.svg/);
    expect(asks(chapter)).toBe(false);
  });
});

describe('in the browser', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ idleTimeout: 60, fetch: withRootSize(app.fetch) });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);
  const go = (path: string) => page.navigate(`${server.url.origin}${path}`);

  test('a chapter has the pictures when the reader opens the list, and the file is not fetched before', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/rom/5');
    const seen = await page.evaluate(async () => {
      const fetched = () => performance.getEntriesByType('resource').some((r) => r.name.includes('/img/themes.svg'));
      const wait = async (done: () => boolean) => { for (let i = 0; i < 100 && !done(); i++) await new Promise((r) => setTimeout(r, 50)); };
      const list = document.querySelector<HTMLDetailsElement>('[data-block-id="temaer"]')!;
      const drawn = () => [...list.querySelectorAll<SVGUseElement>('.person-theme use')].filter((use) => use.getBBox().width > 100).length;
      const before = [fetched(), drawn()];
      document.querySelector<HTMLElement>('#rd-study')!.showPopover();
      list.open = true;
      const all = list.querySelectorAll('.rd-list li').length;
      await wait(() => drawn() === all);
      return { before, after: [fetched(), drawn() === all, all > 5] };
    });
    expect(seen).toEqual({ before: [false, 0], after: [true, true, true] });
  });

  /** Each title is put in the band of one page: a thousand page loads would say the same. */
  let titles: { lang: string; title: string; len: number; from: string }[];
  beforeAll(async () => {
    const rows = await Promise.all(LOCALES.map(async (lang) => (await getAllThemes(localeToContentLanguage(lang))).flatMap((theme) => {
      const verse = themePicture(theme.name);
      const title = themeTitle(theme);
      return verse ? [{ lang, title, len: titleLength(title), from: `${DICTIONARIES[lang]['pe.onDrawing']} ${verseRefLabel(...verse, lang)}` }] : [];
    })));
    titles = rows.flat();
  });

  for (const [width, size] of [[320, 16], [320, 24], [390, 16], [768, 16], [1100, 16], [1440, 16], [1440, 24]] as const) {
    test(`${width} px, text of ${size} px: the title stands clear of the motif and of the way to the verse`, async () => {
      expect(titles.length).toBeGreaterThan(800);
      await page.setViewport({ width, height: 844, mobile: width < 1000 });
      await go(`/nb/temaer/omvendelse?root=${size}px`);
      const wrong = await page.evaluate((all: typeof titles) => {
        const band = document.querySelector<HTMLElement>('.band')!;
        const [h1, art, back, way] = ['h1', '.band-art', '.band-back', '.band-drawn a'].map((s) => band.querySelector<HTMLElement>(s)!) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
        const { paddingTop, paddingLeft } = getComputedStyle(art);
        const beside = getComputedStyle(h1.parentElement!).display === 'block';
        const words = (el: HTMLElement) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        };
        const out: string[] = [];
        for (const { lang, title, len, from } of all) {
          document.documentElement.lang = lang;
          band.dataset.len = String(len);
          h1.textContent = title;
          way.textContent = from;
          const [t, b, w, a] = [words(h1), words(back), way.getBoundingClientRect(), art.getBoundingClientRect()];
          const say = (what: string) => out.push(`${lang} «${title}» ${what}`);
          if (document.documentElement.scrollWidth > innerWidth || t.right > innerWidth || w.right > innerWidth) say('is wider than the screen');
          // The drawing begins inside its own box: above the motif on a phone, before it on a wide screen.
          if (beside ? t.right > a.left + parseFloat(paddingLeft) : h1.getBoundingClientRect().bottom > a.top + parseFloat(paddingTop)) say('is on the motif');
          if (w.top < t.bottom && w.bottom > t.top + 4) say('is on the way to the verse');
          if (w.left < b.right && w.top < b.bottom && w.bottom > b.top) say('has the way to the verse on the way back');
        }
        return out;
      }, titles);
      expect(wrong).toEqual([]);
    });
  }
});
