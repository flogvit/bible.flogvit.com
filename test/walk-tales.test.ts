// The stories that stops on the walk unfold into (docs/claude/vandring.md). A story is a
// list of cues, public/js/tales/<stop>.js, and everything it names is somewhere else: the
// drawings and their limbs in img/tales/<stop>.svg, the skies in walk-world.js, the verses
// in the editions. public/js/walk-tale.js plays it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { assetUrl } from '../src/lib/static-cache.ts';
import { STOPS } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';
// @ts-expect-error — shared client module without types
import { lanesOf, valueAt } from '../public/js/walk-tale.js';
// @ts-expect-error — shared client module without types
import { PACE, SKIES } from '../public/js/walk-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

type Cue = [names: string, at: number, over: number, to: string | Record<string, unknown>, how?: string, apart?: number];
interface Tale {
  beats: { verse: string; lasts: number; cues: Cue[] }[];
  cast: Record<string, { like?: string; pose?: string; on?: string }>;
  poses: Record<string, Record<string, string>>;
  first: Record<string, Record<string, unknown>>;
}
interface Lane {
  name: string;
  key: string;
  cues: { at: number; over: number; to: unknown; ease: unknown }[];
}
const tales = Object.entries(TALES as unknown as Record<string, Tale>);
const PATH = '/tidslinje/vandring';
const app = createApp();

