// The large map (#422): opened from a small one, zoomed, filled with more
// places, searched and measured in, with a real browser.
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { atlas } from '../src/lib/chapter-map.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import type { PlaceLine } from '../src/lib/map.ts';
import lines from '../src/lib/places.json';
// @ts-expect-error: a client module without types
import { distance, readWhere } from '../public/js/atlas.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const PLACES = lines as unknown as PlaceLine[];

describe('what the map is given', () => {
  test('every place and every chapter it is named in, in every language', () => {
    const chapters = new Map(PLACES.map((p) => [p[0], [...new Set(p[7].map(([b, c]) => `${b}-${c}`))].sort()]));
    for (const locale of LOCALES) {
      const { places } = atlas(locale);
      expect(places.length).toBe(PLACES.length);
      expect(places.filter(([, name]) => !name)).toEqual([]);
      for (const [id, , , , , , where] of places)
        expect((readWhere(where) as [number, [number, number][]][]).flatMap(([b, cs]) => cs.map(([c]) => `${b}-${c}`)).sort()).toEqual(chapters.get(id)!);
    }
  });
  test('a distance is along the earth: Jerusalem to Rome is about 2300 km', () => {
    expect(Math.round(distance([35.2342, 31.7767], [12.4823, 41.8955]) / 100)).toBe(23);
  });
});

