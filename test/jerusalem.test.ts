// Jerusalem through the ages (#622, docs/claude/jerusalem.md). What stands on the hill is public/js/jerusalem-world.js,
// what is said of it is src/lib/jerusalem.ts, and the drawings are made by scripts/jerusalem-drawings.ts. Here they are
// held to each other, the hill to what the text says, and the handle to the hand that pulls it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { INSIDE_PLACES } from '../src/lib/inside.ts';
import { JERUSALEM, JERUSALEM_NOTES, jerusalemFrom } from '../src/lib/jerusalem.ts';
import { STOPS, WEEK_STOPS } from '../src/lib/walk.ts';
import { drawingsIn } from '../scripts/inside-drawings.ts';
import { FILE, mark } from '../scripts/jerusalem-drawings.ts';
// @ts-expect-error — shared client module without types
import { cast, hill, look, TIMES } from '../public/js/jerusalem-world.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

interface Op { q?: number[][]; glow?: number[]; art?: string; x?: number; y?: number; w?: number; h?: number; built?: number; a: number }
const at = Object.fromEntries((TIMES as { id: string }[]).map(({ id }, i) => [id, i])) as Record<string, number>;
const opsAt = (t: number): Op[] => hill(t, 1).ops;
/** The drawings that stand there, and how much of each is built. */
const standing = (t: number) => new Map(opsAt(t).filter((op) => op.art && op.a > 0.5).map((op) => [op.art!, op.built ?? 1]));

const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
beforeAll(initBooks);

describe('the hill', () => {
  test('the drawings are made from what is there now: bun scripts/jerusalem-drawings.ts', () => {
    expect(/data-made="([^"]+)"/.exec(readFileSync(FILE, 'utf8'))?.[1]).toBe(mark());
    expect(readdirSync(join(import.meta.dir, '../public/img/jerusalem')).sort()).toEqual(JERUSALEM.map(({ id }) => `${id}.svg`).sort());
  });

  test('wherever the handle is there is a hill, and each drawing is seen at some time', () => {
    const drawings = drawingsIn(readFileSync(FILE, 'utf8'));
    const used = new Set<string>();
    for (let t = 0; t <= TIMES.length - 1; t += 0.05) {
      const ops = opsAt(t);
      const numbers = ops.flatMap((op) => [op.a, ...(op.q?.flat() ?? op.glow ?? [op.x!, op.y!, op.h!])]);
      expect(numbers.every(Number.isFinite), String(t)).toBe(true);
      for (const { art } of ops) if (art) used.add(art);
    }
    expect([...used].filter((name) => !drawings.has(name))).toEqual([]);
    expect([...drawings.keys()].filter((name) => !used.has(name))).toEqual([]);
    expect(Object.keys(cast).filter((name) => !drawings.has(name))).toEqual([]);
  });

  test('what stands there is what the text says stood there', () => {
    const temples = ['temple-solomon', 'temple-second', 'temple-herod'];
    const temple = (id: string) => temples.filter((name) => (standing(at[id]!).get(name) ?? 0) > 0.99);
    expect(JERUSALEM.map(({ id }) => `${id}: ${temple(id).join()}`)).toEqual([
      'salem: ', 'david: ', 'solomon: temple-solomon', 'hezekiah: temple-solomon', 'fire: temple-solomon', 'ruins: ',
      'return: temple-second', 'nehemiah: temple-second', 'herod: temple-herod', 'seventy: temple-herod', 'new: ',
    ]);
    // Where Araunah threshed (2 Sam 24:18); foxes walk there (Lam 5:18); no temple in the city John saw (Rev 21:22).
    expect([standing(at.david!).has('threshing'), standing(at.ruins!).has('fox'), standing(at.new!).has('newcity')]).toEqual([true, true, true]);
    // It was Peter, James, John and Andrew who asked him (Mark 13:3).
    expect(['jesus', 'peter', 'james', 'john', 'andrew'].filter((name) => !standing(at.herod!).has(name))).toEqual([]);
    // The trees are cut down for the siege, and the three towers are left when the rest is gone (Josephus).
    expect([standing(at.herod!).has('stump'), standing(at.seventy!).has('olivetree')]).toEqual([false, false]);
    expect([standing(at.seventy! + 0.5).has('towers'), standing(at.seventy! + 0.6).has('temple-herod')]).toEqual([true, false]);
  });

  test('the city grows: Salem is the smallest, it goes over to the western hill with Hezekiah, and is largest with Herod', () => {
    const size = Object.fromEntries(['salem', 'david', 'solomon', 'hezekiah', 'return', 'nehemiah', 'herod'].map((id) => [id, opsAt(at[id]!).length]));
    expect([size.david! > size.salem! * 1.3, size.hezekiah! > size.solomon! * 1.5, size.nehemiah! > size.return!, size.herod! > size.hezekiah! * 1.5], JSON.stringify(size)).toEqual([true, true, true, true]);
  });

  test('on every screen the whole of the temple hill is in the picture', () => {
    for (const [W, H] of [[320, 272], [390, 343], [768, 640], [848, 567], [1488, 930]] as const) for (const { id } of JERUSALEM.slice(2)) {
      const v = look(at[id]!, { W, H });
      const [left, right] = id === 'new' ? [300, 1300] : [420, 1100];
      expect([left! * v.scale + v.x >= -W * 0.02, right! * v.scale + v.x <= W * 1.02, v.y <= H * 0.3], `${id} ${W}×${H}`).toEqual([true, true, true]);
      // The ground goes down to the edge of the picture.
      expect(Math.round(906 * v.scale + v.y)).toBe(H);
    }
  });
});

