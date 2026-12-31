// «How are you?» (#523).
//
//   THE CONTENT   every verse, theme, story and picture an answer names is there, and the
//                 helplines stand on every part of the page.
//   THE LANGUAGES the page is in the languages it is written in, and nowhere else.
//   THE PROMISE   what the reader presses is not sent, not in the address, not in the
//                 title, and the week is kept on the device only.
//   THE LAYOUT    every part at 320 and 390 px, with 100 and 150 % text, light and dark.
//
// It is not in PAGES: those sweeps ask for every page in every language.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getStoryBySlug, getThemeByName, initBooks } from '../src/lib/bible.ts';
import { symbolsIn } from '../src/lib/chapter-pictures.ts';
import { HOW_ARE_YOU_LOCALES, HOW_ARE_YOU_PATH, howAreYouTexts, type Texts } from '../src/lib/how-are-you.ts';
import { href, LOCALES } from '../src/lib/i18n.ts';
import { scenePicture, storyPicture } from '../src/lib/story-pictures.ts';
import { themePicture } from '../src/lib/theme-pictures.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';
import { axeKilde, beskriv, fokusUsynlig, kjørAxe } from './tilgjengelighet-sjekk.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const ROOT = Bun.fileURLToPath(new URL('..', import.meta.url));
const asked: string[] = [];
let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  const serve = withRootSize(app.fetch);
  server = startServer({
    fetch: async (req) => {
      asked.push(`${req.method} ${new URL(req.url).pathname}${new URL(req.url).search} ${await req.clone().text()}`);
      return serve(req);
    },
  });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
  await page.emulateFocus();
}, 120_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

/** The weeks, as the page has them. */
const dataIn = (html: string): { weeks: Record<string, { ref: string; first: string; verses: unknown[] }[]> } => JSON.parse(/data-hy-data="[^"]*">(.*?)<\/script>|data-hy-data>(.*?)<\/script>/s.exec(html)!.slice(1).find(Boolean)!);

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const press = async (selector: string) => {
  await page.evaluate((s: string) => ([...document.querySelectorAll(s)].find((n) => n.getClientRects().length) as HTMLElement).click(), selector);
  await wait(900);
};
const shown = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-hy]')].filter((v) => !v.hidden).map((v) => v.dataset.hy));

for (const locale of HOW_ARE_YOU_LOCALES) {
  describe(`the content in ${locale}`, () => {
    let texts: Texts;
    beforeAll(async () => void (texts = (await howAreYouTexts(locale))!));
    test('every verse is in the Bible, and no psalm begins with its heading', async () => {
      const html = await (await app.request(href(locale, HOW_ARE_YOU_PATH))).text();
      expect(html.match(/<blockquote class="hy-verse"/g)?.length).toBe(Object.keys(texts.answers).length);
      expect(html.match(/<blockquote class="hy-verse"[^>]*><p>(En salme|En sang|Til korlederen|Av )/)).toBeNull();
      for (const [, verse] of html.matchAll(/<blockquote class="hy-verse"[^>]*><p>(.*?)<\/p>/g)) expect({ verse, open: verse!.split('«').length, single: verse!.split('&#39;').length % 2 }).toEqual({ verse, open: verse!.split('»').length, single: 1 });
      const { weeks } = dataIn(html);
      expect(Object.keys(weeks)).toEqual(Object.keys(texts.skies));
      for (const [sky, days] of Object.entries(weeks)) {
        expect({ sky, days: days.length, empty: days.filter((d) => d.verses.length === 0).map((d) => d.ref) }).toEqual({ sky, days: 7, empty: [] });
        expect(days.map((d) => d.first).filter((v) => !v || /^(Til korlederen|En salme|En sang|Av )/.test(v))).toEqual([]);
      }
    });

    test('everything to go on to, and every picture, is there', async () => {
      const missing: string[] = [];
      for (const [id, a] of Object.entries(texts.answers)) {
        expect(Object.keys(texts.skies)).toContain(a.sky);
        const [kind, name] = a.picture.split(':') as [string, string];
        const pictures: Record<string, () => unknown> = { story: () => storyPicture(name), moment: () => scenePicture('moments', name), theme: () => themePicture(name), answer: () => symbolsIn('answers').get(`answer-${name}`) && a.drawnFrom, weather: () => readFileSync(`${ROOT}/public/img/weather.svg`, 'utf8').includes(`id="weather-${name}"`) };
        const drawn = pictures[kind]?.();
        if (!drawn) missing.push(`${id}: ${a.picture}`);
        for (const more of a.more) {
          if ('theme' in more && !(await getThemeByName(more.theme, locale))) missing.push(`${id}: theme ${more.theme}`);
          if ('story' in more && !(await getStoryBySlug(more.story, locale))) missing.push(`${id}: story ${more.story}`);
        }
      }
      expect(missing).toEqual([]);
    });

    test('somebody to call is on every part of the page', async () => {
      const html = await (await app.request(href(locale, HOW_ARE_YOU_PATH))).text();
      const parts = html.split('<section class="hy-view"').slice(1);
      expect(parts.length).toBeGreaterThan(Object.keys(texts.answers).length);
      for (const part of parts) for (const line of texts.talk.lines) expect(part).toContain(`href="tel:${line.tel}"`);
    });
  });
}

