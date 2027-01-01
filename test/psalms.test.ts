// The psalms that can be watched (#619, docs/claude/vandring.md): the text of the reader's edition
// stands under the picture, a line at a time, and decides how long it takes. The psalms are the
// files in public/js/tales/, so a new one is measured here without a line about it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { AT_A_GLANCE, knownBy, linesOf } from '../src/lib/psalm-lines.ts';
import { versesAt } from '../src/lib/search.ts';
import { PSALMS_TOLD } from '../src/lib/tale-links.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';
import { BESIDE } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';
// @ts-expect-error — shared client module without types
import { paced } from '../public/js/walk-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => {
  const res = await app.request(path);
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
const psalms = BESIDE.flatMap((stop) => (stop.psalm ? [{ ...stop, psalm: stop.psalm }] : [])).sort((a, b) => a.psalm - b.psalm);
const words = (text: string) => text.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replace(/\s+/g, ' ').trim();
/** The lines under the pictures of a psalm, and which beat each is in. */
const linesIn = (page: string) => [...page.matchAll(/<p data-line="(\d+)"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ beat: Number(m[1]), line: words(m[2]!) }));

beforeAll(initBooks);

describe('the text', () => {
  test('there are twelve, and every verse of each is there once, in order', () => {
    expect(psalms.length).toBe(12);
    for (const { id, psalm, told } of psalms) {
      const verses = told.flatMap((place) => (place ? Array.from({ length: place.to - place.from + 1 }, (_, i) => [place.book, place.chapter, place.from + i].join('.')) : []));
      expect(verses, id).toEqual(Array.from({ length: verseCounts[19]![psalm - 1]! }, (_, i) => `19.${psalm}.${i + 1}`));
    }
  });

  test('a line is as much as is read at a glance, and together they are the text', async () => {
    const all = await versesAt(Array.from({ length: 150 }, (_, i) => i + 1).flatMap((chapter) => Array.from({ length: Math.min(6, verseCounts[19]![chapter - 1]!) }, (_, i): [number, number, number] => [19, chapter, i + 1])), null, 'osnb');
    expect(all.length).toBeGreaterThan(700);
    for (const { text } of all) {
      const lines = linesOf(text);
      expect(lines.join(' ')).toBe(text.replace(/\s+/g, ' ').trim());
      expect(lines.filter((line) => !line || line.length > AT_A_GLANCE * 2), text).toEqual([]);
    }
    expect(linesOf('Herren er mitt lys og min frelse, hvem skulle jeg frykte? Herren er mitt livs vern, hvem skulle jeg være redd for?')).toEqual([
      'Herren er mitt lys og min frelse, hvem skulle jeg frykte?', 'Herren er mitt livs vern, hvem skulle jeg være redd for?',
    ]);
  });

  test('the words it is known by are the first after what stands over it', () => {
    expect(knownBy(23, 'En salme av David. Herren er min hyrde, jeg mangler ingenting.')).toBe('Herren er min hyrde, jeg mangler ingenting.');
    expect(knownBy(139, 'For the choirmaster. A psalm of David. LORD, you have searched me and you know me.')).toBe('LORD, you have searched me and you know me.');
    // An edition without the heading, and a psalm that has none.
    expect(knownBy(23, 'The LORD is my shepherd; I lack nothing.')).toBe('The LORD is my shepherd; I lack nothing.');
    expect(knownBy(91, 'Den som bor i Den høyestes skjul, hviler i Den allmektiges skygge. Og mer.')).toBe('Den som bor i Den høyestes skjul, hviler i Den allmektiges skygge.');
  });

  test('it stands on the page of the psalm, in the edition of the language', async () => {
    for (const locale of LOCALES) {
      for (const { psalm, told } of psalms.filter((_, i) => locale === 'nb' || i % 4 === 0)) {
        const lines = linesIn(await html(`/${locale}/sal/${psalm}`));
        expect([locale, psalm, [...new Set(lines.map(({ beat }) => beat))].length]).toEqual([locale, psalm, told.length]);
        if (locale !== 'nb') continue;
        const verses = await versesAt(told.flatMap((place) => Array.from({ length: place!.to - place!.from + 1 }, (_, i): [number, number, number] => [19, psalm, place!.from + i])), null, 'osnb');
        expect(lines.map(({ line }) => line).join(' '), `${psalm}`).toBe(verses.sort((a, b) => a.verse - b.verse).map(({ text }) => words(text)).join(' '));
      }
    }
  });
});