describe('what is said of it', () => {
  test('the times are the same as on the hill, and lead to places that are there', () => {
    expect(JERUSALEM.map(({ id }) => id)).toEqual(TIMES.map(({ id }: { id: string }) => id));
    const stops = new Set([...STOPS.map(({ id }) => `/tidslinje/vandring#${id}`), ...WEEK_STOPS.map(({ id }) => `/paaskeuka#${id}`)]);
    expect(JERUSALEM.filter(({ walk }) => !stops.has(walk)).map(({ id }) => id)).toEqual([]);
    const places = new Set(INSIDE_PLACES.map(({ slug }) => `/rom-for-rom/${slug}`));
    expect(JERUSALEM.filter(({ inside }) => inside && !places.has(inside)).map(({ id }) => id)).toEqual([]);
  });

  test('in every language each time has its name, its year, its verse and what has changed', async () => {
    for (const locale of LOCALES) {
      const page = await html(`/${locale}/jerusalem`);
      const times = [...page.matchAll(/<li id="([^"]+)"[^>]* data-when="([^"]*)">[^]*?<h2>([^<]+)<\/h2><p class="jeru-says">([^<]+)<\/p><p class="walk-verse"[^>]*>([^<]+)<\/p>/g)];
      expect(times.map(([, id]) => id), locale).toEqual(JERUSALEM.map(({ id }) => id));
      const words = DICTIONARIES[locale] as Record<string, string>;
      for (const [, id, when, title, says, verse] of times) {
        expect([title, says], `${locale} ${id}`).toEqual([words[`jeru.at.${id}`]!, words[`jeru.is.${id}`]!]);
        expect(`${id}: ${when!.length > 2 && verse!.length > 20}`).toBe(`${id}: true`);
      }
      // The years go one way, and the ruins last for some of them.
      const years = [...page.matchAll(/<li id="[^"]+"[^>]* data-year="(-?\d+)"/g)].map(([, year]) => Number(year));
      expect(years, locale).toEqual([...years].sort((a, b) => a - b));
      expect(times[at.ruins!]![2], locale).toContain('586–537');
      expect(page.split('<h1').length, locale).toBe(2);
    }
  });

  test('what we build on can be looked up, and every note is in the page', async () => {
    const page = await html('/nb/jerusalem');
    const known = page.slice(page.indexOf('class="walk-known"'));
    for (const { key, sources } of JERUSALEM_NOTES) {
      expect(known, key).toContain((DICTIONARIES.nb as Record<string, string>)[`jeru.note.${key}`]!);
      for (const { url } of sources) expect(known).toContain(`href="${url}"`);
    }
    expect(JERUSALEM_NOTES.flatMap(({ sources }) => sources).every(({ url }) => url.startsWith('https://'))).toBe(true);
  });

  test('a chapter that tells of a time leads to it, and others do not', async () => {
    for (const { id, verse, chapters } of JERUSALEM) {
      expect(jerusalemFrom([{ bookId: chapters[0]!.book, startChapter: chapters[0]!.chapter }])?.id, id).toBe(id);
      // Its own verse is in one of them, or in the one of the time before.
      expect(jerusalemFrom([{ bookId: verse.book, startChapter: verse.chapter }]), id).not.toBeNull();
    }
    const door = (page: string) => /href="\/nb\/jerusalem#([^"]+)" data-door/.exec(page)?.[1];
    expect([door(await html('/nb/1kong/8')), door(await html('/nb/neh/6')), door(await html('/nb/sal/23'))]).toEqual(['solomon', 'nehemiah', undefined]);
    for (const path of ['/nb/tidslinje', '/nb/tidslinje/vandring']) expect(await html(path), path).toContain('href="/nb/jerusalem"');
    expect(await html('/nb/rom-for-rom/tempelet')).toContain('href="/nb/jerusalem#herod"');
  });
});