/** The flats of a story, each with its limbs. */
async function flatsOf(id: string, tale: Tale): Promise<Map<string, string[]>> {
  const file = await Bun.file(new URL(`../public/img/tales/${id}.svg`, import.meta.url)).text();
  const flats = new Map(
    file.split('<g id="').slice(1).map((flat) => [flat.slice(0, flat.indexOf('"')), [...flat.matchAll(/data-part="([^"]+)"/g)].map((m) => m[1]!)] as const),
  );
  for (const [name, { like }] of Object.entries(tale.cast)) if (like) flats.set(name, flats.has(like) ? ['all'] : []);
  return flats;
}

beforeAll(initBooks);

describe('what a story names', () => {
  test('there is a stop for it', () => {
    expect(tales.length).toBeGreaterThan(0);
    expect(tales.map(([id]) => id).filter((id) => !STOPS.some((stop) => stop.id === id))).toEqual([]);
  });

  test('its drawings, their limbs and its skies are there', async () => {
    for (const [id, tale] of tales) {
      const flats = await flatsOf(id, tale);
      const known = (name: string) => {
        const [flat, limb] = name.split('/') as [string, string?];
        return ['world', 'air', 'sky'].includes(flat) || (limb ? flats.get(flat)?.includes(limb) : flats.get(flat)?.length);
      };
      const named = [
        ...tale.beats.flatMap((beat) => beat.cues.flatMap(([names]) => names.split(' '))),
        ...Object.keys(tale.first),
        ...Object.values(tale.cast).flatMap(({ like, on }) => [like ?? [], on?.split(' ')[0] ?? []].flat()),
        ...Object.entries(tale.poses).flatMap(([who, poses]) => Object.values(poses).flatMap((limbs) => limbs.split(' ').map((limb) => `${who}/${limb}`))),
      ];
      expect([...new Set(named)].filter((name) => !known(name)), id).toEqual([]);
      const cues = tale.beats.flatMap((beat) => beat.cues);
      const skies = cues.flatMap(([name, , , to]) => (name === 'sky' ? [String(to)] : []));
      expect(skies.filter((sky) => !SKIES[sky]), id).toEqual([]);
      const poses = cues.flatMap(([who, , , to]) => (typeof to === 'object' && to.pose ? [`${who}.${String(to.pose)}`] : []));
      expect(poses.filter((pose) => !tale.poses[pose.split('.')[0]!]?.[pose.split('.')[1]!]), id).toEqual([]);
    }
  });

  test('every cue is in the beat it is written in, and ends as one of the ways the engine knows', () => {
    for (const [id, tale] of tales) {
      const late = tale.beats.flatMap(({ lasts, cues }, i) => cues.filter(([names, at, , , , apart = 0]) => at < 0 || at + apart * (names.split(' ').length - 1) >= lasts).map(([names, at]) => `${i}: ${names} ${at}`));
      expect(late, id).toEqual([]);
      expect((lanesOf(tale).lanes as Lane[]).filter((lane) => lane.cues.some((cue) => typeof cue.ease !== 'function')).map((lane) => `${lane.name}.${lane.key}`), id).toEqual([]);
    }
  });

  test('its verses are on the page in every language', async () => {
    for (const locale of LOCALES) {
      const html = await (await app.request(`/${locale}${PATH}`)).text();
      for (const [id, tale] of tales) {
        const stop = html.slice(html.indexOf(`<li id="${id}"`)).split('</li>')[0]!;
        const said = [...stop.matchAll(/data-beat[^>]*><p class="sr-only"[^>]*>([^<]+)<\/p><a class="walk-ref" href="([^"]+)"/g)];
        expect(said.length, `${locale} ${id}`).toBe(tale.beats.length);
      }
    }
  });

  test('the page names its files with their version: a new engine never plays an old story (#375)', async () => {
    const html = await (await app.request(`/nb${PATH}`)).text();
    for (const [id] of tales) {
      const files = [`data-tale="${assetUrl(`/js/tales/${id}.js`)}"`, `data-drawings="${assetUrl(`/img/tales/${id}.svg`)}"`];
      for (const file of files) {
        expect(file).toMatch(/\?v=[0-9a-f]{8}"$/);
        expect(html).toContain(file);
      }
    }
  });
});

describe('the clock', () => {
  const tale = {
    cast: {}, poses: {}, first: { a: { x: 10 } },
    beats: [
      { verse: '1.1.1', lasts: 4, cues: [['a b', 1, 2, { x: 30 }, 'even', 0.5]] },
      { verse: '1.1.2', lasts: 3, cues: [['a', -2, 1, { x: 0 }, 'even'], ['sky', 1, 0, 'night']] },
    ],
  };
  const { lanes, starts, end } = lanesOf(tale) as { lanes: Lane[]; starts: number[]; end: number };
  const at = (name: string, time: number) => valueAt(lanes.find((lane) => lane.name === name), time);

  test('the beats follow each other', () => {
    expect([starts, end]).toEqual([[0, 4], 7]);
  });
  test('a cue goes from what was to what it says, one after the other', () => {
    expect([0, 1, 1.5, 9].map((time) => at('a', time))).toEqual([10, 10, 15, 0]);
    expect([1.5, 2.5].map((time) => at('b', time))).toEqual([0, 15]);
  });
  test('one that comes in the middle of another goes on from there', () => {
    // At 2 seconds it is on its way from 10 to 30.
    expect(at('a', 2)).toBe(20);
    expect(at('a', 2.5)).toBe(10);
  });
  test('a name changes at once', () => {
    expect([4.9, 5].map((time) => at('sky', time))).toEqual([0, 'night']);
  });
});

describe('at the stop', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  const [[id]] = tales as [[string, Tale]];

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
  /** What the reader sees of a story, and of the words of the stop. */
  const now = () =>
    page.evaluate(() => {
      const here = document.querySelector('.walk-stop.is-here')!;
      const seen = (el: Element | null) => Boolean(el) && getComputedStyle(el!).visibility === 'visible' && el!.checkVisibility();
      return {
        here: here.id,
        told: document.querySelector('.walk')!.classList.contains('is-telling'),
        // One that is painted before it is seen has almost no opacity.
        flats: [...document.querySelectorAll('.tale-flat')].filter((flat) => flat.checkVisibility() && Number(getComputedStyle(flat).opacity) > 0.01).length,
        words: seen(here.querySelector('.walk-words')),
        beat: here.querySelector('.walk-story .is-said .walk-ref')?.getAttribute('href') ?? null,
      };
    });
  const until = async (what: (is: Awaited<ReturnType<typeof now>>) => boolean, most = 9000) => {
    const from = Date.now();
    let is = await now();
    while (!what(is) && Date.now() - from < most) {
      await Bun.sleep(100);
      is = await now();
    }
    return is;
  };
  const press = (selector: string) => page.evaluate((s) => document.querySelector<HTMLElement>(s)!.click(), selector);

  test('the button and its ring are clear of the words, on every screen', async () => {
    for (const [width, height, root] of [[320, 568, ''], [390, 844, ''], [390, 844, '?root=24px'], [844, 390, ''], [820, 1180, ''], [1280, 720, '']] as const) {
      await page.setViewport({ width, height });
      for (const lang of ['nb', 'de']) {
        await go(`/${lang}${PATH}${root}#${id}`);
        await Bun.sleep(300);
        const under = await page.evaluate(() => {
          const words = document.querySelector('.is-here .walk-words')!;
          const ring = words.querySelector('[data-walk-tell]')!.getBoundingClientRect();
          const text = document.createRange();
          return [...words.querySelectorAll('p, h2, a')].filter((el) => {
            text.selectNodeContents(el);
            return [...text.getClientRects()].some((r) => r.right > ring.left - 4 && r.left < ring.right + 4 && r.bottom > ring.top - 4 && r.top < ring.bottom + 4);
          }).map((el) => el.className);
        });
        expect(under, `${lang} ${width}×${height} ${root}`).toEqual([]);
      }
    }
  });

  test('it comes when the reader has stood still, and folds when the reader goes on', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go(`/nb${PATH}#${id}`);
    await Bun.sleep(500);
    expect(await now()).toMatchObject({ here: id, told: false, flats: 0, words: true });
    expect(await until((is) => is.told && is.flats > 4)).toMatchObject({ here: id, told: true, words: false });
    await page.evaluate(() => scrollBy(0, 40));
    expect(await until((is) => !is.told && is.flats === 0 && is.words)).toMatchObject({ here: id, told: false, flats: 0, words: true });
    // It has been put away, and does not come again by itself.
    await Bun.sleep(2600);
    expect(await now()).toMatchObject({ here: id, told: false });
  });

  test('it comes wherever the reader stops: few stop right at a stop', async () => {
    for (const part of [0.6, 1.35]) {
      await go(`/nb${PATH}#${STOPS[STOPS.findIndex((stop) => stop.id === id) - 1]!.id}`);
      await Bun.sleep(400);
      await page.evaluate((y) => scrollBy(0, y), PACE * part);
      expect(await until((is) => is.told), String(part)).toMatchObject({ here: id, told: true });
    }
  });

  test('the buttons turn its pages, and after the last one is the road', async () => {
    await go(`/nb${PATH}#${id}`);
    await Bun.sleep(400);
    await press(`#${id} [data-walk-tell]`);
    const first = await until((is) => is.told && is.beat !== null);
    await press('[data-walk-by="1"]');
    const second = await until((is) => is.beat !== first.beat);
    expect([first.beat, second.beat].map((link) => link?.split('#')[1])).toEqual((tales[0]![1].beats.slice(0, 2)).map(({ verse }) => `v${verse.split('.')[2]}`));
    for (let i = 2; i <= tales[0]![1].beats.length; i++) {
      await press('[data-walk-by="1"]');
      await Bun.sleep(900);
    }
    expect(await until((is) => !is.told && is.words)).toMatchObject({ here: id, told: false, words: true });
    // It has been told: it does not come by itself, not here and not when the reader comes back.
    await Bun.sleep(2600);
    expect(await now()).toMatchObject({ here: id, told: false });
    await press('[data-walk-by="1"]');
    await until((is) => is.here !== id);
    await press('[data-walk-by="-1"]');
    await until((is) => is.here === id && is.words);
    await Bun.sleep(3200);
    expect(await now()).toMatchObject({ here: id, told: false });
    // The button tells it again, from the beginning.
    await press(`#${id} [data-walk-tell]`);
    expect((await until((is) => is.told && is.beat !== null)).beat).toBe(first.beat);
  }, 60_000);
});
