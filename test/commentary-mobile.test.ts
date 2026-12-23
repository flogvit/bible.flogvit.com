// Kommentarene på kapittelsiden (#269, #286), målt i ekte Chrome: SSR-HTML og
// happy-dom har ingen layout-motor og kan verken se bredde, avklipping, hva som
// er åpent eller hvor stor skriften er.
//
// #286: teksten leses i lesevisningen, ikke i et 280 px sidepanel. Vakta måler
//   - TELEFONEN (320 og 390 px, 100 % og 150 % tekst — telefonens
//     tekstskalering, ikke sidezoom, se public/CLAUDE.md, #50): smakebitene i
//     panelet og den åpne lesevisningen, uten sidelengs scroll og uten noe
//     klipt, med originalen lukket;
//   - DESKTOP (1280 px): lesevisningen er så bred som hovedspalten og står over
//     den, i versteksten skriftstørrelse — ellers ville «en smal boks midt på»
//     eller «panelets lille skrift» bestått;
//   - SKROLLINGEN (#293): en lang del (2 Mos 1, «Vers 1–7») er aldri høyere
//     enn vinduet, et ekte musehjul skroller den, og bunnen kan nås — på
//     telefonen og på desktop. Henrys nummererte punkter står på egne linjer;
//   - VEIEN: Tilbake lukker, og et verk leseren har slått av vises ingen steder
//     og åpnes ikke fra en adresse.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { Chrome, type Page } from './chrome-cdp.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const CHAPTER = '/nb/1mos/1';

let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  server = Bun.serve({ port: 0, fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  await closeSql();
}, 30_000);

const run = <T,>(body: string, arg?: unknown) =>
  page.evaluate(new Function('arg', `return (async () => { ${body} })();`) as (a: unknown) => Promise<unknown>, arg) as unknown as Promise<T>;

/** The text is fetched when a part is opened (#337): wait for it, and give it the reader's text size. */
const readerOpen = `for (let i = 0; i < 100 && !document.querySelector('.cm-read[data-current]'); i++) await new Promise((r) => setTimeout(r, 100));`;
const scaleAll = `const enlarge = (els) => {
  const sizes = els.map((el) => parseFloat(getComputedStyle(el).fontSize));
  els.forEach((el, i) => { if (sizes[i]) el.style.fontSize = sizes[i] * scale + 'px'; });
};`;
const settle = `await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));`;

interface Opened {
  error?: string;
  vw: number;
  pageWide: boolean;
  clipped: string[];
  open: boolean;
  shown: number;
  reader: { left: number; right: number; width: number };
  column: { left: number; width: number };
  readerFont: number;
  verseFont: number;
  originalOpen: boolean;
  hash: string;
}

/** Åpner panelet og blokka slik leseren gjør, skalerer teksten, og åpner den andre delen. */
async function openSection(width: number, scale: number): Promise<Opened> {
  await page.setViewport({ width, height: 844, mobile: width < 700 });
  await page.navigate(`http://localhost:${server.port}${CHAPTER}`);
  return run<Opened>(
    `const scale = arg;
    const opener = document.querySelector('.rd-study-button');
    if (opener.getClientRects().length) opener.click();
    const block = document.querySelector('#rd-study [data-block-id="kommentar"]');
    if (!block) return { error: 'no commentary block' };
    block.open = true;
    ${scaleAll}
    if (scale !== 1) enlarge([...document.querySelectorAll('*')]);
    ${settle}
    const teasers = [...block.querySelectorAll('[data-cm-open]')];
    if (teasers.length < 2) return { error: 'fewer than two teasers' };
    const cut = (els) => els
      .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
      .map((el) => el.className + ': ' + (el.textContent || '').slice(0, 40));
    // Opening the reader closes the sheet, so what is in the sheet is measured first.
    const inPanel = cut([...block.querySelectorAll('.cm-teaser, .cm-teaser-label, .cm-teaser-text, .cm-work-title')]);
    teasers[1].click();
    ${readerOpen}
    if (scale !== 1) enlarge([...document.querySelectorAll('[data-cm-parts], [data-cm-parts] *')]);
    ${settle}
    const vw = document.documentElement.clientWidth;
    const reader = document.querySelector('[data-cm-reader]');
    const current = reader.querySelector('.cm-read[data-current]');
    const rr = reader.getBoundingClientRect();
    const cr = document.querySelector('[data-reading-column]').getBoundingClientRect();
    const textEl = current?.querySelector('.cm-read-text .cm-p:not(.cm-heading-only)');
    const clipped = [...inPanel, ...cut(current ? [...current.querySelectorAll('.cm-p, .cm-read-label, .cm-read-work, .cm-work-meta, .cm-original > summary, .cm-read-nav a')] : [])];
    return {
      vw,
      pageWide: document.documentElement.scrollWidth > vw,
      clipped,
      open: reader.open,
      shown: [...reader.querySelectorAll('.cm-read')].filter((p) => p.getBoundingClientRect().height > 0).length,
      reader: { left: rr.left, right: rr.right, width: rr.width },
      column: { left: cr.left, width: cr.width },
      readerFont: textEl ? parseFloat(getComputedStyle(textEl).fontSize) : 0,
      verseFont: parseFloat(getComputedStyle(document.querySelector('.verse-text')).fontSize),
      originalOpen: !!current?.querySelector('details.cm-original[open]'),
      hash: location.hash,
    };`,
    scale,
  );
}