describe('the handle, in a real browser', () => {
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

  const until = async (what: string, is: () => Promise<unknown>) => {
    for (const end = Date.now() + 15_000; Date.now() < end; await Bun.sleep(40)) if (await is()) return;
    throw new Error(`never: ${what}`);
  };
  const go = async (path: string) => {
    await page.navigate('about:blank');
    await page.navigate(`${server.url.origin}${path}`);
    await until(`${path} ready`, () => page.evaluate(() => Boolean(document.querySelector('.jeru.is-ready'))));
  };
  const state = () => page.evaluate(() => {
    const handle = document.querySelector<HTMLInputElement>('.jeru-track input')!;
    const [here] = [...document.querySelectorAll<HTMLElement>('.jeru-times > li')].filter((li) => li.checkVisibility({ visibilityProperty: true }));
    return { here: here!.id, value: Number(handle.value), says: handle.getAttribute('aria-valuetext')!, year: document.querySelector('.jeru-year')!.textContent! };
  });
  const restsAt = (id: string) => until(`at ${id}`, async () => { const s = await state(); return s.here === id && Math.abs(s.value - at[id]!) < 0.006; });
  /** A key goes to what has the focus. */
  const press = (key: string) => page.evaluate((key: string) => { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); }, key);

  test('an address leads to the picture, and not to the place in the list', async () => {
    await page.setViewport({ width: 390, height: 760 });
    for (const id of ['salem', 'new']) {
      await go(`/nb/jerusalem#${id}`);
      await restsAt(id);
      await Bun.sleep(400);
      expect(`${id}: ${await page.evaluate(() => Math.round(scrollY))}`).toBe(`${id}: 0`);
    }
    await page.evaluate(() => { location.hash = '#herod'; });
    await restsAt('herod');
    expect(await page.evaluate(() => Math.round(scrollY))).toBe(0);
    // The hint about the handle would lie over the year there.
    expect(await page.evaluate(() => document.querySelector('.jeru-how')!.checkVisibility())).toBe(false);
  }, 60_000);

  test('it is pulled through the years, and rests at the nearest time', async () => {
    for (const [width, height] of [[390, 844], [1280, 720]] as const) {
      await page.setViewport({ width, height });
      await go('/nb/jerusalem');
      const first = await page.screenshot();
      // As a hand pulls it: a little at a time, and then lets go.
      for (const value of [0.6, 1.4, 2.2, 3.3]) {
        await page.evaluate((value: number) => { const it = document.querySelector<HTMLInputElement>('.jeru-track input')!; it.value = String(value); it.dispatchEvent(new Event('input', { bubbles: true })); }, value);
        await Bun.sleep(60);
      }
      await until('on the way', async () => (await state()).here === 'hezekiah');
      // Between two times the years roll by.
      expect((await state()).year, String(width)).toMatch(/^\d+ f\.Kr\.$/);
      await page.evaluate(() => { document.querySelector('.jeru-track input')!.dispatchEvent(new Event('change', { bubbles: true })); });
      await restsAt('hezekiah');
      const { says, year } = await state();
      expect([says, year]).toEqual(['Hiskias mur, 701 f.Kr.', '701 f.Kr.']);
      await until('an address', () => page.evaluate(() => location.hash === '#hezekiah'));
      expect(Buffer.from(await page.screenshot()).equals(Buffer.from(first))).toBe(false);
    }
  });

  test('the keyboard goes from time to time, to the first and to the last', async () => {
    await page.setViewport({ width: 1280, height: 720 });
    await go('/nb/jerusalem#david');
    await page.evaluate(() => document.querySelector<HTMLInputElement>('.jeru-track input')!.focus());
    for (const [key, id] of [['ArrowRight', 'solomon'], ['ArrowLeft', 'david'], ['End', 'new'], ['ArrowRight', 'new'], ['Home', 'salem'], ['ArrowUp', 'david']] as const) {
      await press(key);
      await restsAt(id);
    }
    // And from anywhere on the page where nothing else wants the arrows.
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await press('ArrowRight');
    await restsAt('solomon');
  });

  test('the buttons go a step, and one who listens hears where', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/jerusalem');
    const click = (what: string) => page.evaluate((what: string) => document.querySelector<HTMLElement>(what)!.click(), what);
    await click('[data-by="1"]');
    await click('[data-by="1"]');
    await restsAt('solomon');
    expect(await page.evaluate(() => document.querySelector('[data-says]')!.textContent)).toStartWith('Salomos tempel, 959 f.Kr.: ');
    await click('[data-play]');
    await until('goes by itself', async () => (await state()).here === 'hezekiah');
    expect(await page.evaluate(() => document.querySelector('[data-play]')!.getAttribute('aria-pressed'))).toBe('true');
    await click('[data-by="-1"]');
    expect(await page.evaluate(() => document.querySelector('[data-play]')!.getAttribute('aria-pressed'))).toBe('false');
  });

  test('the picture has the same height at every time, and the words have room, also with large letters', async () => {
    for (const [width, height, root] of [[320, 568, '16px'], [320, 568, '24px'], [390, 844, '16px'], [390, 844, '24px'], [844, 390, '16px'], [1024, 600, '16px'], [1280, 720, '16px'], [1440, 900, '24px']] as const) {
      await page.setViewport({ width, height });
      for (const lang of ['nb', 'de', 'fr', 'fi']) {
        await go(`/${lang}/jerusalem?root=${root}`);
        const wrong = await page.evaluate(async () => {
          const out = new Set<string>();
          const heights = new Set<number>();
          const box = (el: Element) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
          const meets = (a: DOMRect, b: DOMRect) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5;
          const all = (what: string) => [...document.querySelectorAll<HTMLElement>(what)].filter((el) => el.checkVisibility({ visibilityProperty: true }));
          const handle = document.querySelector<HTMLInputElement>('.jeru-track input')!;
          for (let i = 0; i <= Number(handle.max); i++) {
            handle.value = String(i);
            handle.dispatchEvent(new Event('input', { bubbles: true }));
            for (let n = 0; n < 200 && !document.querySelectorAll('.jeru-times > li')[i]!.classList.contains('is-here'); n++) await new Promise((r) => requestAnimationFrame(r));
            heights.add(document.querySelector('.jeru-hill')!.clientHeight);
            const [card, bar] = ['.jeru-times', '.jeru-time'].map((what) => document.querySelector(what)!.getBoundingClientRect()) as [DOMRect, DOMRect];
            for (const el of all('.jeru-start :is(h1, p, a)')) if (meets(box(el), card) || meets(box(el), bar)) out.add(`${i}: the title`);
            if (meets(card, bar)) out.add(`${i}: the words and the handle`);
            for (const h2 of all('.jeru-times h2')) for (const way of all('.walk-way')) if (meets(box(h2), way.getBoundingClientRect())) out.add(`${i}: the name and the buttons`);
            if (document.documentElement.scrollWidth > innerWidth) out.add(`${i}: too wide`);
          }
          return [...out, ...(heights.size > 1 ? [`heights ${[...heights]}`] : [])];
        });
        expect(wrong, `${lang} ${width}×${height} ${root}`).toEqual([]);
      }
    }
  }, 240_000);

  test('it comes to rest: nothing moves five seconds after the handle has stopped (WCAG 2.2.2)', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/jerusalem#fire');
    const burning = Buffer.from(await page.screenshot());
    await Bun.sleep(700);
    expect(Buffer.from(await page.screenshot()).equals(burning)).toBe(false);
    await Bun.sleep(5600);
    const first = Buffer.from(await page.screenshot());
    await Bun.sleep(600);
    expect(Buffer.from(await page.screenshot()).equals(first)).toBe(true);
  });

  test('without movement the handle goes straight to the next time', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/jerusalem');
    await page.evaluate(() => localStorage.setItem('bible-settings', JSON.stringify({ liveDrawings: false })));
    await go('/nb/jerusalem');
    const seen = await page.evaluate(async () => {
      const handle = document.querySelector<HTMLInputElement>('.jeru-track input')!;
      const values = new Set<number>();
      // The next picture can come at once after the press: here it always does, on a hill that has been at rest.
      await new Promise((r) => setTimeout(r, 400));
      const ask = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (then) => { const asked = performance.now(); return ask(() => then(asked + 0.3)); };
      document.querySelector<HTMLElement>('[data-by="1"]')!.click();
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        values.add(Number(handle.value));
      }
      return [...values];
    });
    expect(seen.filter((value) => value !== 0 && value !== 1)).toEqual([]);
    expect(seen).toContain(1);
    await page.evaluate(() => localStorage.clear());
  });
});
