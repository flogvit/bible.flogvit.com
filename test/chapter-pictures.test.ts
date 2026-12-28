// The pictures of the chapters (docs/claude/farge-og-omslag.md): every chapter has
// one, the thing in it is in the verse it leads to, and the band is no taller for it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getVerses, initBooks } from '../src/lib/bible.ts';
import { bookNameById, booksData } from '../src/lib/books-data.ts';
import { chapterPicture } from '../src/lib/chapter-pictures.ts';
import { coverVerse } from '../src/lib/covers.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { toUrlSlug } from '../src/lib/url-utils.ts';
import { titleLength } from '../src/views/cover.tsx';
import { chosen, words, written } from '../scripts/chapter-pictures.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const all = [...chosen()].flatMap(([book, chapters]) => [...chapters].map(([chapter, it]) => ({ book, chapter, it })));
const thingsIn = (spec: string) => spec.split(/[+^/]/) as [string, ...string[]];

beforeAll(initBooks);

describe('the pictures', () => {
  test('every chapter has one, but for the chapter the cover of the book is drawn from', () => {
    const without = booksData.flatMap((b) => Array.from({ length: b.chapters }, (_, i) => i + 1).filter((ch) => !chapterPicture(b.id, ch)).map((ch) => `${b.id}:${ch}`));
    expect(without).toEqual(booksData.map((b) => `${b.id}:${coverVerse(b.id).chapter}`));
    expect(all.length).toBe(booksData.reduce((n, b) => n + b.chapters, 0));
  });

  test('the page has what is chosen. After a change in chapter-pictures.txt: bun scripts/chapter-pictures.ts', async () => {
    expect(await Bun.file('public/js/chapter-lines.js').text()).toBe(written());
  });

  test('every thing in them is drawn, and nothing is drawn that no chapter has', async () => {
    const drawn = [...(await Bun.file('public/img/things.svg').text()).matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]!);
    const used = new Set(all.flatMap(({ it }) => (it ? thingsIn(it.spec) : [])));
    expect(drawn.toSorted()).toEqual([...used].toSorted());
    expect([...words().keys()].toSorted()).toEqual([...used].toSorted());
  });

  test('no two chapters of a book look the same', () => {
    const seen = new Set<string>();
    const same = all.filter(({ book, it }) => it && seen.size === seen.add(`${book} ${it.spec}`).size);
    expect(same.map(({ book, chapter }) => `${book}:${chapter}`)).toEqual([]);
  });

  // Our own wording changes, and the drawing is of the thing and not of the word: «I will
  // sacrifice» is the altar as well as «offer» was. So the word may stand in the Bible of 1930, which stays as it is.
  test('the thing stands in the verse the picture leads to, and what is around it in the chapter', async () => {
    const say = words();
    const wrong: string[] = [];
    for (const { book, chapter, it } of all) {
      if (!it) continue;
      const [ours, old] = await Promise.all([getVerses(book, chapter, 'osnb'), getVerses(book, chapter, 'dnb30')]);
      const verses = [...ours, ...old];
      const verse = ours.some((v) => v.verse === it.verse) && verses.filter((v) => v.verse === it.verse).map((v) => v.text).join(' / ');
      const [front, ...around] = thingsIn(it.spec);
      if (!verse || (!it.other && !say.get(front)!.test(verse))) wrong.push(`${book}:${chapter} «${front}» is not in verse ${it.verse}: ${verse}`);
      for (const thing of around) if (!verses.some((v) => say.get(thing)!.test(v.text))) wrong.push(`${book}:${chapter} «${thing}» is not in the chapter`);
    }
    expect(wrong).toEqual([]);
  });
});