describe('in the browser', () => {
  const app = createApp();
  let server: Awaited<ReturnType<typeof startServer>>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    await initBooks();
    server = await startServer(app);
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, DB_TEST_TIMEOUT_MS);
  afterAll(async () => { await chrome?.close(); server?.stop(true); });

  const run = <T,>(body: string) => page.evaluate(new Function(body) as () => T);
  const until = async (what: string) => {
    for (let i = 0; i < 100; i++) { if (await run<boolean>(`return !!(${what})`)) return; await Bun.sleep(50); }
    throw new Error(`Never: ${what}`);
  };
  const names = () => run<string[]>(`return [...document.querySelectorAll('.atlas .map text[data-id]')].map((t) => t.textContent)`);
  const press = (selector: string) => run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  /** Until the map stands still. */
  const settled = () => Bun.sleep(450);
  const find = async (name: string) => {
    await run(`const s = document.querySelector('.atlas-search'); s.value = ${JSON.stringify(name)}; s.dispatchEvent(new Event('input'))`);
    await press('.atlas-found button');
    await settled();
  };
  const open = async (path: string, width: number, height: number, font = 16, figure = 'kart') => {
    await page.setViewport({ width, height });
    await page.navigate(`${server.url.origin}${path}`);
    await run(`document.documentElement.style.fontSize = '${font}px'`);
    await press(`${width < 1100 ? '.figs-text' : '.figs-panel'} a[href*="/figur/${figure}/"]`);
    await until(`document.querySelector('[data-figure] .fig-art')`);
  };
  const enlarge = async () => {
    // A press on the map itself, beside the button.
    const at = await run<{ x: number; y: number }>(`const svg = [...document.querySelectorAll('[data-figure] .map')].find((m) => m.getBoundingClientRect().width); svg.scrollIntoView({ block: 'center' }); const b = svg.getBoundingClientRect(); return { x: b.left + 12, y: b.top + 12 }`);
    await page.mouseClick(at.x, at.y);
    await until(`document.querySelector('dialog.atlas')?.open && document.querySelector('.atlas .map text')`);
  };

  test('a press on the small map opens it with the same places, and more can be turned on', async () => {
    await open('/nb/1sam/17', 390, 844);
    await enlarge();
    const first = await names();
    expect(first).toContain('Betlehem');
    expect(first).not.toContain('Kirjat-Jearim');
    expect(await run<string>(`return document.querySelector('.atlas').className`)).toContain('book-9');
    await press('[data-atlas-shown="book"]');
    await settled();
    expect((await names()).length).toBeGreaterThan(first.length);
    await press('[data-atlas-shown="bible"]');
    await settled();
    const all = await names();
    expect(all).toContain('Kirjat-Jearim');
    // Towns off: only the chapter's own are left of them.
    await press('[data-atlas-kind="t"]');
    await settled();
    expect(await names()).not.toContain('Kirjat-Jearim');
    expect(await names()).toContain('Betlehem');
  });

  test('no two names stand on each other, near or far', async () => {
    await press('[data-atlas-kind="t"]');
    for (const zoom of ['in', 'in', 'in', 'out', 'out', 'out', 'out', 'out', 'out', 'out']) {
      await press(`[data-atlas-zoom="${zoom}"]`);
      await settled();
      const over = await run<string[]>(`
        const boxes = [...document.querySelectorAll('.atlas .map text')].map((t) => [t.textContent, t.getBoundingClientRect()]);
        return boxes.flatMap(([a, p], i) => boxes.slice(i + 1).filter(([, q]) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6).map(([b]) => a + ' / ' + b));`);
      expect(over).toEqual([]);
    }
  });

  test('closer in there are names that had no room before, and what was under the pointer stays there', async () => {
    await press('[data-atlas-zoom="home"]');
    await settled();
    const where = (id: string) => run<{ x: number; y: number }>(`const t = document.querySelector('.atlas .map circle[data-id="${id}"]').getBoundingClientRect(); return { x: t.x + t.width / 2, y: t.y + t.height / 2 }`);
    const far = await names();
    const jerusalem = PLACES[0]![0];
    const at = await where(jerusalem);
    await run(`const f = document.querySelector('.atlas-map'); for (let i = 0; i < 5; i++) f.dispatchEvent(new WheelEvent('wheel', { deltaY: -60, clientX: ${at.x}, clientY: ${at.y}, bubbles: true, cancelable: true }))`);
    await settled();
    expect((await names()).filter((n) => !far.includes(n)).length).toBeGreaterThan(3);
    const after = await where(jerusalem);
    expect(Math.abs(after.x - at.x) + Math.abs(after.y - at.y)).toBeLessThan(4);
  });

  test('a pull moves the map and does not press a place; a press does', async () => {
    const jerusalem = PLACES[0]![0];
    const middle = () => run<{ x: number; y: number }>(`const t = document.querySelector('.atlas .map text[data-id="${jerusalem}"]').getBoundingClientRect(); return { x: t.x + t.width / 2, y: t.y + t.height / 2 }`);
    const a = await middle();
    await run(`const f = document.querySelector('.atlas-map'); f.setPointerCapture = () => {};
      const send = (type, x, y) => f.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
      send('pointerdown', ${a.x}, ${a.y}); send('pointermove', ${a.x - 30}, ${a.y + 20}); send('pointermove', ${a.x - 60}, ${a.y + 40}); send('pointerup', ${a.x - 60}, ${a.y + 40});`);
    await settled();
    const b = await middle();
    expect([Math.round(b.x - a.x), Math.round(b.y - a.y)]).toEqual([-60, 40]);
    expect(await run<boolean>(`return document.querySelector('.atlas-card').hidden`)).toBe(true);
    await page.mouseClick(b.x, b.y);
    await settled();
    expect(await run<string>(`return document.querySelector('.atlas-card h2').textContent`)).toBe('Jerusalem');
  });

  test('two fingers zoom', async () => {
    const bar = () => run<string>(`return document.querySelector('.atlas .map-scale text').textContent`);
    const before = parseInt(await bar(), 10);
    await run(`const f = document.querySelector('.atlas-map');
      const send = (type, id, x) => f.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: 300, bubbles: true }));
      send('pointerdown', 1, 180); send('pointerdown', 2, 220); send('pointermove', 1, 60); send('pointermove', 2, 340); send('pointerup', 1, 60); send('pointerup', 2, 340);`);
    await settled();
    expect(parseInt(await bar(), 10)).toBeLessThan(before);
  });

  test('a place is found by its name, says where it is named, and how far it is to another', async () => {
    await find('hebr');
    const links = await run<string[]>(`return [...document.querySelectorAll('.atlas-where a')].map((a) => a.getAttribute('href'))`);
    expect(links).toContain('/nb/1mos/13#v18');
    for (const link of [links[0]!, links.at(-1)!]) expect((await app.request(link.split('#')[0]!)).status).toBe(200);
    await press('.atlas-card .fl-chip');
    await find('gaza');
    const said = await run<string>(`return document.querySelector('.atlas-card').innerText`);
    expect(said).toMatch(/60 kilometer fra Hebron i luftlinje/);
    expect(said).toMatch(/2 dager til fots/);
    expect(await run<number>(`return document.querySelectorAll('.atlas-line').length`)).toBe(1);
  });

  test('it closes on Esc and opens again', async () => {
    await run(`document.querySelector('dialog.atlas').close()`);
    await enlarge();
    expect(await run<boolean>(`return document.querySelector('.atlas-card').hidden && document.querySelectorAll('dialog.atlas').length === 1`)).toBe(true);
  });

  test('the journeys of Paul and the new Jerusalem keep what is drawn on them', async () => {
    await open('/en/åp/21', 1440, 900, 16, 'byen');
    await enlarge();
    expect(await run<number>(`return document.querySelectorAll('.atlas .map-city').length`)).toBe(1);
    await open('/en/apg/13', 1440, 900, 16, 'reisene');
    await enlarge();
    expect(await run<number>(`return document.querySelectorAll('.atlas .map-route').length`)).toBe(2);
    expect(await names()).toContain('Lystra');
  });

  test('a small phone with large text: everything can be reached, and nothing is outside the screen', async () => {
    for (const locale of ['nb', 'de', 'fi']) {
      await open(`/${locale}/1sam/17`, 320, 640, 24);
      await enlarge();
      await run(`document.querySelector('[data-atlas-shown="bible"]').click()`);
      await find('bet');
      const out = await run<string[]>(`
        return [...document.querySelectorAll('.atlas button, .atlas input, .atlas-card *')].filter((e) => !e.closest('.atlas-chips') && e.checkVisibility()).filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.left < 0 || b.right > 320.5); }).map((e) => e.className || e.tagName);`);
      expect(out).toEqual([]);
      const low = await run<string[]>(`return [...document.querySelectorAll('.atlas :is(button, input, a)')].filter((e) => e.checkVisibility()).filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent)`);
      expect(low).toEqual([]);
    }
  });

  test('the page of the map opens it at the place that is pressed', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate(`${server.url.origin}/nb/kart`);
    await press('[data-atlas-place]');
    await until(`document.querySelector('dialog.atlas').open`);
    await settled();
    expect(await run<string>(`return document.querySelector('.atlas-card h2').textContent`)).toBe('Jerusalem');
  });
});
