// The walk through time (docs/claude/vandring.md). The stops are chosen by hand in
// src/lib/walk-stops.ts, and everything they name is somewhere else: the events on
// the timeline, the verses in the editions, the drawings in things.svg, the skies
// and the lands in walk-world.js.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getTimelinePeriods, initBooks } from '../src/lib/bible.ts';
import { ROAD_STOPS } from '../src/lib/book-road.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { standsAlone, stopPicture, STOPS, WEEK_STOPS } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';
import { gateSvg } from '../src/views/walk-gates.ts';
// @ts-expect-error — shared client module without types
import { LANDS, lightOn, SKIES, standing, underWords } from '../public/js/walk-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const PATH = '/tidslinje/vandring';
/** The walk through Holy Week and the road the book came are the same one with other stops: see holy-week.test.ts and book-road.test.ts. */
const PATHS = [PATH, '/paaskeuka', '/boka-til-deg'];
/** Where the road ends depends on the language: `home` is the land of the reader (book-road.test.ts). */
const EVERY = [...STOPS, ...WEEK_STOPS, ...ROAD_STOPS.filter(({ land }) => land !== 'home')];
const pages = new Map<string, Promise<string>>();
const pageIn = (locale: string) => {
  if (!pages.has(locale)) pages.set(locale, (async () => (await app.request(`/${locale}${PATH}`)).text())());
  return pages.get(locale)!;
};
const text = (html: string | undefined) => (html ?? '').replace(/<[^>]+>/g, '').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&').trim();
/** The stops as they stand on the page. */
const shown = (html: string) =>
  [...html.matchAll(/<li id="([^"]+)" class="walk-stop[^"]*"([^>]*)>([\s\S]*?)<\/li>/g)].map(([, id, attributes, inside]) => ({
    id: id!,
    year: /data-year="(-?\d+)"/.exec(attributes!)?.[1],
    title: text(/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(inside!)?.[1]),
    verse: text(/class="walk-verse[^>]*>([\s\S]*?)<\/p>/.exec(inside!)?.[1]),
    link: /class="walk-ref" href="([^"]+)"/.exec(inside!)?.[1],
    elsewhere: text(/class="walk-elsewhere">([\s\S]*?)<\/p>/.exec(inside!)?.[1]),
  }));

beforeAll(initBooks);

describe('what the stops name', () => {
  test('the drawings, the skies and the lands are there', () => {
    for (const stop of EVERY) {
      // It throws where a drawing is not in things.svg. Most of the road the book came has scenes of its own.
      if (!ROAD_STOPS.includes(stop)) expect(stopPicture(stop) || stop.gate, stop.id).toBeTruthy();
      if (stop.gate) expect(gateSvg(stop.id, null), stop.id).toBeTruthy();
    }
    expect(EVERY.filter((s) => !SKIES[s.sky] || !LANDS[s.land]).map((s) => s.id)).toEqual([]);
  });

  test('walk.js knows the weather, and walk-scenery.js what stands far off', async () => {
    // The shapes are paths of the browser's. Here only their names matter.
    (globalThis as Record<string, unknown>).Path2D ??= class {
      moveTo() {}
      arc() {}
      rect() {}
    };
    const { FAR_OFF, GROWS } = await import('../public/js/walk-scenery.js' as string);
    const engine = await Bun.file(new URL('../public/js/walk.js', import.meta.url)).text();
    const known = (name: string) => FAR_OFF[name.replace(/[<>]$/, '')] || engine.includes(`'${name}'`);
    expect([...new Set(EVERY.flatMap((s) => s.also))].filter((name) => !known(name))).toEqual([]);
    expect(Object.values(LANDS as Record<string, { grows?: string[] }>).flatMap((l) => l.grows ?? []).filter((name) => !GROWS[name])).toEqual([]);
  });

  test('every period of the timeline has a gate, and they stand in its order', async () => {
    const gates = STOPS.filter((s) => s.id === s.period).map((s) => s.id);
    expect(gates).toEqual((await getTimelinePeriods('nb')).map((p) => p.id));
  });
});

