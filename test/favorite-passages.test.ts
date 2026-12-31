// A favourite can be a passage, and the verse of the day has a heart (#564). The words that
// are kept must say all of what was chosen, and one who has kept a verse before must not lose it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
// @ts-expect-error — shared client module without types
import { isFavorite, pressFavorite, withoutFavorite } from '../public/js/favorites.js';
// @ts-expect-error — shared client module without types
import { collectMine } from '../public/js/mine.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const at = (start: number, end = start) => ({ bookId: 43, chapter: 3, start, end });
const kept = (verse: number, verseEnd?: number) => ({ bookId: 43, chapter: 3, verse, ...(verseEnd && { verseEnd }), addedAt: 1 });

describe('what is kept', () => {
  test('one verse is kept as before, a passage with its last verse', () => {
    expect(pressFavorite([], at(16))[0]).toEqual({ bookId: 43, chapter: 3, verse: 16, addedAt: expect.any(Number) });
    expect(pressFavorite(null, at(16, 17))).toEqual([{ ...kept(16, 17), addedAt: expect.any(Number) }]);
  });
  test('a verse in a passage has a full heart, and a part of the passage has not', () => {
    const all = [kept(16, 18)];
    expect([15, 16, 17, 18, 19].map((n) => isFavorite(all, at(n)))).toEqual([false, true, true, true, false]);
    expect([isFavorite(all, at(16, 17)), isFavorite(all, at(16, 18))]).toEqual([false, true]);
    expect(isFavorite(all, { ...at(16), chapter: 4 })).toBe(false);
  });
  test('the heart is taken off the passage from any verse in it, and nothing else goes', () => {
    expect(pressFavorite([kept(16, 18), kept(20)], at(17))).toEqual([kept(20)]);
  });
  test('there is one for each first verse, as the sync names them', () => {
    expect(pressFavorite([kept(16), kept(3)], at(16, 17))).toMatchObject([kept(3), { verse: 16, verseEnd: 17 }]);
  });
  test('My verses shows the passage as one place, and takes away only that', () => {
    const all = [kept(16, 17), kept(17)];
    expect(collectMine({ favorites: all }, [['joh', 43, 'Johannes']]).places.map((p: { key: string }) => p.key).sort()).toEqual(['43-3-16-17', '43-3-17-17']);
    expect(withoutFavorite(all, at(17))).toEqual([kept(16, 17)]);
  });
});

