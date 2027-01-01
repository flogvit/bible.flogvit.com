// Verses are chosen by dragging over them, and words are taken away from what is copied (#615).
// Real presses in a real browser: what a mouse does between press and release is the whole point.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
// @ts-expect-error — shared client module without types
import { leftOf } from '../public/js/verse-cut.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

describe('what is left when words are taken away', () => {
  const verses = [['a', 'b', 'c'], ['d', 'e'], ['f']];
  const without = (...gone: string[]) => leftOf(verses, (v: number, w: number) => gone.includes(verses[v]![w]!));

  test('all of it, when nothing is', () => {
    expect(without()).toEqual({ text: 'a b c d e f', first: 0, last: 2 });
  });
  test('dots stand for what is gone in the middle, and not at the ends', () => {
    expect(without('a', 'c', 'd', 'f')).toEqual({ text: 'b … e', first: 0, last: 1 });
  });
  test('a verse that is gone at an end is not in the reference', () => {
    expect(without('a', 'b', 'c')).toEqual({ text: 'd e f', first: 1, last: 2 });
  });
  test('nothing is nothing', () => {
    expect(without('a', 'b', 'c', 'd', 'e', 'f')).toEqual({ text: '', first: null, last: null });
  });
});

describe('on the chapter page', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  const send = (type: string, x: number, y: number, more = {}) =>
    chrome.call('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...more }, (page as unknown as { sessionId: string }).sessionId);
  const touch = (type: string, x?: number, y?: number) =>
    chrome.call('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] }, (page as unknown as { sessionId: string }).sessionId);
  type Point = [number, number];
  /** A point in the first line of a verse, `by` from the left of its words. */
  const inVerse = (n: number, by = 60) => page.evaluate((n: number, by: number) => {
    const r = document.querySelector(`#v${n} .verse-text`)!.getClientRects()[0]!;
    return [r.left + by, r.top + r.height / 2] as [number, number];
  }, n, by);
  const word = (i: number) => page.evaluate((i: number) => {
    const b = document.querySelectorAll('.vc-word').item(i < 0 ? document.querySelectorAll('.vc-word').length + i : i);
    b.scrollIntoView({ block: 'nearest' });
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2] as [number, number];
  }, i);
  async function drag([x, y]: Point, [a, b]: Point, { drop = true, modifiers = 0 } = {}) {
    await send('mousePressed', x, y, { modifiers });
    for (let i = 1; i <= 8; i++) await send('mouseMoved', x + ((a - x) * i) / 8, y + ((b - y) * i) / 8, { modifiers });
    if (drop) await send('mouseReleased', a, b, { modifiers });
  }
  const now = () => page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>('[data-verse-panel]')!;
    return {
      open: panel.getClientRects().length > 0,
      marked: [...document.querySelectorAll('.verse.is-open')].map((v) => Number(v.id.slice(1))),
      title: panel.querySelector('[data-verse-title]')!.textContent,
      ref: panel.querySelector('[data-cut-ref]')!.textContent,
      native: getSelection()!.toString(),
    };
  });
  const copied = () => page.evaluate(async () => {
    let text = '';
    navigator.clipboard.writeText = async (s: string) => void (text = s);
    document.querySelector<HTMLElement>('[data-verse-action="copy"]')!.click();
    return text;
  });
  async function open(width = 1280, height = 900, path = '/nb/ef/2') {
    await page.setViewport({ width, height, mobile: width < 800 });
    await page.navigate('about:blank');
    await page.navigate(`${server.url.origin}${path}`);
    await page.evaluate(() => document.querySelector('#v8')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await Bun.sleep(150);
  }

  beforeAll(async () => {
    await initBooks();
    server = startServer({ fetch: withRootSize(createApp().fetch) });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
    await page.emulateFocus();
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
    await closeSql();
  }, 30_000);

  test('a drag marks whole verses while it goes, down and up, and opens the panel with them', async () => {
    await open();
    await drag(await inVerse(8), await inVerse(10), { drop: false });
    expect(await now()).toMatchObject({ open: false, marked: [8, 9, 10], native: '' });
    const [x, y] = await inVerse(9);
    await send('mouseMoved', x, y);
    await send('mouseReleased', x, y);
    expect(await now()).toEqual({ open: true, marked: [8, 9], title: 'Efeserne 2,8–9', ref: '(Ef 2,8–9)', native: '' });
    // Upwards, and instead of what was marked.
    await drag(await inVerse(7), await inVerse(5));
    expect(await now()).toMatchObject({ marked: [5, 6, 7], ref: '(Ef 2,5–7)' });
  });

  test('a press opens one verse as before, a press with shift takes in the verses between', async () => {
    await open();
    await page.mouseClick(...(await inVerse(8)));
    expect(await now()).toMatchObject({ open: true, marked: [8], ref: '(Ef 2,8)' });
    const [x, y] = await inVerse(10);
    await send('mousePressed', x, y, { modifiers: 8 });
    await send('mouseReleased', x, y, { modifiers: 8 });
    expect(await now()).toMatchObject({ marked: [8, 9, 10], ref: '(Ef 2,8–10)', native: '' });
    // A drag inside one verse is that verse, and the click it ends in does not close it.
    await drag(await inVerse(7), await inVerse(7, 160));
    expect(await now()).toMatchObject({ open: true, marked: [7] });
    await page.mouseClick(...(await inVerse(7)));
    expect(await now()).toMatchObject({ open: false, marked: [] });
  });

  test('Escape puts back what was marked, and alt leaves the drag to the browser', async () => {
    await open();
    await page.mouseClick(...(await inVerse(7)));
    const to = await inVerse(10);
    await drag(await inVerse(8), to, { drop: false });
    await page.key('Escape');
    await send('mouseReleased', ...to);
    expect(await now()).toMatchObject({ open: true, marked: [7] });
    await drag(await inVerse(8), await inVerse(8, 200), { modifiers: 1 });
    const after = await now();
    expect(after.native.length).toBeGreaterThan(5);
    expect(after.marked).toEqual([7]);
  });

  test('words that are dragged over are left out of what is copied, and come back', async () => {
    await open();
    await drag(await inVerse(8), await inVerse(9));
    const whole = await copied();
    expect(whole).toMatch(/ \(Ef 2,8–9\)$/);
    const words = whole.replace(/ \([^(]*\)$/, '').split(' ');
    await drag(await word(0), await word(3));
    expect(await copied()).toBe(`${words.slice(4).join(' ')} (Ef 2,8–9)`);
    await page.mouseClick(...(await word(6)));
    expect(await copied()).toBe(`${words.slice(4, 6).join(' ')} … ${words.slice(7).join(' ')} (Ef 2,8–9)`);
    // One more verse is taken with: what was taken away stays away.
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-verse-more]')!.click());
    expect(await copied()).toStartWith(`${words.slice(4, 6).join(' ')} … ${words[7]}`);
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-verse-fewer]')!.click());
    await page.mouseClick(...(await word(6)));
    await drag(await word(3), await word(0));
    expect(await copied()).toBe(whole);
  });

  test('a verse that is taken away is not in the reference, and with no words there is nothing to copy', async () => {
    await open();
    await drag(await inVerse(8), await inVerse(9));
    const first = await page.evaluate(() => document.querySelectorAll('.vc-word[data-v="0"]').length);
    await drag(await word(0), await word(first - 1));
    expect((await now()).ref).toBe('(Ef 2,9)');
    await drag(await word(first), await word(-1));
    expect(await page.evaluate(() => document.querySelector<HTMLButtonElement>('[data-verse-action="copy"]')!.disabled)).toBe(true);
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-cut-all]')!.click());
    expect((await now()).ref).toBe('(Ef 2,8–9)');
  });

  test('the keyboard takes words away, and the arrows do not turn the page', async () => {
    await open();
    await page.mouseClick(...(await inVerse(8)));
    const whole = await copied();
    await page.evaluate(() => document.querySelector<HTMLElement>('.vc-word')!.focus());
    await page.key('ArrowRight');
    await page.evaluate(() => (document.activeElement as HTMLElement).click());
    const [a, , ...rest] = whole.split(' ');
    expect(await copied()).toBe(`${a} … ${rest.join(' ')}`);
    expect(await page.evaluate(() => [location.pathname, document.querySelectorAll('.vc-word[tabindex="0"]').length])).toEqual(['/nb/ef/2', 1]);
  });

  test('copying with the keys takes what is chosen, and a manuscript begins with the words that are left', async () => {
    await open();
    await drag(await inVerse(8), await inVerse(9));
    await drag(await word(0), await word(3));
    const text = await copied();
    expect(await page.evaluate(() => {
      const e = new ClipboardEvent('copy', { clipboardData: new DataTransfer(), bubbles: true, cancelable: true });
      document.body.dispatchEvent(e);
      return e.clipboardData!.getData('text/plain');
    })).toBe(text);
    const href = await page.evaluate(() => document.querySelector<HTMLAnchorElement>('[data-manuscript-new]')!.href);
    await page.navigate(href);
    expect(await page.evaluate(() => document.querySelector<HTMLTextAreaElement>('[data-manuscript-editor] textarea')!.value)).toBe(`> ${text}\n\n`);
  });

  test('in running text the verse under the pointer is the last one, also in the middle of a line', async () => {
    await open();
    await page.evaluate(() => document.documentElement.classList.add('rd-flow'));
    await page.evaluate(() => document.querySelector('#v8')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await Bun.sleep(200);
    await drag(await inVerse(8, 20), await inVerse(9, 20));
    expect(await now()).toMatchObject({ marked: [8, 9], ref: '(Ef 2,8–9)' });
  });

  test('a finger scrolls over the text, and has a handle at each end of what is chosen', async () => {
    for (const [width, height, size] of [[390, 844, 16], [320, 640, 24]] as const) {
      await open(width, height, `/nb/ef/2?root=${size}px`);
      const before = await page.evaluate(() => scrollY);
      const [x, y] = await inVerse(8);
      await page.swipeUp(x, y, 120);
      await Bun.sleep(400);
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(before + 40);
      expect((await now()).marked).toEqual([]);
      await page.evaluate(() => document.querySelector('#v5')!.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.evaluate(() => scrollBy({ top: -120, behavior: 'instant' }));
      await page.tap(...(await inVerse(5)));
      await Bun.sleep(500);
      // A long verse in large text is higher than the room over the sheet, and the reader scrolls.
      const grip = () => page.evaluate(() => {
        const sheet = document.querySelector<HTMLElement>('[data-verse-panel]')!.offsetTop;
        scrollBy({ top: Math.max(0, document.querySelector('.rd-grip.is-end')!.getBoundingClientRect().bottom - sheet + 30), behavior: 'instant' });
        const r = document.querySelector('.rd-grip.is-end')!.getBoundingClientRect();
        const at = document.elementFromPoint(r.left + 15, r.top + 20);
        return { at: [r.left + 15, r.top + 20] as [number, number], size: r.width, right: document.documentElement.scrollWidth, onTop: at?.className };
      });
      const g = await grip();
      expect([g.size, g.onTop, g.right]).toEqual([44, 'rd-grip is-end', width]);
      const [, down] = await inVerse(6);
      await touch('touchStart', ...g.at);
      for (let i = 1; i <= 8; i++) await touch('touchMove', g.at[0], g.at[1] + ((down - g.at[1] + 14) * i) / 8);
      await touch('touchEnd');
      await Bun.sleep(300);
      expect((await now()).marked.slice(0, 2), `${width}`).toEqual([5, 6]);
      expect((await now()).ref).toMatch(/^\(Ef 2,5–/);
    }
  });

  test('there is room for the text and the buttons in every language', async () => {
    for (const locale of LOCALES) {
      await open(320, 640, `/${locale}/ef/2?root=24px`);
      expect(await page.evaluate(() => {
        document.querySelector<HTMLElement>('#v8 .verse-text')!.click();
        document.querySelector<HTMLElement>('.vc-word')!.click();
        const out = [...document.querySelectorAll('.vc, .vc-hint > *, .vc-word')].filter((n) => n.getBoundingClientRect().right > innerWidth + 1);
        return [document.documentElement.scrollWidth, out.map((n) => n.textContent), document.querySelector<HTMLElement>('[data-cut-all]')!.hidden];
      }), locale).toEqual([320, [], false]);
    }
  });
});