describe('the commentary on a phone', () => {
  for (const width of [320, 390]) {
    for (const scale of [1, 1.5]) {
      test(`${width} px at ${scale * 100} % text: the teasers and the open reader fit, nothing clipped, the original closed`, async () => {
        const m = await openSection(width, scale);
        expect(m.error).toBeUndefined();
        expect(m.open).toBe(true);
        expect(m.shown).toBe(1);
        expect(m.pageWide).toBe(false);
        expect(m.clipped).toEqual([]);
        expect(m.reader.left).toBeGreaterThanOrEqual(0);
        expect(m.reader.right).toBeLessThanOrEqual(m.vw);
        expect(m.originalOpen).toBe(false);
      });
    }
  }
});

test('on a desktop the reader is as wide as the main text column, over it, in the verse text size', async () => {
  const m = await openSection(1280, 1);
  expect(m.error).toBeUndefined();
  expect(m.open).toBe(true);
  expect(m.shown).toBe(1);
  expect(m.hash).toMatch(/^#cm-mhc-/);
  expect(Math.abs(m.reader.width - m.column.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(m.reader.left - m.column.left)).toBeLessThanOrEqual(2);
  expect(m.readerFont).toBe(m.verseFont);
});

interface Scrolled {
  error?: string;
  pageWide: boolean;
  reader: { top: number; bottom: number; x: number; y: number };
  vh: number;
  scrollable: boolean;
  points: { left: number; top: number; bottom: number }[];
  textLeft: number;
}

/** Åpner «Vers 1–7» av 2 Mos 1 slik leseren gjør, med teksten skalert. */
async function openLongSection(width: number, scale: number): Promise<Scrolled> {
  await page.setViewport({ width, height: 844, mobile: width < 700 });
  await page.navigate(`http://localhost:${server.port}/nb/2mos/1`);
  return run<Scrolled>(
    `const scale = arg;
    const opener = document.querySelector('.rd-study-button');
    if (opener.getClientRects().length) opener.click();
    const block = document.querySelector('#rd-study [data-block-id="kommentar"]');
    if (!block) return { error: 'no commentary block' };
    block.open = true;
    ${scaleAll}
    if (scale !== 1) enlarge([...document.querySelectorAll('*')]);
    const teaser = [...block.querySelectorAll('[data-cm-open]')]
      .find((a) => a.querySelector('.cm-teaser-label')?.textContent.trim() === 'Vers 1–7');
    if (!teaser) return { error: 'no teaser «Vers 1–7»' };
    teaser.click();
    ${readerOpen}
    if (scale !== 1) enlarge([...document.querySelectorAll('[data-cm-parts], [data-cm-parts] *')]);
    ${settle}
    const reader = document.querySelector('[data-cm-reader]');
    const rr = reader.getBoundingClientRect();
    const current = reader.querySelector('.cm-read[data-current]');
    const text = current.querySelector('.cm-read-text');
    return {
      pageWide: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      reader: { top: rr.top, bottom: rr.bottom, x: rr.left + rr.width / 2, y: rr.top + rr.height / 2 },
      vh: window.innerHeight,
      scrollable: reader.scrollHeight > reader.clientHeight,
      points: [...current.querySelectorAll('.cm-read-text .cm-point[data-depth="0"]')].map((p) => {
        const r = p.getClientRects()[0];
        return { left: r.left, top: r.top, bottom: r.bottom };
      }),
      textLeft: text.getBoundingClientRect().left,
    };`,
    scale,
  );
}

describe('a long commentary part scrolls inside the reader (#293)', () => {
  const cases: [number, number][] = [[1280, 1], [390, 1], [390, 1.5], [320, 1], [320, 1.5]];
  for (const [width, scale] of cases) {
    test(`${width} px at ${scale * 100} % text: never taller than the window, the wheel scrolls it, the end is reachable`, async () => {
      const m = await openLongSection(width, scale);
      expect(m.error).toBeUndefined();
      expect(m.pageWide).toBe(false);
      expect(m.reader.top).toBeGreaterThanOrEqual(0);
      expect(m.reader.bottom).toBeLessThanOrEqual(m.vh);
      expect(m.scrollable).toBe(true);
      await page.wheel(m.reader.x, m.reader.y, 400);
      await Bun.sleep(300);
      const after = await run<{ scrollTop: number; endVisible: boolean; pageScroll: number }>(
        `const reader = document.querySelector('[data-cm-reader]');
        const scrollTop = reader.scrollTop;
        reader.scrollTop = reader.scrollHeight;
        ${settle}
        const end = reader.querySelector('.cm-read[data-current] .cm-read-nav');
        const r = end.getBoundingClientRect();
        return { scrollTop, endVisible: r.bottom <= window.innerHeight && r.top >= 0, pageScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };`,
      );
      expect(after.scrollTop).toBeGreaterThan(0);
      expect(after.endVisible).toBe(true);
      expect(after.pageScroll).toBeLessThanOrEqual(0);
    });
  }

  for (const [width, scale] of [[390, 1], [390, 1.5], [320, 1.5]] as [number, number][]) {
    test(`${width} px at ${scale * 100} % text: a finger swipe scrolls the reader`, async () => {
      const m = await openLongSection(width, scale);
      expect(m.error).toBeUndefined();
      expect(m.scrollable).toBe(true);
      await page.swipeUp(m.reader.x, m.reader.y + 150, 300);
      await Bun.sleep(500);
      const top = await run<number>(`return document.querySelector('[data-cm-reader]').scrollTop;`);
      expect(top).toBeGreaterThan(50);
    });
  }

  test("Henry's numbered points each start their own line, at the text's left edge", async () => {
    const m = await openLongSection(390, 1);
    expect(m.error).toBeUndefined();
    expect(m.points.length).toBeGreaterThanOrEqual(4);
    for (const [i, p] of m.points.entries()) {
      expect(Math.abs(p.left - m.textLeft)).toBeLessThanOrEqual(1);
      if (i > 0) expect(p.top).toBeGreaterThan(m.points[i - 1]!.bottom);
    }
  });
});

test('Back closes the reader', async () => {
  const m = await openSection(1280, 1);
  expect(m.open).toBe(true);
  const after = await run<{ open: boolean; hash: string }>(
    `history.back();
    await new Promise((r) => setTimeout(r, 300));
    return { open: document.querySelector('[data-cm-reader]').open, hash: location.hash };`,
  );
  expect(after).toEqual({ open: false, hash: '' });
});

test('a work switched off in the settings shows nowhere on the page and does not open from its address', async () => {
  await page.setViewport({ width: 1280, height: 844, mobile: false });
  await page.navigate(`http://localhost:${server.port}${CHAPTER}`);
  const anchor = await run<string>(
    `const a = document.querySelector('#rd-study [data-block-id="kommentar"] [data-cm-open]').hash.slice(1);
    localStorage.setItem('bible-settings', JSON.stringify({ commentaries: { mhc: false } }));
    return a;`,
  );
  // Via about:blank, så adressen med hash er en ny lasting, ikke et hopp i sida.
  await page.navigate('about:blank');
  await page.navigate(`http://localhost:${server.port}${CHAPTER}#${anchor}`);
  const m = await run<{ open: boolean; visible: string[] }>(
    `await new Promise((r) => setTimeout(r, 1500));
    const visible = [...document.querySelectorAll('[data-commentary-work="mhc"], #rd-study [data-block-id="kommentar"]')]
      .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none')
      .map((el) => el.className);
    localStorage.removeItem('bible-settings');
    return { open: document.querySelector('[data-cm-reader]').open, visible };`,
  );
  expect(m.open).toBe(false);
  expect(m.visible).toEqual([]);
});

test('a work switched off is not in the search results either', async () => {
  const search = `http://localhost:${server.port}/nb/sok?q=skapelsen&slag=commentary`;
  await page.setViewport({ width: 1280, height: 844, mobile: false });
  await page.navigate(search);
  const count = () =>
    run<{ cards: number; group: boolean }>(
      `${settle}
      const shown = (el) => el.getClientRects().length > 0;
      const group = document.querySelector('[data-search-type="commentary"]');
      return { cards: [...document.querySelectorAll('[data-commentary-work="mhc"]')].filter(shown).length, group: !!group && shown(group) };`,
    );
  const on = await count();
  expect(on.cards).toBeGreaterThan(0);
  expect(on.group).toBe(true);
  await run(`localStorage.setItem('bible-settings', JSON.stringify({ commentaries: { mhc: false } }));`);
  await page.navigate('about:blank');
  await page.navigate(search);
  const off = await count();
  await run(`localStorage.removeItem('bible-settings');`);
  expect(off).toEqual({ cards: 0, group: false });
});

// #286, runde 2: prod-sjekken fant at et MUSEKLIKK på en smakebit ikke åpnet
// lesevisningen. chrome.js lukket hver åpen <details> på pointerdown, også
// studieblokkene over kommentaren («Sammendrag» er åpen når sida laster), så
// panelet hoppet ~1500 px mellom trykk og slipp og klikket landet et annet sted.
// `el.click()` over sender ingen pointerdown og så det aldri; her trykkes det
// som en mus og som en finger, på koordinatene, med blokkene sida laster med.
interface Pressed {
  error?: string;
  open: boolean;
  hash: string;
  blocksOpenBefore: string[];
  blocksOpenAfter: string[];
}

async function pressTeaser(width: number, how: 'mouse' | 'touch'): Promise<Pressed> {
  await page.setViewport({ width, height: 844, mobile: width < 700 });
  await page.navigate(`http://localhost:${server.port}${CHAPTER}`);
  const target = await run<{ error?: string; x: number; y: number; before: string[] }>(
    `const opener = document.querySelector('.rd-study-button');
    if (opener.getClientRects().length) opener.click();
    const block = document.querySelector('#rd-study [data-block-id="kommentar"]');
    if (!block) return { error: 'no commentary block' };
    // Telefonen åpner blokkene lukket; åpne den over kommentaren, slik leseren gjør.
    document.querySelector('#rd-study [data-block-id="sammendrag"]').open = true;
    block.open = true;
    const before = [...document.querySelectorAll('#rd-study details[open]')].map((b) => b.dataset.blockId);
    const teaser = block.querySelectorAll('[data-cm-open]')[1];
    if (!teaser) return { error: 'fewer than two teasers' };
    teaser.scrollIntoView({ block: 'center' });
    ${settle}
    const r = teaser.getBoundingClientRect();
    return { x: r.left + Math.min(r.width / 2, 40), y: r.top + Math.min(r.height / 2, 10), before };`,
  );
  if (target.error) return { error: target.error, open: false, hash: '', blocksOpenBefore: [], blocksOpenAfter: [] };
  if (how === 'mouse') await page.mouseClick(target.x, target.y);
  else await page.tap(target.x, target.y);
  const after = await run<{ open: boolean; hash: string; after: string[] }>(
    `${readerOpen}
    return {
      open: document.querySelector('[data-cm-reader]').open,
      hash: location.hash,
      after: [...document.querySelectorAll('#rd-study details[open]')].map((b) => b.dataset.blockId),
    };`,
  );
  return { open: after.open, hash: after.hash, blocksOpenBefore: target.before, blocksOpenAfter: after.after };
}

test('a mouse press on a teaser opens the reader with «Sammendrag» open above it, and the blocks stay open', async () => {
  const m = await pressTeaser(1280, 'mouse');
  expect(m.error).toBeUndefined();
  expect(m.blocksOpenBefore).toContain('sammendrag');
  expect(m.open).toBe(true);
  expect(m.hash).toMatch(/^#cm-mhc-/);
  expect(m.blocksOpenAfter).toEqual(m.blocksOpenBefore);
});

test('a finger tap on a teaser opens the reader on a phone with «Sammendrag» open above it', async () => {
  const m = await pressTeaser(390, 'touch');
  expect(m.error).toBeUndefined();
  expect(m.open).toBe(true);
  expect(m.hash).toMatch(/^#cm-mhc-/);
});

test('the header menus still close on a press outside and on Escape; content <details> do not', async () => {
  await page.setViewport({ width: 1280, height: 844, mobile: false });
  await page.navigate(`http://localhost:${server.port}${CHAPTER}`);
  const state = `return {
    menu: document.querySelector('details.fvmenu').open,
    dd: document.querySelector('details.nav-dd').open,
    block: document.querySelector('#rd-study [data-block-id="kommentar"]').open,
  };`;
  const openAll = `document.querySelector('details.fvmenu').open = true;
    document.querySelector('details.nav-dd').open = true;
    document.querySelector('#rd-study [data-block-id="kommentar"]').open = true;
    `;
  const p = await run<{ x: number; y: number }>(
    `${openAll}
    const r = document.querySelector('.verse-text').getBoundingClientRect();
    return { x: r.left + 5, y: r.top + 5 };`,
  );
  await page.mouseClick(p.x, p.y);
  expect(await run<Record<string, boolean>>(state)).toEqual({ menu: false, dd: false, block: true });

  await run(openAll);
  await page.key('Escape');
  expect(await run<Record<string, boolean>>(state)).toEqual({ menu: false, dd: false, block: true });
});
