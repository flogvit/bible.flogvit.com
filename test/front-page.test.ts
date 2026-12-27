// The front page (#340): all 66 books on the first screen, and a chapter in two
// presses. Measured in Chrome: what is on the screen, and what a press reaches.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { booksData } from '../src/lib/books-data.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { churchDayPath, comingChurchDays } from '../src/lib/church-year.ts';
import { skyOn } from '../src/lib/sky.ts';
import { readingPlace } from '../src/lib/reading-text-enrich.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const PHONE = { width: 390, height: 844 };
const WIDE = { width: 1440, height: 900, mobile: false };

let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  server = startServer({ idleTimeout: 60, fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const url = (path: string) => `${server.url.origin}${path}`;
const html = async (path: string) => (await fetch(url(path))).text();
const run = <T>(body: string) =>
  page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
const MATTHEW = 40;

/** Press book `id` and say what a finger meets on its fifth chapter, without scrolling. */
const pressBook = (id: number) => `
  const book = document.querySelector('.home-book[data-book-id="${id}"]');
  const before = book.querySelector('summary').getBoundingClientRect();
  book.querySelector('summary').click();
  await new Promise((r) => setTimeout(r, 200));
  const link = book.querySelectorAll('.home-chapters a')[4];
  const box = link.getBoundingClientRect();
  const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  const after = book.querySelector('summary').getBoundingClientRect();`;

describe('two presses to a chapter', () => {
  for (const [name, viewport] of [['phone', PHONE], ['wide screen', WIDE]] as const) {
    test(`${name}: all 66 books are on the first screen, and Matthew 5 is two presses away without scrolling`, async () => {
      await page.setViewport(viewport);
      await page.navigate(url('/nb/'));
      const seen = await run<number>(`
        return [...document.querySelectorAll('.home-book summary')].filter((s) => {
          const r = s.getBoundingClientRect();
          return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight;
        }).length;`);
      expect(seen).toBe(66);
      const m = await run<{ href: string | null; scrolled: number; moved: number }>(`
        ${pressBook(MATTHEW)}
        return { href: hit?.closest('a')?.getAttribute('href') ?? null, scrolled: scrollY, moved: Math.abs(after.top - before.top) + Math.abs(after.left - before.left) };`);
      expect(m.href).toBe('/nb/matt/5');
      expect(m.scrolled).toBe(0);
      // The open book is lifted a little out of its row, no more.
      expect(m.moved).toBeLessThanOrEqual(5);
    });

    test(`${name}: one book is open at a time, Escape closes it, and no open book reaches past the edge`, async () => {
      await page.setViewport(viewport);
      await page.navigate(url('/nb/'));
      const m = await run<{ open: string[]; wide: number; closed: number }>(`
        const wide = [];
        for (const book of document.querySelectorAll('.home-book')) {
          book.querySelector('summary').click();
          await new Promise((r) => setTimeout(r, 0));
          const r = book.querySelector('.home-chapters').getBoundingClientRect();
          if (r.left < 0 || r.right > document.documentElement.clientWidth) wide.push(book.dataset.name);
        }
        await new Promise((r) => setTimeout(r, 200));
        const open = [...document.querySelectorAll('.home-book[open]')].map((b) => b.dataset.bookId);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return { open, wide: wide.length, closed: document.querySelectorAll('.home-book[open]').length };`);
      expect(m).toEqual({ open: ['66'], wide: 0, closed: 0 });
    });
  }

  test('on a phone the last book is above what Safari shows of the page, in every language', async () => {
    await page.setViewport(PHONE);
    for (const locale of LOCALES) {
      await page.navigate(url(`/${locale}/`));
      const end = await run<number>(`return document.querySelector('.home-book[data-book-id="66"] summary').getBoundingClientRect().bottom;`);
      expect(end, locale).toBeLessThanOrEqual(664);
    }
  });

  test('no name on a spine is cut or runs out of its book, in any language, at 320 px and with large text', async () => {
    const out: string[] = [];
    for (const locale of LOCALES) {
      for (const [width, scale] of [[320, 1], [360, 1], [390, 1], [320, 1.5], [360, 1.5], [390, 1.5]] as const) {
        await page.setViewport({ width, height: 844 });
        await page.navigate(url(`/${locale}/`));
        out.push(...(await run<string[]>(`
          document.documentElement.style.fontSize = '${scale * 100}%';
          await new Promise((r) => setTimeout(r, 50));
          return [...document.querySelectorAll('.home-book summary')]
            .filter((s) => { const a = s.querySelector('.home-book-spine').getBoundingClientRect(), b = s.getBoundingClientRect(); return a.left < b.left || a.right > b.right || a.bottom > b.bottom || b.left < 0 || b.right > document.documentElement.clientWidth; })
            .map((s) => '/${locale}/ ${width} px ${scale}: ' + s.textContent);`)));
      }
    }
    expect(out).toEqual([]);
  });

  test('on a phone no book moves when another is opened, and its chapters lie under the row it stands in', async () => {
    const out: string[] = [];
    for (const locale of LOCALES) {
      for (const [width, scale] of [[320, 1.5], [390, 1]] as const) {
        await page.setViewport({ width, height: 844 });
        await page.navigate(url(`/${locale}/`));
        out.push(...(await run<string[]>(`
          document.documentElement.style.fontSize = '${scale * 100}%';
          await new Promise((r) => setTimeout(r, 50));
          const summaries = [...document.querySelectorAll('.home-book summary')];
          const top = () => summaries.map((s) => [s.offsetLeft, s.offsetTop, s.offsetWidth]);
          const before = top();
          const wrong = [];
          summaries.forEach((summary, i) => {
            summary.click();
            const now = top(), panel = summary.parentElement.querySelector('.home-chapters');
            const height = Math.max(...now.map(([, y], j) => y - before[j][1]));
            // Along the row and above it nothing moves; the rows below give way, all by the same.
            const moved = now.some(([x, y, w], j) => x !== before[j][0] || w !== before[j][2] || y !== before[j][1] + (before[j][1] > before[i][1] ? height : 0));
            const row = summary.getBoundingClientRect().bottom, below = panel.getBoundingClientRect().top;
            if (moved || below < row || below > row + 12) wrong.push('/${locale}/ ${width} px: ' + summary.parentElement.dataset.name);
          });
          return wrong;`)));
      }
    }
    expect(out).toEqual([]);
  });

  test('the spine has the short name where there is one, and else the whole name', async () => {
    const front = await html('/nb/');
    expect(front).toContain('<span class="home-book-spine">Apostlenes gj.</span>');
    expect(front).toContain('<span class="home-book-spine">1. Mosebok</span>');
    expect(await html('/sv/')).toContain('<span class="home-book-spine">1 Mosebok</span>');
  });

  test('every chapter of every book is a link in the page itself, in every language', async () => {
    const chapters = booksData.reduce((n, b) => n + b.chapters, 0);
    for (const locale of LOCALES) {
      const books = (await html(`/${locale}/`)).split('id="home-books"')[1]!.split('class="home-today"')[0]!;
      expect(new Set([...books.matchAll(/<a href="(\/[a-z]+\/[^"/]+\/\d+)"/g)].map((m) => m[1])).size, locale).toBe(chapters);
    }
  });
});

describe('the order of the books', () => {
  test('A–Z puts 1 Samuel under S, keeps all 66, and Bible order comes back', async () => {
    await page.setViewport(WIDE);
    await page.navigate(url('/en/'));
    const m = await run<{ az: string[]; back: string[] }>(`
      const names = () => [...document.querySelectorAll('#home-books .home-book')].map((b) => b.dataset.name);
      document.querySelector('[data-order="alphabetical"]').click();
      const az = names();
      document.querySelector('[data-order="bible"]').click();
      return { az, back: names() };`);
    expect(m.az).toHaveLength(66);
    expect(m.az[0]).toBe('Acts');
    expect(m.az.indexOf('1 Samuel')).toBe(m.az.indexOf('Ruth') + 1);
    expect(m.back[0]).toBe('Genesis');
    expect(m.back.at(-1)).toBe('Revelation');
    expect(m.back).toHaveLength(66);
  });
});

describe('below the books', () => {
  test('the next church day: from the lectionary in Norwegian, from the days of the year elsewhere', async () => {
    for (const locale of ['nb', 'en']) {
      const [next] = await comingChurchDays(undefined, locale);
      // «St. Stephen's Day»: the page writes the apostrophe as an entity (#379).
      const front = (await html(`/${locale}/`)).replaceAll('&#39;', "'");
      expect(front).toContain(`<a href="/${locale}${churchDayPath(next!)}">`);
      expect(front).toContain(next!.name);
    }
    const [next] = await comingChurchDays(undefined, 'nb');
    expect(next!.readings.length).toBeGreaterThan(0);
  });

  test('with plus, where the reader stopped stands after the last book, and only when there is a place', async () => {
    await page.setViewport(PHONE);
    await page.navigate(url('/nb/'));
    const without = await run<number>(`return document.querySelectorAll('#home-free a').length;`);
    // The place is kept with plus only (plus.js); fv-auth=2 is how the server says so.
    await run(`document.cookie = 'fv-auth=2; path=/'; localStorage.setItem('bible-reading-position', JSON.stringify({ bookSlug: 'joh', bookName: 'Johannes', chapter: 3, verse: 16 }));`);
    await page.navigate(url('/nb/'));
    const m = await run<{ text: string; href: string; beside: boolean; marked: string; random: string }>(`
      const a = document.querySelector('#home-free a');
      localStorage.removeItem('bible-reading-position');
      document.cookie = 'fv-auth=; path=/; max-age=0';
      return { text: a.textContent.trim(), href: a.getAttribute('href'), beside: a.getBoundingClientRect().top === document.querySelector('.home-book[data-book-id="66"] summary').getBoundingClientRect().top, marked: document.querySelector('.home-book.is-known').dataset.bookId, random: getComputedStyle(document.querySelector('#home-free button')).display };`);
    expect(without).toBe(0);
    expect(m).toEqual({ text: 'FortsettJohannes 3', href: '/nb/joh/3#v16', beside: true, marked: '43', random: 'none' });
  });
});

test('a reading is named in the numbering of our own text, and in several places it is read on the page of the day', () => {
  const r = (chapter: number, verse_start: number, verse_end: number | null, book_id = 23) => ({ book_id, chapter, verse_start, verse_end, part_start: null, part_end: null });
  // Isa 9:1-2 in the numbering it is stored in is 8:23-9:1 with us.
  expect(readingPlace([r(9, 1, 2), r(9, 6, 7)])).toEqual({ label: 'Isa 8:23-9:1; 9:5-6', span: null });
  expect(readingPlace([r(2, 1, 20, 42)])).toEqual({ label: 'Luke 2:1-20', span: { chapter: 2, from: 1, to: 20 } });
});

describe('on a wide screen the book pointed at shows itself', () => {
  const point = (id: number, type: string) => `document.querySelector('.home-book[data-book-id="${id}"] summary').dispatchEvent(new PointerEvent('${type}', { pointerType: 'mouse' }));`;
  const open = `[...document.querySelectorAll('.home-book[open]')].map((b) => b.dataset.bookId).join()`;

  test('pointing opens it and leaving closes it; a press keeps it open', async () => {
    await page.setViewport(WIDE);
    await page.navigate(url('/nb/'));
    const m = await run<string[]>(`
      const seen = [];
      const wait = (condition) => new Promise((done) => { const t0 = Date.now(); const id = setInterval(() => { if (condition() || Date.now() - t0 > 5000) { clearInterval(id); done(); } }, 20); });
      ${point(32, 'pointerenter')}
      await wait(() => ${open} === '32');
      seen.push(${open});
      document.querySelector('.home-book[data-book-id="32"]').dispatchEvent(new PointerEvent('pointerleave'));
      await wait(() => ${open} === '');
      seen.push(${open});
      ${point(43, 'pointerenter')}
      await wait(() => ${open} === '43');
      document.querySelector('.home-book[data-book-id="43"] summary').click();
      document.querySelector('.home-book[data-book-id="43"]').dispatchEvent(new PointerEvent('pointerleave'));
      ${point(1, 'pointerenter')}
      await new Promise((r) => setTimeout(r, 600));
      seen.push(${open});
      return seen;`);
    expect(m).toEqual(['32', '', '43']);
  });
});

describe('the sky', () => {
  const on = async (date: string) => skyOn(date, await comingChurchDays(date, 'en'));

  test('a day of the church year goes before the clock, an ordinary day follows it', async () => {
    expect(await on('2026-12-24')).toEqual({ drawing: 'sky-star', light: 'night', star: true, fixed: true });
    expect(await on('2027-03-26')).toMatchObject({ drawing: 'sky-good-friday', light: 'good-friday', fixed: true });
    expect(await on('2027-03-28')).toMatchObject({ drawing: 'sky-easter', light: 'easter', fixed: true });
    expect(await on('2027-10-03')).toMatchObject({ drawing: 'sky-harvest', light: 'harvest', fixed: true });
    expect(await on('2027-02-09')).toEqual({ drawing: 'sky', light: 'day', star: false, fixed: false });
  });

  test('every drawing it can ask for is in the file', async () => {
    const file = await Bun.file('public/img/sky.svg').text();
    for (let day = Date.parse('2026-12-01'); day < Date.parse('2027-12-01'); day += 86_400_000) {
      const { drawing, star } = await on(new Date(day).toISOString().slice(0, 10));
      for (const id of [drawing, star ? 'sky-tall-star' : 'sky-tall']) expect(file).toContain(`id="${id}"`);
    }
  });

  test('the light of an ordinary day is set from the reader’s clock before the sky is drawn', async () => {
    await page.setViewport(PHONE);
    await page.navigate(url('/nb/'));
    const m = await run<{ light: string; hour: number; fixed: boolean }>(`
      const sky = document.querySelector('.sky');
      return { light: sky.dataset.light, hour: new Date().getHours(), fixed: !sky.querySelector('script') };`);
    const h = m.hour;
    if (!m.fixed) expect(m.light).toBe(h < 5 || h > 20 ? 'night' : h < 9 ? 'morning' : h < 17 ? 'day' : 'evening');
  });

  test('the date has the colour of the sky it stands on, whatever the light', async () => {
    await page.setViewport(PHONE);
    await page.navigate(url('/nb/'));
    const wrong = await run<string[]>(`
      const sky = document.querySelector('.sky'), date = sky.querySelector('h2');
      return ['morning', 'day', 'evening', 'night', 'advent', 'good-friday', 'easter', 'pentecost', 'harvest'].filter((light) => {
        sky.dataset.light = light;
        return getComputedStyle(date).color !== getComputedStyle(sky).color;
      });`);
    expect(wrong).toEqual([]);
  });
});
