// The stories that are told without words (docs/claude/vandring.md): those that stops on the walk
// or on the road the book came unfold into, and those beside the road, which are on the page about them. A story is a
// list of cues, public/js/tales/<name>.js, and everything it names is somewhere else: the
// drawings and their limbs in img/tales/<name>.svg, the skies in walk-world.js, the verses
// in the editions. public/js/walk-tale.js plays it.
//
// A new story is measured here without a line about it: the stories are the files in the folder.

import { readdirSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { ROAD_STOPS, roadIn } from '../src/lib/book-road.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { assetUrl } from '../src/lib/static-cache.ts';
import { BESIDE, bookOf, STOPS } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';
import { byHand, mark } from '../scripts/tale-drawings.ts';
// @ts-expect-error — shared client module without types
import { awayOf, lanesOf, LIES, LIMB, valueAt, WORLD } from '../public/js/walk-tale.js';
// @ts-expect-error — shared client module without types
import { PACE, SKIES } from '../public/js/walk-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

type Cue = [names: string, at: number, over: number, to: string | Record<string, unknown>, how?: string, apart?: number];
interface Tale {
  beats: { verse?: string; lasts: number; cues: Cue[] }[];
  cast: Record<string, { like?: string; limbs?: boolean; pose?: string; on?: string; lit?: true | string }>;
  first: Record<string, Record<string, unknown>>;
  moves?: (is: Record<string, unknown>) => void;
}
interface Lane {
  name: string;
  key: string;
  cues: { at: number; over: number; to: unknown; ease: unknown }[];
}
const tales = Object.entries(TALES as unknown as Record<string, Tale>);
const onRoad = tales.filter(([id]) => STOPS.some((stop) => stop.id === id));
/** Told on the road the book came and nowhere else. What is there and on the walk too, or on a page of its own, is that story. */
const ALONG = ROAD_STOPS.filter(({ id }) => TALES[id] && ![...STOPS, ...BESIDE].some((stop) => stop.id === id));
const TOLD = [...STOPS, ...BESIDE, ...ALONG];
const PATH = '/tidslinje/vandring';
const app = createApp();

const drawingsOf = (id: string) => Bun.file(new URL(`../public/img/tales/${id}.svg`, import.meta.url)).text();
interface Flat { limbs: Set<string>; poses: Set<string> }
/** The flats of a story, each with its limbs and the ways it is drawn. */
async function flatsOf(id: string, tale: Tale): Promise<Map<string, Flat>> {
  const all = (flat: string, attribute: string) => new Set([...flat.matchAll(new RegExp(`data-${attribute}="([^"]+)"`, 'g'))].flatMap((m) => m[1]!.split(' ')));
  const flats = new Map((await drawingsOf(id)).split('<g id="').slice(1).map((flat) => [flat.slice(0, flat.indexOf('"')), { limbs: all(flat, 'part'), poses: all(flat, 'pose') }] as [string, Flat]));
  for (const [name, { like, limbs }] of Object.entries(tale.cast)) {
    const same = like && flats.get(like);
    if (same) flats.set(name, limbs ? same : { limbs: new Set(['all']), poses: new Set() });
  }
  return flats;
}

/** The words the player acts on, for a flat, a limb (`josva/head`) or the world. */
const wordsFor = (name: string) => new Set(name === 'world' ? Object.keys(WORLD) : name.includes('/') ? Object.keys(LIMB) : [...Object.keys(LIES), 'pose']);

beforeAll(initBooks);

describe('what a story names', () => {
  test('every file in the folder is one, at a stop or beside the road', () => {
    expect(tales.length).toBeGreaterThan(0);
    expect(tales.map(([id]) => `${id}.js`)).toEqual(readdirSync(new URL('../public/js/tales/', import.meta.url)).filter((file) => file.endsWith('.js')).sort());
    expect(onRoad.length).toBeGreaterThan(0);
    expect(tales.map(([id]) => id).filter((id) => TOLD.filter((stop) => stop.id === id).length !== 1)).toEqual([]);
  });

  test('every verse can be read, and one told in several books has one from each of them', () => {
    for (const [id, tale] of tales) {
      const refs = tale.beats.map(({ verse }) => verse?.split(' ') ?? []);
      expect(refs.flat().filter((ref) => !/^\d+\.\d+\.\d+(-\d+)?$/.test(ref)), id).toEqual([]);
      const books = refs.map((its) => its.map((ref) => ref.split('.')[0]));
      expect(books.filter((its) => new Set(its).size < its.length), id).toEqual([]);
      // The reader of a gospel is not sent to another one for most of the story.
      const { tellings } = TOLD.find((stop) => stop.id === id)!;
      const own = tellings.map((told) => { const book = bookOf(told); return told.filter((place) => place?.book === book).length / told.length; });
      if (tellings.length > 1) expect(own.filter((part) => part <= 1 / 2), id).toEqual([]);
    }
  });

  test('every stop has a line in the list of what is to be made, and every story beside the road', async () => {
    const list = await Bun.file(new URL('../docs/claude/vandring-historier.md', import.meta.url)).text();
    const lines = [...list.matchAll(/^- \*\*([\w-]+)\*\* · (stor|kort|øyeblikk) · \S/gm)].map((m) => m[1]!);
    expect(lines.toSorted()).toEqual(TOLD.filter((stop) => !stop.gate).map((stop) => stop.id).toSorted());
  });

  test('its drawings, their limbs and its skies are there', async () => {
    for (const [id, tale] of tales) {
      const flats = await flatsOf(id, tale);
      const known = (name: string) => {
        const [flat, limb] = name.split('/') as [string, string?];
        return ['world', 'air', 'sky'].includes(flat) || (limb ? flats.get(flat)?.limbs.has(limb) : flats.has(flat));
      };
      const named = [
        ...tale.beats.flatMap((beat) => beat.cues.flatMap(([names]) => names.split(' '))),
        ...Object.keys(tale.first), ...Object.keys(tale.cast),
        ...Object.entries(tale.cast).flatMap(([name, { like, on, lit }]) => [like ?? [], on?.split(' ')[0] ?? [], typeof lit === 'string' ? lit.split(' ').map((limb) => `${name}/${limb}`) : []].flat()),
      ];
      expect([...new Set(named)].filter((name) => !known(name)), id).toEqual([]);
      const cues = tale.beats.flatMap((beat) => beat.cues);
      const skies = cues.flatMap(([name, , , to]) => (name === 'sky' ? [String(to)] : []));
      expect(skies.filter((sky) => !SKIES[sky]), id).toEqual([]);
      // One who walks may have a drawing for each leg.
      const poses = cues.flatMap(([names, , , to]) => (typeof to === 'object' && to.pose ? names.split(' ').map((who) => [who, String(to.pose)] as const) : []));
      expect(poses.filter(([who, pose]) => ![pose, `${pose}1`].some((way) => flats.get(who)?.poses.has(way))).map((it) => it.join('.')), id).toEqual([]);
      // Nobody is carried along who is never seen.
      const seen = new Set((lanesOf(tale).lanes as Lane[]).filter(({ key, cues }) => key === 'up' && cues.some((cue) => Number(cue.to) > 0)).map(({ name }) => name));
      expect([...flats.keys()].filter((name) => !seen.has(name) && !Object.values(tale.cast).some(({ like }) => like === name)), id).toEqual([]);
    }
  });

  // The player passes over a word it does not know: `tall` was in thirty-eight stories, and nothing grew (#681).
  test('it says nothing the player does not know', () => {
    for (const [id, tale] of tales) {
      const said = [...Object.entries(tale.first), ...tale.beats.flatMap((beat) => beat.cues.flatMap(([names, , , to]) => (typeof to === 'object' ? names.split(' ').map((name) => [name, to] as const) : [])))];
      const wrong = said.flatMap(([name, to]) => (['sky', 'air'].includes(name) ? [] : Object.keys(to).filter((key) => !wordsFor(name).has(key)).map((key) => `${name} does not know ${key}`)));
      expect([...new Set(wrong)], id).toEqual([]);
    }
  });

  test('what goes on all the time names what is there, and gives numbers, from the beginning to the end', async () => {
    for (const [id, tale] of tales) {
      const flats = await flatsOf(id, tale);
      const { starts, end } = lanesOf(tale) as { starts: number[]; end: number };
      const wrong = new Set<string>();
      for (const spread of [0.76, 1.75]) {
        // Ten times a second. A psalm takes minutes, and is looked at as many times as the longest story.
        for (let time = 0; time < end; time += Math.max(0.1, end / 750)) {
          const beat = starts.findLastIndex((from) => from <= time);
          const asked = new Map<string, Record<string, number>>();
          const of = (name: string) => {
            const [flat, limb] = name.split('/') as [string, string?];
            if (!(limb ? flats.get(flat)?.limbs.has(limb) : flats.has(flat))) wrong.add(`there is no ${name}`);
            if (!asked.has(name)) asked.set(name, { ...(limb ? LIMB : { ...LIES, up: 1 }) });
            return asked.get(name)!;
          };
          const world = { lean: 0, shake: 0, night: 0, zoom: 1 };
          tale.moves?.({ time, beat, since: time - starts[beat]!, spread, of, world, air: {}, during: (n: number, at: number, over: number) => Math.min(Math.max((time - starts[n]! - at) / over, 0), 1) });
          asked.set('world', world);
          for (const [name, { pose }] of asked) if (pose && !flats.get(name)?.poses.has(String(pose))) wrong.add(`${name} has no pose ${pose}`);
          for (const [name, is] of asked) for (const key of Object.keys(is)) if (!wordsFor(name).has(key)) wrong.add(`${name} does not know ${key}`);
          for (const [name, is] of asked) for (const [key, value] of Object.entries(is)) if (typeof value === 'number' && !Number.isFinite(value)) wrong.add(`${name}.${key} is ${value} at ${time.toFixed(1)}`);
        }
      }
      expect([...wrong].slice(0, 9), id).toEqual([]);
    }
  });

  // «crawls» is drawn as crawls1 and crawls2, and the engine takes one of them only for one who
  // has steps. Without them the snake crawled away as a head alone.
  test('everyone who is seen is in a way that is drawn, all the time', async () => {
    for (const [id, tale] of tales) {
      const flats = [...await flatsOf(id, tale)].filter(([, { poses }]) => poses.size);
      const { lanes, starts, end } = lanesOf(tale) as { lanes: Lane[]; starts: number[]; end: number };
      const lane = new Map(lanes.map((it) => [`${it.name}.${it.key}`, it]));
      const wrong = new Set<string>();
      for (let time = 0; time < end; time += 0.1) {
        const beat = starts.findLastIndex((from) => from <= time);
        const asked = new Map<string, Record<string, unknown>>();
        const of = (name: string) => {
          if (!asked.has(name)) {
            const said = (key: string) => (lane.has(`${name}.${key}`) ? valueAt(lane.get(`${name}.${key}`), time) : tale.first[name]?.[key]);
            asked.set(name, { x: 0, dx: 0, y: 0, z: 0, up: said('up') ?? 0, fall: 0, turn: 0, size: 1, wide: 1, face: 1, show: said('show') ?? 1, steps: said('steps') ?? 0, jumps: 0, sways: 0, pose: said('pose') || tale.first[name]?.pose });
          }
          return asked.get(name)!;
        };
        for (const [name] of flats) of(name);
        tale.moves?.({ time, beat, since: time - starts[beat]!, spread: 0.76, of, world: { lean: 0, shake: 0, night: 0, zoom: 1 }, air: {}, during: (n: number, at: number, over: number) => Math.min(Math.max((time - starts[n]! - at) / over, 0), 1) });
        for (const [name, { poses }] of flats) {
          const { up, show, steps, pose = [...poses][0] } = of(name);
          const goes = Number(steps) > 0 || pose === 'walks' || pose === 'runs';
          if (Number(up) > 0 && Number(show) > 0 && !poses.has(String(pose)) && !(goes && poses.has(`${pose}1`))) wrong.add(`${name} ${pose} is not drawn, in beat ${beat}`);
        }
      }
      expect([...wrong], id).toEqual([]);
    }
  });

  test('its drawings are made from the cast as it is now, and are light to fetch', async () => {
    for (const [id] of tales) {
      const file = await drawingsOf(id);
      // Red here: bun scripts/tale-drawings.ts <stop>
      if (!(await byHand(id))) expect(/data-made="(\w+)"/.exec(file)?.[1], id).toBe(await mark(id));
      // A psalm has three times as much to show.
      expect(Bun.gzipSync(file).length / 1024, `${id}, in kB`).toBeLessThan(BESIDE.some((stop) => stop.id === id && stop.psalm) ? 50 : 45);
    }
  });

  test('it is short, and its light never flashes', () => {
    for (const [id, tale] of tales) {
      const { lanes, end } = lanesOf(tale) as { lanes: Lane[]; end: number };
      // A psalm takes the time it takes to read it (psalms.test.ts).
      if (!BESIDE.some((stop) => stop.id === id && stop.psalm)) expect(end, id).toBeLessThanOrEqual(75);
      const light = (lanes.find(({ name }) => name === 'sky')?.cues ?? []).map(({ at }) => at);
      expect(light.filter((at, i) => i && at - light[i - 1]! < 0.5), id).toEqual([]);
    }
  });

  test('the camera comes closer to someone who has a place', () => {
    // Someone who has not stood up yet has none, and then the picture shows its own edge. The first
    // two tenths of coming closer are too small to see.
    for (const [id, tale] of tales) {
      const { lanes, end } = lanesOf(tale) as { lanes: Lane[]; end: number };
      const lane = (name: string, key: string) => lanes.find((it) => it.name === name && it.key === key);
      const [zoom, at] = [lane('world', 'zoom'), lane('world', 'at')];
      const lost = new Set<string>();
      for (let time = 0; zoom && time < end; time += 0.1) {
        if (valueAt(zoom, time) <= 1.001) continue;
        const who = String((at ? valueAt(at, time) : tale.first.world?.at) ?? '');
        // Nobody is the middle of the picture, and that is always there.
        if (!who) continue;
        const up = lane(who, 'up');
        const stood = up && (valueAt(up, time) > 0 || up.cues.some((cue) => cue.at < time + 0.2 && Number(cue.to) > 0));
        if (!stood) lost.add(`${who} at ${time.toFixed(1)}`);
      }
      expect([...lost].slice(0, 5), id).toEqual([]);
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
      for (const [id, tale] of onRoad) {
        const stop = html.slice(html.indexOf(`<li id="${id}"`)).split('</li>')[0]!;
        const said = [...stop.matchAll(/data-beat[^>]*><p class="sr-only"[^>]*>([^<]+)<\/p><a class="walk-ref" href="([^"]+)"/g)];
        expect(said.length, `${locale} ${id}`).toBe(tale.beats.filter((beat) => beat.verse).length);
        expect(stop.split('data-beat').length - 1, `${locale} ${id}`).toBe(tale.beats.length);
        // Only what happened between the testaments has no verse, and then the timeline says what it is.
        const silent = tale.beats.some((beat) => !beat.verse);
        expect(silent, id).toBe(STOPS.find((it) => it.id === id)!.verse === null);
        if (silent) expect(stop, `${locale} ${id}`).toMatch(/data-beat[^>]*><p class="sr-only"[^>]*>[^<]+<\/p>/);
      }
    }
  });

  test('on the road the book came each beat has its verse, and what the Bible does not tell has the words of the stop', async () => {
    for (const locale of LOCALES) {
      const html = await (await app.request(`/${locale}/boka-til-deg`)).text();
      for (const { id } of roadIn(locale).filter((stop) => TALES[stop.id])) {
        const { beats } = TALES[id]!;
        const stop = html.slice(html.indexOf(`<li id="${id}"`)).split('</li>')[0]!;
        const said = [...stop.matchAll(/data-beat[^>]*><p class="sr-only"[^>]*>([^<]+)<\/p>(<a class="walk-ref")?/g)].map(([, , link]) => Boolean(link));
        expect(stop.split('data-beat').length - 1, `${locale} ${id}`).toBe(beats.length);
        expect(said, `${locale} ${id}`).toEqual(beats.some(({ verse }) => verse) ? beats.map(() => true) : [false]);
      }
    }
  });

  test('one beside the road is on the page it names, with a verse for each beat, in every language', async () => {
    for (const locale of LOCALES) {
      for (const { id, story, psalm } of BESIDE) {
        const res = await app.request(`/${locale}/${psalm ? `sal/${psalm}` : `historier/${story}`}`);
        expect([locale, id, res.status]).toEqual([locale, id, 200]);
        const html = await res.text();
        const told = html.slice(html.lastIndexOf('<li', html.indexOf(`/img/tales/${id}.svg`))).split('</li>')[0]!;
        const said = [...told.matchAll(/data-beat[^>]*><p class="sr-only"[^>]*>([^<]+)<\/p><a class="walk-ref" href="([^"]+)"/g)];
        expect(said.length, `${locale} ${id}`).toBe(TALES[id]!.beats.length);
      }
    }
  });

  test('the page names its files with their version: a new engine never plays an old story (#375)', async () => {
    const html = await (await app.request(`/nb${PATH}`)).text();
    for (const [id] of onRoad) {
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
    cast: {}, first: { a: { x: 10 } },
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

  // On a phone they are out of the picture. A wide screen shows where they stand.
  test('who has gone out of a phone is gone on a wide screen, and who is to come is not there yet', () => {
    const told = { cast: {}, first: { guest: { dx: 320 }, tree: { dx: 320 } }, beats: [{ verse: '1.1.1', lasts: 20, cues: [['guest', 2, 3, { dx: 0 }, 'even'], ['guest', 10, 3, { dx: -320 }, 'even']] }] };
    const made = lanesOf(told) as { lanes: Lane[] };
    const away = (name: string, time: number) => { const lane = awayOf({ ...made, tale: told }, name, 30); return lane && valueAt(lane, time); };
    expect([0, 1.9, 2.5, 6, 9.9, 13.5, 20].map((time) => away('guest', time))).toEqual([1, 1, 0, 0, 0, 1, 1]);
    // It fades once it is out of a phone's picture, and not before: at 11.5 it is half way there.
    expect(away('guest', 11.5)).toBe(0);
    // What stands at the side all the time, and never moves, is part of the place.
    expect(away('tree', 5)).toBeNull();
  });
});

describe('at the stop', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  const [[id, its]] = onRoad as [[string, Tale]];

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
    expect(await until((is) => is.told && is.flats > 4 && !is.words)).toMatchObject({ here: id, told: true, words: false });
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
    expect([first.beat, second.beat].map((link) => link?.split('#')[1])).toEqual((its.beats.slice(0, 2)).map(({ verse }) => `v${verse!.split('.')[2]}`));
    for (let i = 2; i <= its.beats.length; i++) {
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
