// The road the book came (#623, docs/claude/book-road.md). The road, its stories and its pictures are measured with the
// others (walk.test.ts, walk-tales.test.ts). Here it is what this one has alone: a year and a source for everything that
// is said, the verse that comes along in the letters of each time, and the ways in from what is read.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getBibleEditions, getVerses, initBooks } from '../src/lib/bible.ts';
import { OWN_STOPS } from '../src/lib/book-road-own.ts';
import { ROAD_SOURCES, ROAD_STOPS, roadIn, roadStopFrom } from '../src/lib/book-road.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { scenePicture } from '../src/lib/story-pictures.ts';
import { stopPicture } from '../src/lib/walk.ts';
// @ts-expect-error — shared client module without types
import { LANDS, SKIES } from '../public/js/walk-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const PATH = '/boka-til-deg';
/** The first and the last are the Bible's own words, as a gate is. */
const QUOTED = ['word', 'told-again'];
const app = createApp();
const pages = new Map<string, Promise<string>>();
const pageIn = (locale: string) => {
  if (!pages.has(locale)) pages.set(locale, (async () => (await app.request(`/${locale}${PATH}`)).text())());
  return pages.get(locale)!;
};
const plain = (html: string | undefined) => (html ?? '').replace(/<[^>]+>/g, '').replaceAll('&#39;', "'").replaceAll('&amp;', '&').replaceAll('&quot;', '"').trim();
/** The stops as they stand on the page. */
const shown = (html: string) =>
  [...html.matchAll(/<li id="([^"]+)" class="walk-stop[^"]*"([^>]*)>([^]*?)<\/li>/g)].map(([, id, attributes, inside]) => ({
    id: id!,
    year: /data-year="(-?\d+)"/.exec(attributes!)?.[1],
    when: plain(/class="walk-when">([^]*?)<\/p>/.exec(inside!)?.[1]),
    title: plain(/<h2[^>]*>([^]*?)<\/h2>/.exec(inside!)?.[1]),
    words: plain(/class="walk-verse[^>]*>([^]*?)<\/p>/.exec(inside!)?.[1]),
    link: /class="walk-ref"[^>]* href="([^"]+)"|href="([^"]+)"[^>]* class="walk-ref"/.exec(inside!)?.slice(1).find(Boolean),
    thread: [...(/<div class="walk-thread[^>]*>([^]*?)<\/div>/.exec(inside!)?.[1] ?? '').matchAll(/<p(?: lang="([^"]+)")?[^>]*>([^]*?)<\/p>/g)].map(([, lang, line]) => ({ lang, text: line! })),
  }));

beforeAll(initBooks);

describe('what the stops say', () => {
  test('every stop of a language is there with its title, its time and its words, and none of another language', async () => {
    for (const locale of LOCALES) {
      const stops = shown(await pageIn(locale));
      expect(stops.map(({ id }) => id), locale).toEqual(roadIn(locale).map(({ id }) => id));
      expect(stops.filter((s) => !s.title || !s.when || s.words.length < 20 || /road\./.test(s.title + s.when + s.words)).map(({ id }) => id), locale).toEqual([]);
      // What only some of the languages have is written in those.
      const own = ROAD_STOPS.filter(({ only }) => only?.includes(locale)).map(({ id }) => id);
      expect(own.length, locale).toBeGreaterThan(0);
      expect(Object.keys(OWN_STOPS[locale]).sort(), locale).toEqual(own.sort());
    }
  });

  test('the words are few enough to be read standing up, and the years never go back', async () => {
    for (const locale of LOCALES) {
      const stops = shown(await pageIn(locale));
      expect(stops.filter(({ words }) => words.length > 230).map(({ id, words }) => `${id}: ${words.length}`), locale).toEqual([]);
      const years = stops.flatMap(({ id, year }) => (year ? [{ id, year: Number(year) }] : []));
      expect(years.length, locale).toBeGreaterThan(15);
      expect(years.filter((s, i) => i && s.year < years[i - 1]!.year).map(({ id }) => id), locale).toEqual([]);
    }
  });

  test('everything that is said can be looked up, from the stop and at the end', async () => {
    for (const locale of LOCALES) {
      const html = await pageIn(locale);
      const words = DICTIONARIES[locale] as Record<string, string>;
      const said = shown(html).filter(({ id }) => !roadIn(locale).find((stop) => stop.id === id)!.gate);
      expect(said.filter(({ link }) => !link).map(({ id }) => id), locale).toEqual([]);
      const list = html.slice(html.indexOf('class="walk-sources"')).split('</ul>')[0]!;
      const sources = [...list.matchAll(/<li><b>([^<]+)<\/b> · ([^<]+)<span>([^]*?)<\/span><\/li>/g)].map(([, title, when, links]) => ({ title: plain(title), when: plain(when), links: [...links!.matchAll(/href="([^"]+)"/g)].map(([, href]) => href!) }));
      expect(sources.map(({ title }) => title), locale).toEqual(said.map(({ title }) => title));
      expect(sources.filter(({ links, when }, i) => !links.includes(said[i]!.link!) || !said[i]!.when.startsWith(when)).map(({ title }) => title), locale).toEqual([]);
      // That the verse is not a copy of one manuscript, and that nobody knows what they looked like.
      expect(plain(html)).toContain(plain(words['road.note.verse']));
      expect(plain(html)).toContain(plain(words['road.note.drawn']));
    }
  });

  test('a source is an address of its own, and one that few can read is for those who can', () => {
    for (const [id, sources] of Object.entries(ROAD_SOURCES)) {
      expect(ROAD_STOPS.some((stop) => stop.id === id), id).toBe(true);
      for (const { who, what, url } of sources) {
        expect(url, id).toMatch(/^https:\/\/[^\s]+$/);
        expect([who, what].every(Boolean), id).toBe(true);
      }
      // A stop that all have is not left without one where the source is in another language.
      for (const locale of LOCALES) if (roadIn(locale).some((stop) => stop.id === id)) expect(sources.some((source) => !source.in || source.in.includes(locale)), `${id} ${locale}`).toBe(true);
    }
  });

  test('each has a picture, and the road ends in a land the reader knows', () => {
    for (const stop of ROAD_STOPS) if (!stop.gate) expect(scenePicture('road', stop.id) ?? stopPicture(stop), stop.id).toBeTruthy();
    for (const locale of LOCALES) expect(roadIn(locale).filter(({ sky, land }) => !SKIES[sky] || !LANDS[land]).map(({ id }) => id), locale).toEqual([]);
  });
});

describe('the verse that comes along', () => {
  /** Only the letters: what is on the strip has the marks its time had. */
  const letters = (text: string) => text.normalize('NFD').replace(/[\u0591-\u05c7\u0300-\u036f]/g, '').replace(/[^\p{L}]/gu, '').toLowerCase().replaceAll('ϲ', 'σ').replaceAll('ς', 'σ');

  test('what is written is what the editions here say', async () => {
    const stops = new Map((await Promise.all(LOCALES.map(async (locale) => shown(await pageIn(locale))))).flat().map((stop) => [stop.id, stop.thread]));
    const have = new Set((await getBibleEditions()).map(({ id }) => id));
    const isaiah = { book: 23, chapter: 40, verse: 8 }, peter = { book: 60, chapter: 1, verse: 25 };
    let compared = 0;
    for (const [stop, edition, at] of [
      ['law-read', 'tanach', isaiah], ['one-line-missing', 'tanach', isaiah], ['counted', 'tanach', isaiah], ['stone-in-the-cave', 'tanach', isaiah],
      ['romans-written', 'sblgnt', peter], ['sheets-bound', 'sblgnt', peter],
      ['king-james', 'kjv', isaiah], ['finnish-1642', 'finn', isaiah], ['segond', 'segond_1910', isaiah], ['norwegian-1904', 'dnb30', isaiah], ['many', 'chinese_union_trad', isaiah],
    ] as const) {
      const line = stops.get(stop)![0]!;
      const verse = have.has(edition) && (await getVerses(at.book, at.chapter, edition)).find((v) => v.verse === at.verse);
      if (!verse) continue;
      compared++;
      expect(letters(verse.text), stop).toStartWith(letters(line.text));
    }
    // The source texts and the King James are in every copy.
    expect(compared).toBeGreaterThan(5);
  });

  test('the old letters are drawn, and a reader who cannot see them has the words', async () => {
    const [old] = shown(await pageIn('nb')).find(({ id }) => id === 'scroll-burned')!.thread;
    const words = 'יבש חציר נבל ציץ ודבר אלהינו יקום לעולם'.split(' ');
    expect(old!.lang).toBe('he');
    expect(old!.text.split('<svg').length - 1).toBe(words.length);
    expect(plain(old!.text)).toContain(words.join(' '));
  });

  test('the line that was left out and the verse that quotes it lead here, and a word at the beginning does not', async () => {
    const from = (book: number, chapter: number) => roadStopFrom([{ bookId: book, startChapter: chapter }])?.id ?? null;
    expect([from(23, 40), from(60, 1), from(24, 36), from(16, 8), from(5, 6), from(19, 78), from(45, 16)]).toEqual(['one-line-missing', 'sheets-bound', 'scroll-burned', 'law-read', 'told-by-fire', 'told-again', 'romans-written']);
    expect([from(43, 1), from(1, 1), from(5, 30)]).toEqual([null, null, null]);
    for (const [path, stop] of [['/nb/jes/40', '#one-line-missing'], ['/nb/historier/kong-jojakim-brenner-rullen', '#scroll-burned'], ['/nb/tidslinje', ''], ['/nb/oversettelser', '']] as const) {
      expect(await (await app.request(path)).text(), path).toContain(`href="/nb${PATH}${stop}"`);
    }
  });
});

describe('on the road', () => {
  let server: ReturnType<typeof startServer>;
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
  const go = async (path: string) => {
    await page.navigate('about:blank');
    await page.navigate(`${server.url.origin}${path}`);
  };

  test('the verse stays as it was last written until there is a new one, and is away at a gate', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go(`/nb${PATH}`);
    const seenAt = (id: string) => page.evaluate(async (stop) => {
      const stops = [...document.querySelectorAll<HTMLElement>('.walk-stop')];
      (document.querySelector('.walk') as HTMLElement & { walkTo(i: number): void }).walkTo(stops.findIndex((s) => s.id === stop));
      await new Promise((done) => setTimeout(done, 300));
      return [...document.querySelectorAll('.walk-thread.is-now')].map((thread) => thread.parentElement!.id);
    }, id);
    expect(await seenAt('told-by-fire')).toEqual(['told-by-fire']);
    expect(await seenAt('first-written')).toEqual(['told-by-fire']);
    expect(await seenAt('scrolls')).toEqual([]);
    expect(await seenAt('stjorn')).toEqual(['counted']);
    expect(await seenAt('many')).toEqual(['many']);
  });

  test('it keeps to the sky: nothing stands on it or under it, however small the screen and large the text', async () => {
    for (const [width, height, root] of [[320, 568, ''], [320, 568, '24px'], [390, 664, '24px'], [844, 390, ''], [844, 390, '24px'], [1280, 720, '']] as const) {
      await page.setViewport({ width, height });
      for (const lang of ['nb', 'de']) {
        await go(`/${lang}${PATH}${root && `?root=${root}`}`);
        const wrong = await page.evaluate(() => {
          const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
          const meets = (a: DOMRect, b: DOMRect) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
          const [header, chooser, stage] = [box('.site-header'), box('.walk-periods summary'), box('.walk-stage')];
          return [...document.querySelectorAll('.walk-thread')].flatMap((thread) => {
            const its = thread.getBoundingClientRect();
            const words = [...document.querySelectorAll(`#${thread.parentElement!.id} .walk-words > *`)].map((el) => el.getBoundingClientRect());
            const faults = [
              its.top < header.bottom && 'under the header', meets(its, chooser) && 'on the name of the part', words.some((word) => meets(its, word)) && 'on the words',
              (its.left < 0 || its.right > innerWidth) && 'out of the screen', its.height > stage.height * 0.55 && 'more than half of the picture',
            ].filter(Boolean);
            return faults.map((fault) => `${thread.parentElement!.id}: ${fault}`);
          });
        });
        expect(wrong, `${lang} ${width}×${height} ${root}`).toEqual([]);
      }
    }
  });

  test('the way in from a story breaks its line on a small screen with large text', async () => {
    await page.setViewport({ width: 320, height: 568 });
    for (const lang of LOCALES) for (const root of ['16px', '24px']) {
      await go(`/${lang}/historier/kong-jojakim-brenner-rullen?root=${root}`);
      const [chip, wide] = await page.evaluate(() => [document.querySelectorAll('.dt-door a[href*="boka-til-deg"]').length, document.documentElement.scrollWidth]);
      expect([chip, wide], `${lang} ${root}`).toEqual([1, 320]);
    }
  });

  test('the name of a source is whole, and beside the buttons', async () => {
    for (const [width, height] of [[320, 568], [360, 640], [640, 360], [1280, 720]] as const) {
      await page.setViewport({ width, height });
      for (const lang of LOCALES) {
        await go(`/${lang}${PATH}`);
        const wrong = await page.evaluate(() => {
          const [stage, buttons] = ['.walk-stage', '.walk-ways'].map((selector) => document.querySelector(selector)!.getBoundingClientRect()) as [DOMRect, DOMRect];
          // Three lines beside the buttons, and two on a phone on its side, where it has the line to itself.
          const most = document.querySelector('.is-low') ? 44 : 62;
          return [...document.querySelectorAll('.walk-words > a.walk-ref')].filter((link) => {
            const its = link.getBoundingClientRect();
            if (its.height > most || link.scrollWidth > link.clientWidth + 1) return true;
            // Words that scroll have it after them.
            if (link.parentElement!.classList.contains('is-long')) return false;
            return its.bottom > stage.bottom + 10 || (its.right > buttons.left && its.left < buttons.right && its.bottom > buttons.top && its.top < buttons.bottom);
          }).map((link) => link.textContent);
        });
        expect(wrong, `${lang} ${width}×${height}`).toEqual([]);
      }
    }
  }, 60_000);
});