describe('what the stops say', () => {
  test('all of them are on the page in every language, with a title and words', async () => {
    for (const locale of LOCALES) {
      const stops = shown(await pageIn(locale));
      expect(stops.map((s) => s.id), locale).toEqual(STOPS.map((s) => s.id));
      expect(stops.filter((s) => !s.title || s.title === s.id || s.title.includes('walk.') || !s.verse).map((s) => s.id), locale).toEqual([]);
      expect(stops.filter((s) => s.elsewhere).length, locale).toBe(STOPS.filter((s) => s.world).length);
    }
  });

  test('a verse leads to its place in the chapter, and a stop without one says what the timeline does', async () => {
    const stops = shown(await pageIn('nb'));
    expect(stops.filter((s, i) => Boolean(s.link) !== Boolean(STOPS[i]!.verse)).map((s) => s.id)).toEqual([]);
    expect(stops.find((s) => s.id === 'david-goliath')?.link).toBe('/nb/1sam/17#v45');
  });

  test('the years never go back', async () => {
    // A period may begin before the one before it is over; at a gate the year is not shown.
    const years = shown(await pageIn('nb')).filter((s) => s.year && !STOPS.find((x) => x.id === s.id)!.gate).map((s) => ({ id: s.id, year: Number(s.year) }));
    expect(years.length).toBeGreaterThan(100);
    expect(years.filter((s, i) => i && s.year < years[i - 1]!.year)).toEqual([]);
  });

  test('the words are few enough to be read standing up', async () => {
    for (const locale of ['nb', 'nn', 'en']) {
      expect(shown(await pageIn(locale)).filter((s) => s.verse.length > 230).map((s) => `${s.id}: ${s.verse.length}`), locale).toEqual([]);
    }
  });

  test('a verse that is part of a longer sentence or speech says so', () => {
    expect(standsAlone('Og han sa: «Kom,')).toBe('Og han sa: «Kom …»');
    expect(standsAlone('men gå hjem.»')).toBe('«… men gå hjem.»');
    expect(standsAlone('I begynnelsen skapte Gud himmelen og jorden.')).toBe('I begynnelsen skapte Gud himmelen og jorden.');
    expect(standsAlone('Er sagte: „Kommt,', 'de')).toBe('Er sagte: „Kommt …“');
    expect(standsAlone('Geht heim.“', 'de')).toBe('„Geht heim.“');
    expect(standsAlone('Han sade: ”Kom,', 'sv')).toBe('Han sade: ”Kom …”');
    expect(standsAlone('Menkää kotiin.”', 'fi')).toBe('”Menkää kotiin.”');
    expect(standsAlone('»Jerusalén, Jerusalén.', 'es')).toBe('«Jerusalén, Jerusalén.»');
    for (const [text, lang] of [['„Kommt!“, sagte er.', 'de'], ['”Kom!” sade han.', 'sv'], ['“Come!” he said.', 'en']] as const) expect(standsAlone(text, lang)).toBe(text);
  });

  test('speech is opened and closed once in the marks of each language, on every road', async () => {
    for (const path of PATHS) for (const locale of LOCALES) {
      const page = await (await app.request(`/${locale}${path}`)).text();
      expect([...page.matchAll(/.{0,30}(?:““|””|“”|„„|«»)/g)].map(([loose]) => loose), `${locale}${path}`).toEqual([]);
    }
  });

  test('light letters are read on the ground, whatever land it is and whatever light', () => {
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const luminance = (c: number[]) => {
      const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: number[], b: number[]) => {
      const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
      return (light + 0.05) / (dark + 0.05);
    };
    const letters = rgb('#fffaf0');
    for (const { id, sky, land } of EVERY) {
      const lit = lightOn(rgb(LANDS[land].near), SKIES[sky].light, rgb(SKIES[sky].sky[1]));
      expect(contrast(letters, underWords(lit)), id).toBeGreaterThan(7);
    }
  });
});