describe('the time', () => {
  /** A calm reader takes 15 letters in a second, and a moment to find the next line. */
  const read = (line: string) => line.length / 15 + 0.6;

  test('every line is there for as long as it takes to read it, and the picture does not wait long for the next', async () => {
    for (const { id, psalm } of psalms) {
      const its = TALES[id]!.beats;
      const lines = linesIn(await html(`/nb/sal/${psalm}`));
      const { beats, at } = paced(its, lines.map(({ beat, line }) => ({ beat, long: line.length }))) as { beats: { lasts: number }[]; at: number[] };
      const end = beats.reduce((sum, { lasts }) => sum + lasts, 0);
      const short = lines.filter(({ line }, i) => (at[i + 1] ?? end) - at[i]! < read(line));
      expect(short.map(({ line }) => line), id).toEqual([]);
      // The pictures ask for a little beyond the text, and the last one may stay.
      const needs = (beat: number) => lines.reduce((sum, { line, beat: its }) => sum + (its === beat ? read(line) : 0), 0);
      const waits = beats.slice(0, -1).map(({ lasts }, i) => lasts - needs(i));
      expect(Math.max(...waits), `${id}: ${waits.map((s) => s.toFixed(1)).join(' ')}`).toBeLessThan(9);
      expect(end / beats.reduce((sum, _, i) => sum + needs(i), 0), `${id}, ${end.toFixed(0)} seconds`).toBeLessThan(2);
    }
  });

  test('a text twice as long takes twice as long, and no cue moves', () => {
    for (const { id } of psalms) {
      const its = TALES[id]!.beats;
      const long = its.flatMap((_, beat) => [{ beat, long: 300 }, { beat, long: 300 }]);
      const { beats, at } = paced(its, long) as { beats: { lasts: number; cues: unknown }[]; at: number[] };
      expect(beats.filter(({ lasts }) => lasts < 40)).toEqual([]);
      expect(at.every((t, i) => !i || t > at[i - 1]!)).toBe(true);
      expect(beats.map(({ cues }) => cues)).toEqual(its.map((beat) => (beat as unknown as { cues: unknown }).cues));
    }
  });
});

describe('the ways in', () => {
  test('the list of what can be watched has them all, with the words each is known by', async () => {
    for (const locale of ['nb', 'es'] as const) {
      const list = await html(`/${locale}/historier/kategori/kan-ses`);
      const its = [...list.matchAll(new RegExp(`href="/${locale}/sal/(\\d+)#se"[\\s\\S]*?<small[^>]*>([\\s\\S]*?)</small>`, 'g'))];
      expect(its.map((m) => Number(m[1]))).toEqual([...PSALMS_TOLD].sort((a, b) => a - b));
      expect(its.filter((m) => words(m[2]!).length < 12).map((m) => m[1])).toEqual([]);
      // The psalm is there once, and not as a story too.
      expect(list).not.toContain(`/${locale}/historier/salme-23`);
    }
  });

  test('one with five minutes is given a psalm too, another one each time, and it takes less than that', async () => {
    const ask = async (nr: number, minutes = 5) => (await (await app.request(`/api/time-to-read?lang=nb&minutes=${minutes}&nr=${nr}`)).json()) as { watch?: { label: string; path: string; minutes: number } };
    const given = await Promise.all(Array.from({ length: PSALMS_TOLD.size }, (_, nr) => ask(nr)));
    expect(new Set(given.map(({ watch }) => watch!.path))).toEqual(new Set([...PSALMS_TOLD].map((psalm) => `/sal/${psalm}#se`)));
    expect(given.filter(({ watch }) => watch!.minutes > 5)).toEqual([]);
    expect(given.find(({ watch }) => watch!.path === '/sal/27#se')!.watch).toMatchObject({ label: 'Salme 27' });
    expect((await ask(0, 20)).watch).toBeUndefined();
  });

  test('«How are you?» leads to the psalm that is there already, and it begins', async () => {
    const page = await html('/nb/hvordan-har-du-det');
    const rows = [...page.matchAll(/<a class="is-psalm" href="\/nb\/sal\/(\d+)#se"/g)].map((m) => Number(m[1]));
    expect(rows).toContain(23);
    expect(rows.filter((psalm) => !PSALMS_TOLD.has(psalm))).toEqual([]);
    // A psalm that cannot be watched is a chapter as before.
    expect(page).toMatch(/href="\/nb\/sal\/150"/);
  });
});