describe('on the pages', () => {
  test('the picture says which verse it is from and leads there, in every language', async () => {
    for (const locale of LOCALES) {
      const link = /<a class="band-now"[^>]*>/.exec(await html(`/${locale}/1mos/22`))?.[0];
      expect(link, locale).toContain('href="#v13"');
      expect(link, locale).toMatch(/aria-label="[^"]+ 22[,:]13"/);
    }
  });

  test('with another numbering the picture is of the text on the page', async () => {
    const link = (page: string) => /<a class="band-now"[\s\S]*?<\/a>/.exec(page)?.[0].replace(/ (href|aria-label)="[^"]*"/g, '');
    const [ours, theirs] = await Promise.all([html('/nb/joel/4'), html('/nb/joel/3?mapping=english_kj')]);
    expect(link(ours)).toBeDefined();
    expect(link(theirs)).toBe(link(ours));
  });

  test('the first chapter is the book, and the chapter of the cover has the cover: nothing stands in front', async () => {
    for (const path of ['/nb/1mos/1', '/nb/2mos/14']) {
      const page = await html(path);
      expect(page, path).toContain('class="art band-art"');
      expect(page, path).not.toContain('band-now');
    }
  });

  let server: ReturnType<typeof Bun.serve>;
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
  const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
  const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
  /** Until something is so, for five seconds at the most. */
  const UNTIL = 'const until = async (so) => { for (let i = 0; i < 100 && !so(); i++) await new Promise((r) => setTimeout(r, 50)); };';

  test('the band is as tall as without the picture, and the title and the line under it stay off it, in every language', async () => {
    const titles = LOCALES.flatMap((lang) => booksData.map((b) => {
      const title = `${bookNameById(b.id, lang)} ${b.chapters}`;
      return { lang, title, len: titleLength(title) };
    }));
    const out: string[] = [];
    for (const [width, scale] of [[320, 1], [360, 1], [390, 1], [430, 1], [390, 1.5], [768, 1], [1440, 1]] as const) {
      await page.setViewport({ width, height: 780, mobile: width < 800 });
      await go(`/nb/joh/3?root=${scale * 16}px`);
      out.push(...(await run<string[]>(`
        const band = document.querySelector('.band'), h1 = band.querySelector('h1'), now = band.querySelector('.band-now');
        const right = (el) => { const r = document.createRange(); r.selectNodeContents(el); return Math.max(...[...r.getClientRects()].map((q) => q.right)); };
        const wrong = [];
        band.querySelector('p')?.remove();
        const line = document.createElement('p');
        line.textContent = 'David beskriver Kristi lidelse 1000 år før korset';
        for (const under of [false, true]) {
          if (under) h1.after(line);
          for (const { lang, title, len } of ${JSON.stringify(titles)}) {
            document.documentElement.lang = lang;
            band.dataset.len = len;
            h1.textContent = title;
            const height = band.offsetHeight, picture = now.getBoundingClientRect(), edge = picture.left + picture.width * 0.18;
            if (right(h1) > edge || (under && right(line) > edge)) wrong.push(lang + ' «' + title + '» lies on the picture');
            band.classList.remove('has-now');
            now.hidden = true; now.style.display = 'none';
            if (height > band.offsetHeight) wrong.push(lang + ' «' + title + '»: ' + height + ' px, ' + band.offsetHeight + ' without the picture');
            band.classList.add('has-now');
            now.hidden = false; now.style.display = '';
          }
        }
        return wrong.map((w) => '${width} px ${scale}: ' + w);`)));
    }
    expect(out).toEqual([]);
  });

  test('a press on the picture goes to the verse and marks it, and only it', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/1mos/22#v2-3');
    const marked = await run<string[][]>(`${UNTIL}
      const marks = () => [...document.querySelectorAll('.is-jump-target')].map((v) => v.id);
      await until(() => marks().length);
      const before = marks();
      document.querySelector('.band-now').click();
      await until(() => marks().join() === 'v13');
      return [before, marks()];`);
    expect(marked).toEqual([['v2', 'v3'], ['v13']]);
  });

  test('the sheet has the pictures of the book it shows, and fetches them when it opens', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/1mos/22');
    const seen = await run<{ before: number; own: number[]; other: number[]; wide: number }>(`${UNTIL}
      const grid = document.querySelector('[data-picker-grid]'), sheet = document.getElementById('rd-picker');
      const fetched = () => performance.getEntriesByType('resource').filter((e) => /chapter-lines|things\\.svg/.test(e.name)).length;
      const count = () => [grid.querySelectorAll('a').length, grid.querySelectorAll('a > svg').length];
      const before = fetched();
      sheet.showPopover();
      await until(() => count()[1]);
      const own = count();
      sheet.querySelector('[data-picker-slug="sal"]').click();
      await until(() => count()[1] === 150);
      return { before, own, other: count(), wide: grid.scrollWidth - grid.clientWidth };`);
    expect(seen).toEqual({ before: 0, own: [50, 50], other: [150, 150], wide: 0 });
  });

  test('a book that is opened on the front page shows its chapters, on a phone and on a wide screen', async () => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900, mobile: false }]) {
      await page.setViewport(viewport);
      await go('/nb/');
      const seen = await run<{ pictures: number; small: number }>(`${UNTIL}
        const book = document.querySelector('.home-book[data-book-id="1"]');
        book.querySelector('summary').click();
        const links = [...book.querySelectorAll('.home-chapters a')];
        await until(() => links.every((a) => a.querySelector('svg')));
        return { pictures: links.filter((a) => a.querySelector('svg')).length, small: links.filter((a) => a.offsetWidth < 44 || a.offsetHeight < 44).length };`);
      expect(seen).toEqual({ pictures: 50, small: 0 });
    }
  });

  test('the way back to where the reader stopped has the cover and the chapter, behind the words', async () => {
    // The books with ø or å in the address, and Romans, whose cover reaches far to the left.
    const books = booksData.filter((b) => b.id === 45 || /[^a-z0-9]/.test(toUrlSlug(b.short_name)));
    expect(books.length).toBeGreaterThan(1);
    const wrong: string[] = [];
    for (const [link, viewport] of [['#home-free a', { width: 390, height: 844 }], ['#home-continue', { width: 1440, height: 900, mobile: false }]] as const) {
      await page.setViewport(viewport);
      for (const b of books) {
        const place = { bookSlug: toUrlSlug(b.short_name), bookName: b.name_no, chapter: [2, 3].find((n) => chapterPicture(b.id, n)), verse: 1 };
        await go('/nb/');
        // The place is kept with plus only (plus.js); fv-auth=2 is how the server says so.
        await run(`document.cookie = 'fv-auth=2; path=/'; localStorage.setItem('bible-reading-position', ${JSON.stringify(JSON.stringify(place))});`);
        await go('/nb/');
        const seen = await run<{ drawings: number; covered: number }>(`${UNTIL}
          const a = document.querySelector('${link}'), points = [];
          await until(() => a.querySelector('.is-front'));
          a.scrollIntoView({ block: 'center' });
          const text = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), range = document.createRange();
          while (text.nextNode()) {
            range.selectNodeContents(text.currentNode);
            const box = range.getBoundingClientRect();
            for (let i = 1; i < 10; i++) points.push(document.elementFromPoint(box.left + (box.width * i) / 10, box.top + box.height / 2));
          }
          localStorage.removeItem('bible-reading-position');
          document.cookie = 'fv-auth=; path=/; max-age=0';
          return { drawings: a.querySelectorAll('svg').length, covered: points.filter((el) => !el || el.closest('svg')).length };`);
        if (seen.drawings !== 2 || seen.covered) wrong.push(`${link} ${b.name_no}: ${JSON.stringify(seen)}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
