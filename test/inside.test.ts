// The places the reader walks into (#621, docs/claude/go-inside.md). The stops are chosen by hand in
// src/lib/inside-stops.ts, the rooms are in public/js/inside/, and the drawings are made by
// scripts/inside-drawings.ts. Here they are held to each other, and the measures to the text.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { doorFrom, INSIDE_PLACES, INSIDE_SOURCES } from '../src/lib/inside.ts';
import type { Place } from '../src/lib/walk.ts';
import { drawingsIn, mark, placeOf, PLACES, stillOf } from '../scripts/inside-drawings.ts';
// @ts-expect-error — shared client module without types
import { along, seen, view } from '../public/js/inside-world.js';
// @ts-expect-error — shared client module without types
import { skyBetween } from '../public/js/walk-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const PICTURES = join(import.meta.dir, '../public/img/inside');
const fileOf = (id: string) => readFileSync(join(PICTURES, `${id}.svg`), 'utf8');

beforeAll(initBooks);

describe('the rooms', () => {
  test('a place has its rooms, its stops and its drawings, and there are no others', async () => {
    expect([...PLACES].sort()).toEqual(INSIDE_PLACES.map(({ id }) => id).sort());
    for (const { id, stops, picture } of INSIDE_PLACES) {
      expect((await placeOf(id)).stops.map((stop) => stop.id), id).toEqual(stops.map((stop) => stop.id));
      expect(stops.map((stop) => stop.id), id).toContain(picture);
    }
    const files = INSIDE_PLACES.flatMap(({ id, stops }) => [`${id}.svg`, ...stops.map((stop) => `${id}-${stop.id}.svg`)]);
    expect(readdirSync(PICTURES).sort()).toEqual(files.sort());
  });

  test('the drawings are made from what is there now: bun scripts/inside-drawings.ts', async () => {
    for (const id of PLACES) expect(`${id} ${/data-made="([^"]+)"/.exec(fileOf(id))?.[1]}`).toBe(`${id} ${await mark(id)}`);
  });

  test('wherever the reader stands there is something to see, it is drawn, and it is on the screen', async () => {
    for (const id of PLACES) {
      const { place, stops, cast } = await placeOf(id);
      const drawings = drawingsIn(fileOf(id));
      const boxes = Object.fromEntries([...drawings].map(([name, { box }]) => [name, box]));
      const used = new Set<string>();
      // A sky is there until another comes.
      const skies = stops.map((_, i) => stops.slice(0, i + 1).findLast(({ sky }) => sky)!.sky);
      for (const [W, H, floor] of [[390, 740, 420], [1280, 700, 470]] as const) for (let camera = 0; camera < stops.length; camera += 0.125) {
        const at = `${id} ${W} ${camera}`;
        const { t, ...eye } = along(stops, Math.min(camera, stops.length - 1));
        const sky = skyBetween(skies[Math.floor(camera)], skies[Math.min(Math.floor(camera) + 1, stops.length - 1)], t);
        const ops = seen(place, view({ ...eye, W, H, floor }), boxes, { sky, time: camera }) as { q?: number[][]; glow?: number[]; art?: string; x?: number; y?: number; w?: number; h?: number; a: number }[];
        expect(ops.length, at).toBeGreaterThan(3);
        const numbers = ops.flatMap((op) => [op.a, ...(op.q?.flat() ?? op.glow ?? [op.x!, op.y!, op.w!, op.h!])]);
        expect(numbers.every(Number.isFinite), at).toBe(true);
        // A flat is cut at the edge: one that reaches far outside it is drawn wrongly, or costs more than it gives.
        expect(Math.max(...ops.flatMap((op) => op.q?.flat().map(Math.abs) ?? [])), at).toBeLessThan(W * 3);
        for (const { art } of ops) if (art) used.add(art);
      }
      expect([...used].filter((name) => !drawings.has(name)), id).toEqual([]);
      // And nothing is sent to the reader that is never seen.
      expect([...drawings.keys()].filter((name) => !used.has(name)), id).toEqual([]);
      expect(Object.keys(cast).filter((name) => !drawings.has(name)), id).toEqual([]);
    }
  });
});