describe('the window', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ idleTimeout: 60, fetch: withRootSize((req) => app.fetch(req)) });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);
  const open = async (path: string, width = 390, height = 844) => {
    await page.setViewport({ width, height });
    await page.navigate('about:blank');
    await page.navigate(`${server.url.origin}${path}#se`);
    for (let i = 0; i < 100 && !(await page.evaluate(() => Boolean(document.querySelector('.watch-window .is-telling .walk-read > .is-now')))); i++) await Bun.sleep(60);
    await Bun.sleep(900);
  };
  const line = () => page.evaluate(() => [...document.querySelectorAll('.watch-window .walk-read > p')].findIndex((p) => p.classList.contains('is-now')));
  const press = (by: number) => page.evaluate((by) => document.querySelector<HTMLElement>(`.watch-window [data-walk-by="${by}"]`)!.click(), by);

  // The longest text and the largest letters: a line that does not fit would be cut, and nobody would know.
  test('every line has room, on every screen and with large text, and the picture has the rest', async () => {
    for (const [path, width, height, root] of [
      ['/nb/sal/27', 320, 568, ''], ['/de/sal/139', 320, 568, '?root=24px'], ['/nb/sal/103', 390, 844, '?root=32px'], ['/fi/sal/91', 844, 390, ''], ['/nb/sal/139', 844, 390, '?root=24px'], ['/nb/sal/103', 1280, 720, ''],
    ] as const) {
      await open(`${path}${root}`, width, height);
      const seen = await page.evaluate(() => {
        const box = document.querySelector('.watch-window')!;
        const story = box.querySelector('.is-here .walk-story')!.getBoundingClientRect();
        const below = Math.min(...['.walk-beats', '.walk-ways', '.is-here .is-said .walk-ref'].map((s) => box.querySelector(s)!.getBoundingClientRect().top));
        const title = box.querySelector('.watch-title')!.getBoundingClientRect();
        const lines = [...box.querySelectorAll('.is-here .walk-read > p')].map((p) => {
          const text = document.createRange();
          text.selectNodeContents(p);
          return { r: text.getBoundingClientRect(), text: p.textContent! };
        });
        return {
          outside: lines.filter(({ r }) => r.left < 0 || r.right > innerWidth || r.top < story.top || r.bottom > below || (r.top < title.bottom && r.left < title.right)).map(({ text }) => text),
          picture: innerWidth > innerHeight * 1.9 ? (innerWidth - story.right) / innerWidth : story.top / innerHeight,
        };
      });
      expect([path, width, root, seen.outside]).toEqual([path, width, root, []]);
      expect(seen.picture, `${path} ${width}×${height} ${root}`).toBeGreaterThan(0.24);
    }
  });

  test('the buttons go a line at a time, and back again', async () => {
    await open('/nb/sal/27');
    const from = await line();
    await press(1);
    await Bun.sleep(300);
    await press(1);
    await Bun.sleep(300);
    expect(await line()).toBe(from + 2);
    await press(-1);
    await Bun.sleep(300);
    expect(await line()).toBe(from + 1);
  });

  test('one who wants no movement can read it, with a picture that stands still', async () => {
    await page.emulateMedia({ 'prefers-reduced-motion': 'reduce' });
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate('about:blank');
    await page.navigate(`${server.url.origin}/nb/sal/139`);
    // It is offered, here and in the list.
    expect(await page.evaluate(() => [...document.querySelectorAll('[data-watch]')].some((el) => el.checkVisibility()))).toBe(true);
    await open('/nb/sal/139');
    const moved = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.watch-window .tale-flat')].filter((flat) => flat.checkVisibility()).map((flat) => flat.style.transform).join());
    const before = await moved();
    expect(before.length).toBeGreaterThan(40);
    await Bun.sleep(700);
    expect(await moved()).toBe(before);
    const from = await line();
    for (let i = 0; i < 4; i++) { await press(1); await Bun.sleep(150); }
    expect(await line()).toBe(from + 4);
    expect(await moved()).not.toBe(before);
    await page.emulateMedia({});
  });
});