describe('on the pages', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
  const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
  // The server takes the mark of plus away from one it does not know, so it is set again on the page.
  const PLUS = `document.cookie = 'fv-auth=2; path=/';`;
  const keep = async (favorites: unknown[]) => {
    await go('/nb/om');
    await run(`${PLUS} localStorage.setItem('bible-favorites', ${JSON.stringify(JSON.stringify(favorites))});`);
  };
  const stored = () => run<unknown[]>(`return JSON.parse(localStorage.getItem('bible-favorites') ?? '[]');`);

  beforeAll(async () => {
    await initBooks();
    server = startServer({ fetch: withRootSize(createApp().fetch) });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
    await closeSql();
  }, 30_000);

  /** What the panel says now. */
  const NOW = `const panel = document.querySelector('[data-verse-panel]');
    const shown = (s) => { const n = panel.querySelector(s); return Boolean(n && n.getClientRects().length); };
    const now = () => ({
      title: panel.querySelector('[data-verse-title]').textContent,
      marked: [...document.querySelectorAll('.verse.is-open')].map((v) => v.id),
      heart: panel.querySelector('[data-verse-action="favorite"]').getAttribute('aria-pressed'),
      buttons: ['more', 'fewer'].filter((b) => shown('[data-verse-' + b + ']')),
      about: shown('[data-fetched]') || shown('[data-verse-action="note"]'),
    });
    const press = (s) => panel.querySelector(s).click();`;

  test('the next verses are taken with, kept, copied and left out again', async () => {
    await page.setViewport({ width: 390, height: 844, mobile: true });
    await keep([kept(3)]);
    await go('/nb/joh/3');
    const m = await run<Record<'one' | 'three' | 'two' | 'back' | 'end', { title: string; marked: string[]; heart: string; buttons: string[]; about: boolean }> & { copied: string }>(`${PLUS} ${NOW}
      document.querySelector('#v16 .verse-text').click();
      while (!shown('[data-fetched]')) await new Promise((r) => setTimeout(r, 50));
      const one = now();
      press('[data-verse-more]'); press('[data-verse-more]');
      const three = now();
      press('[data-verse-fewer]');
      ${PLUS} press('[data-verse-action="favorite"]');
      const two = now();
      let copied; navigator.clipboard.writeText = async (text) => { copied = text; };
      press('[data-verse-action="copy"]');
      press('[data-verse-fewer]');
      const back = now();
      document.querySelector('#v36 .verse-text').click();
      const end = now();
      return { one, three, two, back, end, copied };`);
    expect(m.one).toEqual({ title: 'Johannes 3,16', marked: ['v16'], heart: 'false', buttons: ['more'], about: true });
    expect(m.three).toEqual({ title: 'Johannes 3,16–18', marked: ['v16', 'v17', 'v18'], heart: 'false', buttons: ['more', 'fewer'], about: false });
    expect(m.two).toMatchObject({ title: 'Johannes 3,16–17', marked: ['v16', 'v17'], heart: 'true' });
    // Verse 16 is in what is kept.
    expect(m.back).toMatchObject({ title: 'Johannes 3,16', marked: ['v16'], heart: 'true', buttons: ['more'], about: true });
    expect(m.end).toMatchObject({ marked: ['v36'], heart: 'false', buttons: [] });
    expect(m.copied).toMatch(/enbårne[\s\S]*\(Joh(?:annes)? 3,16–17\)$/);
    expect(await stored()).toMatchObject([kept(3), { bookId: 43, chapter: 3, verse: 16, verseEnd: 17 }]);
  });

  test('the verse of the day is kept from the front page, all of it, and let go again', async () => {
    await keep([]);
    await go('/nb');
    const day = await run<number[]>(`return document.getElementById('home-verse').dataset.verses.split('-').map(Number);`);
    const press = `${PLUS} const heart = document.querySelector('.home-heart'); heart.click(); return heart.getAttribute('aria-pressed');`;
    expect(await run<string>(press)).toBe('true');
    const [bookId, chapter, verse, end] = day as [number, number, number, number];
    expect(await stored()).toEqual([{ bookId, chapter, verse, ...(end > verse && { verseEnd: end }), addedAt: expect.any(Number) }]);
    await go('/nb');
    expect(await run<string>(`return document.querySelector('.home-heart').getAttribute('aria-pressed');`)).toBe('true');
    expect(await run<string>(press)).toBe('false');
    expect(await stored()).toEqual([]);
  });

  test('without plus nothing is kept, and the reader is told why', async () => {
    await keep([]);
    await go('/nb');
    expect(await run<unknown>(`document.cookie = 'fv-auth=; path=/; max-age=0'; const heart = document.querySelector('.home-heart'); heart.click();
      return [heart.getAttribute('aria-pressed'), Boolean(document.querySelector('.plus-cta')?.getClientRects().length)];`)).toEqual(['false', true]);
    expect(await stored()).toEqual([]);
  });

  test('there is room for the buttons and the heart on a small phone with larger text, in every language that is long', async () => {
    await page.setViewport({ width: 320, height: 693, mobile: true });
    for (const locale of ['fi', 'fr', 'de', 'es']) {
      await go(`/${locale}?root=24px`);
      expect(await run<number[]>(`return [document.documentElement.scrollWidth, Math.round(Math.min(document.querySelector('.home-heart').getBoundingClientRect().width, 44))];`), locale).toEqual([320, 44]);
      await go(`/${locale}/joh/3?root=24px`);
      expect(await run<unknown[]>(`${NOW} document.querySelector('#v16 .verse-text').click(); press('[data-verse-more]');
        return [document.documentElement.scrollWidth, ...[...panel.querySelectorAll('.rd-choose-one')].filter((b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > 320).map((b) => b.textContent)];`), locale).toEqual([320]);
    }
  });
});