describe('the road', () => {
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
  /** Whose words are seen. */
  const seen = () =>
    page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.walk-stop')].filter((s) => getComputedStyle(s.querySelector('.walk-words')!).visibility === 'visible').map((s) => s.id));

  /** Waits until only the words of `stop` are seen. A story that starts by itself hides them, and Escape ends it (#600). */
  const restsAt = async (stop: string) => {
    let at: string[] = [];
    for (const end = Date.now() + 20_000; Date.now() < end; await Bun.sleep(50)) {
      at = await seen();
      if (at.join() === stop) return;
      await page.evaluate(() => { if (document.querySelector('.walk.is-telling')) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    }
    expect(at).toEqual([stop]);
  };

  test('the reader rests at each stop, and is at the next one when the page is scrolled to it', () => {
    expect([0, 0.1, 1, 1.15, 2].map(standing)).toEqual([0, 0, 1, 1, 2]);
    expect(standing(0.5)).toBeCloseTo(0.5);
  });

  test('an address leads to its stop, and the words of the other stops are not in the way', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go(`/nb${PATH}#david-goliath`);
    await restsAt('david-goliath');
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-walk-by="1"]')!.click());
    await restsAt(STOPS[STOPS.findIndex((s) => s.id === 'david-goliath') + 1]!.id);
  });

  test('the stage never scrolls inside itself: what is behind the reader is larger than it', async () => {
    await page.setViewport({ width: 1200, height: 609 });
    await go(`/nb${PATH}#david-anointed`);
    await restsAt('david-anointed');
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-walk-by="1"]')!.click());
    for (let i = 0; i < 6; i++) {
      await Bun.sleep(120);
      // As a tool that shows a reader the title does. The page may move, the picture may not.
      expect(await page.evaluate(() => (document.querySelector('.is-here .walk-title')!.scrollIntoView({ block: 'start' }), document.querySelector('.walk-stage')!.scrollTop))).toBe(0);
    }
  });

  test('the words of every stop stand clear of the buttons, on a small phone and with large text', async () => {
    for (const path of PATHS) for (const [width, height, root] of [[320, 568, ''], [390, 664, ''], [390, 844, '?root=24px'], [844, 390, ''], [1280, 720, '']] as const) {
      await page.setViewport({ width, height });
      await go(`/nb${path}${root}`);
      const under = await page.evaluate(() => {
        const buttons = document.querySelector('.walk-ways')!.getBoundingClientRect();
        return [...document.querySelectorAll('.walk-stop')].flatMap((stop) => {
          const words = stop.querySelector('.walk-words')!;
          const box = words.getBoundingClientRect();
          const covered = [...words.children].some((el) => {
            const r = el.getBoundingClientRect();
            const bottom = Math.min(r.bottom, words.classList.contains('is-long') ? box.bottom : Infinity);
            return bottom > buttons.top + 1 && r.right > buttons.left && r.left < buttons.right && r.top < buttons.bottom && r.top < bottom && !el.matches('.walk-ref');
          });
          return covered ? [stop.id] : [];
        });
      });
      expect(under, `${path} ${width}×${height} ${root}`).toEqual([]);
    }
  });

  test('with large text on a small phone nothing stands on anything else', async () => {
    for (const path of PATHS) for (const [width, height, root] of [[320, 568, '24px'], [390, 664, '24px'], [390, 664, '21px']] as const) {
      await page.setViewport({ width, height });
      for (const lang of ['nb', 'de']) {
        await go(`/${lang}${path}?root=${root}`);
        const wrong = await page.evaluate(() => {
          const now = document.querySelector('[data-walk-now]')!;
          const names = [...document.querySelectorAll('.walk-periods [data-name]')].map((n) => n.textContent!);
          // The name of the time is one line, and what happened elsewhere is between it and the words.
          const tall = names.filter((name) => ((now.textContent = name), now.closest('summary')!.getBoundingClientRect().height > 44));
          const chooser = now.closest('summary')!.getBoundingClientRect().bottom;
          const over = [...document.querySelectorAll('.walk-elsewhere')].filter((e) => {
            const [note, words] = [e.getBoundingClientRect(), e.parentElement!.querySelector('.walk-words')!.getBoundingClientRect()];
            return note.top < chooser || note.bottom > words.top + 10;
          });
          return [...tall, ...over.map((e) => e.textContent)];
        });
        expect(wrong, `${lang}${path} ${width}×${height} ${root}`).toEqual([]);
      }
    }
  });

  test('it comes to rest: nothing moves five seconds after the reader has stopped (WCAG 2.2.2)', async () => {
    await page.setViewport({ width: 390, height: 844 });
    // Where a story is told it moves until it has been told or put away. The others rest by themselves.
    const [plain, told] = [STOPS.find((stop) => !TALES[stop.id]), STOPS.find((stop) => TALES[stop.id])!];
    for (const { id } of plain ? [plain, told] : [told]) {
      await go(`/nb${PATH}#${id}`);
      if (TALES[id]) {
        const from = Date.now();
        while (!(await page.evaluate(() => document.querySelector('.walk')!.classList.contains('is-telling'))) && Date.now() - from < 9000) await Bun.sleep(100);
        await page.evaluate(() => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      }
      await Bun.sleep(5600);
      const first = Buffer.from(await page.screenshot());
      await Bun.sleep(600);
      expect(Buffer.from(await page.screenshot()).equals(first), id).toBe(true);
    }
  });

  // The page is a road from the first paint, and stayed one without being measured: the pictures filled the screen.
  test('where there is no room for a road it is the list', async () => {
    await page.setViewport({ width: 568, height: 320 });
    await go(`/nb${PATH}`);
    expect(await page.evaluate(() => document.querySelector('.walk')!.classList.contains('is-walking'))).toBe(false);
    await page.setViewport({ width: 320, height: 568 });
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(0)))));
    expect(await page.evaluate(() => document.querySelector('.walk')!.classList.contains('is-walking'))).toBe(true);
  });

  test('a reader who wants no movement has the same stops as a list', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go(`/nb${PATH}`);
    await page.evaluate(() => localStorage.setItem('bible-settings', JSON.stringify({ liveDrawings: false })));
    await go(`/nb${PATH}`);
    const list = await page.evaluate(() => ({
      walking: document.querySelector('.walk')!.classList.contains('is-walking'),
      canvases: [...document.querySelectorAll('.walk canvas')].filter((c) => c.checkVisibility()).length,
      buttons: [...document.querySelectorAll('.walk button')].filter((b) => b.checkVisibility()).length,
    }));
    expect(list).toEqual({ walking: false, canvases: 0, buttons: 0 });
    expect(await seen()).toEqual(STOPS.map((s) => s.id));
    await page.evaluate(() => localStorage.clear());
  });
});