describe('the languages', () => {
  test('the page and the row on the front page are in the languages it is written in', async () => {
    for (const locale of LOCALES) {
      const has = HOW_ARE_YOU_LOCALES.includes(locale);
      const res = await app.request(href(locale, HOW_ARE_YOU_PATH));
      expect({ locale, status: res.status }).toEqual({ locale, status: has ? 200 : 302 });
      expect((await (await app.request(href(locale, '/'))).text()).includes('id="hy-ask"')).toBe(has);
    }
  });

  test('a reader who has chosen another language gets the page, and is not sent in a ring', async () => {
    const res = await app.request(href(HOW_ARE_YOU_LOCALES[0]!, HOW_ARE_YOU_PATH), { headers: { accept: 'text/html', cookie: `fv-prefs=${encodeURIComponent('{"lang":"de"}')}` } });
    expect(res.status).toBe(200);
  });
});

describe('in a browser', () => {
  test('what is pressed is not sent, and is not in the address or the title', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate(`${server.url.origin}/nb`);
    asked.length = 0;
    await press('#hy-ask a[href$="#heavy"]');
    await wait(900);
    expect(await shown()).toEqual(['heavy']);
    const title = await page.evaluate(() => document.title);
    await press('a[href="#lonely"]');
    expect(await shown()).toEqual(['lonely']);
    expect(await page.evaluate(() => [location.href, document.title])).toEqual([`${server.url.origin}/nb${HOW_ARE_YOU_PATH}`, title]);
    await press('[data-hy="lonely"] [data-hy-stay] button');
    expect(asked.filter((line) => /heavy|lonely|tungt|ensom/i.test(line))).toEqual([]);
    // Nothing is fetched because of what is pressed: the picture of the light, and no more.
    await page.evaluate(() => history.back());
    await wait(900);
    expect(await shown()).toEqual(['heavy']);
  });

  test('the light is on for seven days the reader comes, and then it asks', async () => {
    const card = () => page.evaluate(() => [document.querySelector('.hy-light b')?.textContent ?? null, document.querySelector('#hy-ask h2')!.textContent]);
    /** The next time the reader comes, on another day. */
    const come = async () => {
      await page.evaluate(() => {
        const light = JSON.parse(localStorage.getItem('bible-light')!);
        localStorage.setItem('bible-light', JSON.stringify({ ...light, seen: '2000-01-01' }));
      });
      await page.navigate(`${server.url.origin}/nb`);
      await wait(300);
    };
    await page.navigate(`${server.url.origin}/nb`);
    await wait(300);
    const days = [(await card())[0]];
    // The same day is the same words.
    await page.navigate(`${server.url.origin}/nb`);
    await wait(300);
    expect((await card())[0]).toBe(days[0]!);
    for (let day = 2; day <= 7; day++) {
      await come();
      days.push((await card())[0]);
    }
    expect(days).toEqual(dataIn(await (await app.request(`/nb${HOW_ARE_YOU_PATH}`)).text()).weeks.heavy!.map((d) => d.ref));
    await press('.hy-light');
    await wait(900);
    expect(await shown()).toEqual(['today']);
    expect(await page.evaluate(() => [document.querySelectorAll('[data-hy-today] .hy-psalm p').length > 0, document.querySelectorAll('[data-hy-today] .hy-prayer').length])).toEqual([true, 1]);
    await come();
    expect(await card()).toEqual([null, (await howAreYouTexts('nb'))!.words.weekOver]);
    expect(await page.evaluate(() => localStorage.getItem('bible-light'))).toBeNull();
  });

  test('the light can be turned off, and is not among what is synced or saved to a file', async () => {
    await page.navigate(`${server.url.origin}/nb${HOW_ARE_YOU_PATH}#calm`);
    await wait(300);
    await press('[data-hy="calm"] [data-hy-stay] button');
    await page.navigate(`${server.url.origin}/nb${HOW_ARE_YOU_PATH}#today`);
    await wait(300);
    await press('[data-hy-off]');
    await wait(900);
    expect(await page.evaluate(() => [localStorage.getItem('bible-light'), location.pathname])).toEqual([null, '/nb']);
    for (const file of ['sync.js', 'settings.js', 'plus.js']) expect(readFileSync(`${ROOT}/public/js/${file}`, 'utf8')).not.toContain('bible-light');
  });

  for (const theme of ['light', 'dark']) {
    test(`every part fits 320 and 390 px at 100 and 150 % text, and passes axe (${theme})`, async () => {
      const kilde = axeKilde(ROOT);
      const problems: string[] = [];
      await page.evaluate((t: string) => void (document.cookie = `fv-prefs=${encodeURIComponent(JSON.stringify({ theme: t }))}; path=/`), theme);
      for (const width of [320, 390]) {
        for (const root of ['16px', '24px']) {
          await page.setViewport({ width, height: 800 });
          await page.navigate(`${server.url.origin}/nb${HOW_ARE_YOU_PATH}?root=${root}`);
          const wide = await page.evaluate(async () => {
            document.documentElement.dataset.motion = 'off';
            const out: string[] = [];
            const go = (id: string) => (document.querySelector(`#hy a[href="#${id}"]`) as HTMLElement | null)?.click();
            for (const view of document.querySelectorAll<HTMLElement>('#hy [data-hy]')) {
              const id = view.dataset.hy!;
              go(id);
              if (id !== 'today' && view.hidden) out.push(`${id}: no way to it`);
              for (const d of view.querySelectorAll('details')) d.open = true;
              for (const b of view.querySelectorAll<HTMLElement>('.hy-breathe button')) b.click();
              await new Promise((r) => requestAnimationFrame(r));
              const { scrollWidth, clientWidth } = document.documentElement;
              if (scrollWidth > clientWidth) out.push(`${id}: ${scrollWidth} px wide`);
              for (const n of view.querySelectorAll<HTMLElement>('h1, h2, p, a, b, small, button')) {
                if (n.scrollWidth > n.clientWidth + 1 && n.clientWidth && getComputedStyle(n).display !== 'inline') out.push(`${id}: «${n.textContent!.trim().slice(0, 30)}» is cut`);
              }
            }
            return out;
          });
          problems.push(...wide.map((p) => `${width} px, ${root}: ${p}`));
          if (width !== 390 || root !== '16px') continue;
          for (const id of ['start', 'heavy', 'dark', 'afraid', 'sleepless', 'in-love', 'wonder']) {
            await page.evaluate((to: string) => (document.querySelector(`#hy a[href="#${to}"]`) as HTMLElement).click(), id);
            // The links go over to their new colour in 0.15 s, and axe reads them.
            await wait(350);
            const found = await kjørAxe(page, kilde);
            if (found.length) problems.push(beskriv(id, found));
            const unseen = await fokusUsynlig(page);
            if (unseen.length) problems.push(`${id}: focus not visible on ${unseen.join(', ')}`);
          }
        }
      }
      expect(problems).toEqual([]);
    }, 180_000);
  }

  test('the row on the front page fits too, with the light on', async () => {
    const problems: string[] = [];
    for (const on of [false, true]) {
      if (on) {
        await page.navigate(`${server.url.origin}/nb${HOW_ARE_YOU_PATH}#lost`);
        await wait(300);
        await press('[data-hy="lost"] [data-hy-stay] button');
      }
      for (const width of [320, 390, 1280]) {
        for (const root of ['16px', '24px']) {
          await page.setViewport({ width, height: 800, mobile: width < 800 });
          await page.navigate(`${server.url.origin}/nb?root=${root}`);
          await wait(200);
          const seen = await page.evaluate(() => {
            const row = document.getElementById('hy-ask')!;
            return { wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, on: !!row.querySelector('.hy-light'), cut: [...row.querySelectorAll<HTMLElement>('a > span:last-child, b, small, h2:not(.sr-only)')].filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent) };
          });
          if (seen.wide > 0 || seen.on !== on || seen.cut.length) problems.push(`${width} px, ${root}, light ${on}: ${JSON.stringify(seen)}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