describe('what is said', () => {
  test('every stop is there in every language, with its words and its verse', async () => {
    for (const locale of LOCALES) for (const { slug, stops } of INSIDE_PLACES) {
      const page = await html(`/${locale}/rom-for-rom/${slug}`);
      const at = `${locale} ${slug}`;
      const found = [...page.matchAll(/<li id="([^"]+)" class="walk-stop[^>]*>([\s\S]*?)<\/li>/g)].map(([, id, inside]) => ({
        id: id!, title: /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(inside!)?.[1] ?? '', verse: /class="walk-verse[^>]*>([\s\S]*?)<\/p>/.exec(inside!)?.[1]?.replace(/<[^>]+>/g, '') ?? '', picture: /<img[^>]* src="([^"?]+)/.exec(inside!)?.[1],
      }));
      expect(found.map(({ id }) => id), at).toEqual(stops.map(({ id }) => id));
      expect(found.filter(({ title, verse }) => !title || !verse).map(({ id }) => id), at).toEqual([]);
      if (['nb', 'nn', 'en'].includes(locale)) expect(found.filter(({ verse }) => verse.length > 240).map(({ id }) => id), at).toEqual([]);
      expect(page.replace(/<script[^]*?<\/script>|<[^>]+>/g, ' '), at).not.toMatch(/inside\.|\{(ref|place|n|sizes)\}/);
      // Speech that goes on in another verse is opened and closed in the marks of the language.
      expect([...page.matchAll(/.{0,30}(?:““|””|“”|„„|«»)/g)].map(([loose]) => loose), at).toEqual([]);
    }
    expect((await app.request('/nb/rom-for-rom/babel')).status).toBe(404);
  });

  test('every word the places use is in the dictionary, and no more than they use', () => {
    const stops = INSIDE_PLACES.flatMap((place) => place.stops);
    const used = (part: string, names: string[]) => [...new Set(names)].map((name) => `inside.${part}.${name}`);
    const named = [
      ...used('at', stops.map(({ id }) => id)), ...used('room', stops.map(({ room }) => room)), ...used('note', stops.flatMap(({ note }) => note?.key ?? [])),
      ...used('source', INSIDE_PLACES.flatMap(({ sources }) => sources)),
    ];
    expect(Object.keys(DICTIONARIES.en).filter((key) => /^inside\.(at|room|note|source)\./.test(key)).sort()).toEqual(named.sort());
    expect(Object.keys(INSIDE_SOURCES).sort()).toEqual([...new Set(INSIDE_PLACES.flatMap(({ sources }) => sources as string[]))].sort());
  });

  test('a verse a note is from is named in the note, and a note without one does not ask for it', () => {
    const wrong = INSIDE_PLACES.flatMap(({ stops }) => stops).flatMap(({ note }) => (note ? LOCALES.filter((locale) => `${DICTIONARIES[locale][`inside.note.${note.key}` as keyof typeof DICTIONARIES.en]}`.includes('{ref}') !== Boolean(note.verse)).map((locale) => `${locale} ${note.key}`) : []));
    expect(wrong).toEqual([]);
  });

  // The reader is told how large each thing is. Either the number is in the chapter, or a note says where it is from.
  test('a measure is in the text, or has a note that says where it is from', async () => {
    const ONES = ['', '(?:en|ett|én|halvannen)', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten'];
    const TENS = ['', '', '(?:tjue|tyve)', 'tretti', 'førti', 'femti', 'seksti', 'sytti', 'åtti', 'nitti'];
    const word = (n: number): string => (n === 1.5 ? 'halvannen' : n % 1 ? `${word(Math.floor(n))} og en halv` : n < 20 ? ONES[n]! : n < 100 ? `${TENS[Math.floor(n / 10)]}${n % 10 ? ONES[n % 10] : ''}` : `${ONES[Math.floor(n / 100)]} hundre${n % 100 ? ` og ${word(n % 100)}` : ''}`);
    const said = async (n: number, { book, chapter }: Place) => {
      const verses = await getSql()`SELECT text FROM verses WHERE bible = 'osnb' AND book_id = ${book} AND chapter = ${chapter}` as { text: string }[];
      return verses.some(({ text }) => new RegExp(`(?<![a-zæøå])${word(n)}(?![a-zæøå])`, 'i').test(text));
    };
    const without: string[] = [];
    for (const { id, stops } of INSIDE_PLACES) for (const { id: stop, verse, sizes, sizedIn, note } of stops) for (const [kind, n] of sizes) {
      if (!(await said(n, sizedIn ?? verse)) && !(note && !note.verse)) without.push(`${id} ${stop} ${kind}${n}`);
    }
    expect(without).toEqual([]);
    // And it is a measure that is looked for: no chapter has every number.
    expect(await said(47, { book: 2, chapter: 26, from: 1, to: 1 })).toBe(false);
  });
});

describe('the way in', () => {
  const doors = (page: string) => [...page.matchAll(/href="\/nb\/rom-for-rom\/([^"]+)" data-door/g)].map(([, to]) => to);

  test('from every verse that is named, which is there, to the place that names it', async () => {
    for (const { id, stops, told, chapters, verse } of INSIDE_PLACES) {
      for (const at of [verse, ...stops.map((stop) => stop.verse), ...told.map((it) => it.at)]) {
        const verses = await getSql()`SELECT verse FROM verses WHERE bible = 'osnb' AND book_id = ${at.book} AND chapter = ${at.chapter} AND verse BETWEEN ${at.from} AND ${at.to}` as unknown[];
        expect(verses.length, `${id} ${at.book}.${at.chapter}.${at.from}`).toBe(at.to - at.from + 1);
        const passage = { bookId: at.book, startChapter: at.chapter, startVerse: at.from, endChapter: at.chapter, endVerse: at.to };
        if (at !== verse) expect(doorFrom([passage])?.place.id, `${at.book}.${at.chapter}.${at.from}`).toBe(id);
      }
      for (const { book, from, to } of chapters) for (let chapter = from; chapter <= to; chapter++) expect(doorFrom([{ bookId: book, startChapter: chapter }])?.place.id, `${book}.${chapter}`).toBe(id);
    }
  });

  test('a chapter leads to the room it tells of, and one that tells of none does not', async () => {
    for (const [chapter, to] of [['2mos/26', 'tabernaklet#tent'], ['2mos/40', 'tabernaklet'], ['1mos/6', 'noahs-ark#far'], ['matt/21', 'tempelet#tables'], ['mark/2', 'huset-i-kapernaum#no-room']] as const) {
      // Over the text on a phone, in the panel on a wide screen: CSS shows one of them.
      expect(doors(await html(`/nb/${chapter}`)), chapter).toEqual([to, to]);
    }
    for (const chapter of ['2mos/20', 'mark/3', 'sal/23']) expect(doors(await html(`/nb/${chapter}`)), chapter).toEqual([]);
  });

  test('a story leads to the room it happened in, and another story in the same chapters does not', async () => {
    for (const [story, to] of [['den-lamme-senkes-gjennom-taket', 'huset-i-kapernaum#no-room'], ['enken-med-skjervene', 'tempelet#treasury'], ['tempelrenselsen', 'tempelet#tables']] as const) expect(doors(await html(`/nb/historier/${story}`)), story).toEqual([to]);
    expect(doorFrom([{ bookId: 41, startChapter: 2, startVerse: 13, endChapter: 2, endVerse: 17 }])).toBeNull();
  });

  test('the front page, the menu and the list lead to them', async () => {
    const front = await html('/nb');
    // The menu of a wide screen, the one of a phone, and what there is to explore.
    expect(front.split('href="/nb/rom-for-rom"').length - 1).toBe(3);
    const list = await html('/nb/rom-for-rom');
    expect([...list.matchAll(/class="inside-card" href="\/nb\/rom-for-rom\/([^"]+)"/g)].map(([, slug]) => slug)).toEqual(INSIDE_PLACES.map(({ slug }) => slug));
    for (const { id, picture } of INSIDE_PLACES) expect(list).toContain(stillOf(id, picture).replace(/^.*\/public/, ''));
  });
});

describe('on the screen', () => {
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
    for (const end = Date.now() + 20_000; Date.now() < end; await Bun.sleep(50)) if (await page.evaluate(() => Boolean(document.querySelector('.walk.is-ready')))) return;
    throw new Error(`${path} was never ready`);
  };
  const here = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.walk-stop')].filter((s) => getComputedStyle(s.querySelector('.walk-words')!).visibility === 'visible').map((s) => s.id));
  const restsAt = async (stop: string) => {
    let at: string[] = [];
    for (const end = Date.now() + 15_000; Date.now() < end; await Bun.sleep(50)) if ((at = await here()).join() === stop) return;
    expect(at).toEqual([stop]);
  };
  /** How many colours there are in the picture: one that was never drawn has one, or none. */
  const colours = () =>
    page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('.walk-land')!;
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, Math.round(canvas.height / 2));
      const found = new Set<number>();
      for (let i = 0; i < data.length; i += 404) found.add((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!);
      return found.size;
    });

  test('an address leads to its room, and the next one is a step further in', async () => {
    await page.setViewport({ width: 390, height: 844 });
    for (const { id, slug, stops } of INSIDE_PLACES) {
      const from = stops[stops.length - 3]!.id;
      await go(`/nb/rom-for-rom/${slug}#${from}`);
      await restsAt(from);
      expect(await colours(), id).toBeGreaterThan(20);
      await page.evaluate(() => document.querySelector<HTMLElement>('[data-walk-by="1"]')!.click());
      await restsAt(stops[stops.length - 2]!.id);
    }
  });

  test('the notes, the plan, the title and the words stand clear of each other, also on a small phone with large text', async () => {
    for (const [width, height, root] of [[320, 568, '16px'], [320, 568, '24px'], [390, 664, '16px'], [390, 800, '24px'], [844, 390, '16px'], [1280, 720, '16px']] as const) {
      await page.setViewport({ width, height });
      for (const lang of ['nb', 'de', 'fi']) for (const { slug } of INSIDE_PLACES) {
        await go(`/${lang}/rom-for-rom/${slug}?root=${root}`);
        const wrong = await page.evaluate(() => {
          const shown = (el: Element | null) => el && getComputedStyle(el).display !== 'none' && (el as HTMLElement).offsetWidth > 0;
          // The notes of the other stops are a few points lower until they are shown.
          const meets = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 8 && b.top < a.bottom - 8;
          const [plan, menu, start] = ['.walk-year', '.walk-periods', '.walk-start'].map((name) => document.querySelector(name)!.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
          const over = [...document.querySelectorAll('.walk-stop')].flatMap((stop) => {
            const [note, words] = [stop.querySelector('.walk-elsewhere'), stop.querySelector('.walk-words')!.getBoundingClientRect()];
            const box = shown(note) && note!.getBoundingClientRect();
            const wide = [...stop.querySelectorAll('.walk-words > *')].some((el) => el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1);
            return [...(box && [words, plan, menu].some((other) => meets(box, other)) ? [`${stop.id}: the note`] : []), ...(wide ? [`${stop.id}: too wide`] : [])];
          });
          const title = [...document.querySelectorAll('.walk-start > *')].filter(shown).map((el) => el.getBoundingClientRect());
          return [...over, ...(title.some((box) => box.bottom > start.bottom + 1 || meets(box, menu)) ? ['the title'] : [])];
        });
        expect(wrong, `${lang} ${slug} ${width}×${height} ${root}`).toEqual([]);
      }
    }
  }, 240_000);

  test('it comes to rest: nothing moves five seconds after the reader has stopped (WCAG 2.2.2)', async () => {
    await page.setViewport({ width: 390, height: 844 });
    for (const [slug, stop] of [['tabernaklet', 'altar'], ['tempelet', 'torn']] as const) {
      await go(`/nb/rom-for-rom/${slug}#${stop}`);
      await restsAt(stop);
      await Bun.sleep(5600);
      const first = Buffer.from(await page.screenshot());
      await Bun.sleep(600);
      expect(Buffer.from(await page.screenshot()).equals(first), stop).toBe(true);
    }
  });

  test('a reader who wants no movement has the same rooms as a list, each with its picture', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/rom-for-rom/tabernaklet');
    await page.evaluate(() => localStorage.setItem('bible-settings', JSON.stringify({ liveDrawings: false })));
    await go('/nb/rom-for-rom/tabernaklet');
    const list = await page.evaluate(() => ({
      walking: document.querySelector('.walk')!.classList.contains('is-walking'),
      canvases: [...document.querySelectorAll('.walk canvas')].filter((c) => c.checkVisibility()).length,
      pictures: [...document.querySelectorAll('.walk-stop img')].filter((c) => c.checkVisibility()).length,
      notes: [...document.querySelectorAll('.inside-says')].filter((c) => c.checkVisibility()).length,
    }));
    const { stops } = INSIDE_PLACES[0]!;
    expect(list).toEqual({ walking: false, canvases: 0, pictures: stops.length, notes: 0 });
    expect(await here()).toEqual(stops.map(({ id }) => id));
    await page.evaluate(() => localStorage.clear());
  });
});
