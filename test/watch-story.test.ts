// «Watch the story» (docs/claude/vandring.md): what the walk through time tells, on the page of a
// story and in the chapter it is from. The verses say which stories belong to a page
// (src/lib/tale-links.ts), so a new one is measured here without a line about it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { booksData, getBookInfoById } from '../src/lib/books-data.ts';
import { storyRows } from '../src/lib/study-lists.ts';
import { CHAPTERS_WITH_TALES, talesInChapter, talesOf } from '../src/lib/tale-links.ts';
import { toUrlSlug } from '../src/lib/url-utils.ts';
import { BESIDE, bookOf, STOPS } from '../src/lib/walk.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => {
  const res = await app.request(encodeURI(path));
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
const chapters = [...CHAPTERS_WITH_TALES].map((key) => key.split('.').map(Number) as [number, number]);
const pathOf = ([book, chapter]: [number, number]) => `/nb/${toUrlSlug(getBookInfoById(book)!.short_name)}/${chapter}`;
/** The stories a page has folded up, by the files they are told from. */
const folded = (page: string) => [...page.matchAll(/data-drawings="\/img\/tales\/([a-z0-9-]+)\.svg\?v=/g)].map((m) => m[1]!);

beforeAll(initBooks);

describe('which stories a page has', () => {
  const luke15 = (startVerse: number, endVerse: number) => [{ bookId: 42, startChapter: 15, startVerse, endChapter: 15, endVerse }];

  test('those its own verses tell, in the order of the walk', () => {
    expect(talesOf(luke15(11, 32)).map(({ id }) => id)).toEqual(['prodigal-son']);
    // The lost sheep is in the same chapter, and is another story.
    expect(talesOf(luke15(1, 7)).map(({ id }) => id)).toEqual(['lost-sheep']);
    expect(talesOf([{ bookId: 1, startChapter: 1, startVerse: 1, endChapter: 2, endVerse: 3 }]).map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7].map((day) => `day-${day}`));
  });

  test('one that several books have is told with the verses of the book the reader is in', () => {
    const several = [...STOPS, ...BESIDE].filter(({ tellings }) => tellings.length > 1);
    expect(several.length).toBeGreaterThan(5);
    for (const { id, tellings } of several) {
      for (const told of tellings) {
        const book = bookOf(told)!;
        const { chapter } = told.find((place) => place?.book === book)!;
        expect([id, book, talesInChapter(book, chapter).find((stop) => stop.id === id)?.told]).toEqual([id, book, told]);
      }
    }
  });

  test('every story that is told from the Bible is in a chapter', () => {
    const inChapters = new Set(chapters.flatMap(([book, chapter]) => talesInChapter(book, chapter).map(({ id }) => id)));
    expect([...STOPS, ...BESIDE].filter(({ id, told }) => told.some(Boolean) && !inChapters.has(id)).map(({ id }) => id)).toEqual([]);
  });

  test('the chapter has them, and the files they are told from are there', async () => {
    // The chapters with more than one, and every tenth of the others.
    const some = chapters.filter((at, i) => talesInChapter(...at).length > 1 || i % 10 === 0);
    expect(some.length).toBeGreaterThan(15);
    for (const at of some) {
      const page = await html(pathOf(at));
      expect([pathOf(at), folded(page)]).toEqual([pathOf(at), talesInChapter(...at).map(({ id }) => id)]);
      // One beside the faces, and one in the band for a wide screen.
      expect(page.match(/<a [^>]*\bdata-watch\b(?!-)[^>]*>/g)?.length, pathOf(at)).toBe(2);
      for (const [address] of page.matchAll(/(?<=data-(?:tale|drawings|css)=")[^"]+/g)) expect(`${address} ${(await app.request(address)).status}`).toBe(`${address} 200`);
    }
  });

  test('a page with no story carries nothing of it', async () => {
    const book = booksData.find(({ id }) => !CHAPTERS_WITH_TALES.has(`${id}.1`))!;
    const story = (await storyRows()).find(({ told, ref }) => ref && !told)!;
    for (const path of [pathOf([book.id, 1]), `/nb/historier/${story.slug}`]) expect(await html(path), path).not.toMatch(/watch-story|data-watch/);
  });

  test('a list marks those that can be watched, and the page of each of them has the way in', async () => {
    const list = await html('/nb/historier/kategori/kan-ses');
    const paths = [...list.matchAll(/href="(\/nb\/historier\/[^"#]+)#se"/g)].map((m) => m[1]!);
    expect(paths.length).toBeGreaterThan(100);
    for (const path of paths.filter((_, i) => i % 15 === 0)) expect(await html(path), path).toContain('id="se"');
    // In the other lists the mark says it, and the picture leads to the page itself.
    expect(await html('/nb/historier')).toMatch(/class="watch-mark"/);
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
  const go = async (path: string, width = 390, height = 844) => {
    await page.setViewport({ width, height });
    await page.navigate('about:blank');
    await page.navigate(`${server.url.origin}${path}`);
  };
  /** A press of the mouse in the middle of it, where a reader has one. */
  const click = async (selector: string) => {
    const [x, y] = await page.evaluate((s) => { const r = document.querySelector(s)!.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const; }, selector);
    await page.mouseClick(x, y);
  };
  const press = (selector: string) => page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(s)].find((el) => el.checkVisibility())!.click(), selector);
  const now = () =>
    page.evaluate(() => {
      const box = document.querySelector('dialog.watch-window');
      const here = box?.querySelector('.is-here');
      return {
        open: Boolean(box),
        told: Boolean(box?.querySelector('.walk.is-telling')),
        story: here?.getAttribute('data-drawings')?.match(/([a-z0-9-]+)\.svg/)?.[1] ?? null,
        beat: here?.querySelector('.is-said .walk-ref')?.getAttribute('href') ?? null,
        path: location.pathname + location.hash,
        down: Math.round(scrollY),
        back: document.activeElement?.hasAttribute('data-watch') ?? false,
      };
    });
  const until = async (what: (is: Awaited<ReturnType<typeof now>>) => boolean, most = 9000) => {
    const from = Date.now();
    let is = await now();
    while (!what(is) && Date.now() - from < most) {
      await Bun.sleep(60);
      is = await now();
    }
    return is;
  };
  const fetched = () => page.evaluate(() => performance.getEntriesByType('resource').map((r) => new URL(r.name).pathname).filter((path) => /\/walk|\/tales\//.test(path)));

  test('nothing of it is fetched before the reader asks, and then it is told at once', async () => {
    await go('/nb/historier/den-fortapte-sonn');
    await Bun.sleep(300);
    expect(await fetched()).toEqual([]);
    await press('[data-watch]');
    expect(await until((is) => is.told && is.beat !== null)).toMatchObject({ open: true, told: true, story: 'prodigal-son', beat: '/nb/luk/15#v12' });
    expect(await fetched()).toContain('/js/tales/prodigal-son.js');
  });

  test('it is as large as the screen, and what the reader presses is clear of everything else', async () => {
    // A chapter with several stories, and a page about one of them.
    for (const [path, name] of [['/de/luk/15', '.walk-periods > summary'], ['/de/historier/den-fortapte-sonn', '.is-here > .watch-title']] as const) for (const [width, height, root] of [[320, 568, ''], [390, 844, '?root=24px'], [844, 390, ''], [820, 1180, ''], [1280, 720, '']] as const) {
      await go(`${path}${root}`, width, height);
      await press('[data-watch]');
      await until((is) => is.told && is.beat !== null);
      await Bun.sleep(1400);
      const seen = await page.evaluate((name) => {
        const box = document.querySelector('dialog.watch-window')!;
        const all = [name, '.watch-close', '.is-here .is-said .walk-ref', '.walk-ways'].map((s) => ({ s, r: box.querySelector(s)!.getBoundingClientRect() }));
        const over = (a: DOMRect, b: DOMRect) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
        return {
          size: [box.getBoundingClientRect().width, box.getBoundingClientRect().height],
          outside: all.filter(({ r }) => r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight).map(({ s }) => s),
          together: all.flatMap((a, i) => all.slice(i + 1).filter((b) => over(a.r, b.r)).map((b) => `${a.s} ${b.s}`)),
        };
      }, name);
      expect(seen, `${path} ${width}×${height} ${root}`).toEqual({ size: [width, height], outside: [], together: [] });
    }
  });

  test('the keys turn its pages and not those of the book, and it closes where it was opened', async () => {
    const [{ told }] = talesInChapter(42, 15) as [(typeof STOPS)[number]];
    await go('/nb/luk/15');
    await page.evaluate(() => scrollTo(0, 60));
    await press('[data-watch]');
    await until((is) => is.told && is.beat !== null);
    await page.key('ArrowRight');
    await page.key('ArrowRight');
    const on = `/nb/luk/15#v${told[2]!.from}`;
    expect(await until((is) => is.beat === on)).toMatchObject({ beat: on, path: '/nb/luk/15' });
    await page.key('Escape');
    expect(await until((is) => !is.open)).toMatchObject({ open: false, path: '/nb/luk/15', down: 60, back: true });
  });

  test('its verse leads to the verse on the page, in a chapter and in a story', async () => {
    for (const path of ['/nb/luk/15', '/nb/historier/den-fortapte-sonn']) {
      await go(path);
      await press('[data-watch]');
      await until((is) => is.told && is.beat !== null);
      await press('.watch-window .is-said .walk-ref');
      expect(await until((is) => !is.open && is.down > 100)).toMatchObject({ open: false });
      await Bun.sleep(900);
      const top = await page.evaluate((v) => (document.querySelector(`#v${v}`) ?? document.querySelector('[data-verse-ref="Luk 15,12"]'))!.getBoundingClientRect().top / innerHeight, talesInChapter(42, 15)[0]!.told[0]!.from);
      expect([path, top > 0 && top < 0.8]).toEqual([path, true]);
    }
  });

  test('several are told one after the other, back as well, and after the last one it closes by itself', async () => {
    const stories = talesInChapter(42, 2).map(({ id }) => id);
    expect(stories.length).toBeGreaterThan(1);
    await go('/nb/luk/2');
    await press('[data-watch]');
    await until((is) => is.told && is.story === stories[0]);
    const on = async (what: (is: Awaited<ReturnType<typeof now>>) => boolean) => {
      for (let i = 0; i < 90 && !what(await now()); i++) {
        if ((await now()).told) await press('.watch-window [data-walk-by="1"]');
        await Bun.sleep(150);
      }
      return now();
    };
    expect(await on((is) => is.told && is.story === stories[1])).toMatchObject({ told: true, story: stories[1] });
    await press('.watch-window [data-walk-by="-1"]');
    expect(await until((is) => is.told && is.story === stories[0])).toMatchObject({ told: true, story: stories[0] });
    expect(await on((is) => !is.open)).toMatchObject({ open: false, back: true });
  });

  test('the reader chooses one of several: the story waits while the list is open, and a press beside it only puts it away', async () => {
    const stories = talesInChapter(40, 13).map(({ id }) => id);
    expect(stories.length).toBeGreaterThan(2);
    for (const [width, height, root] of [[320, 568, '?root=24px'], [1280, 720, '']] as const) {
      await go(`/nb/matt/13${root}`, width, height);
      await press('[data-watch]');
      await until((is) => is.told && is.beat !== null);
      // The window is as large as the screen.
      await Bun.sleep(700);
      const list = () => page.evaluate(() => {
        const box = document.querySelector('.watch-window .walk-periods')!;
        const all = [...box.querySelectorAll('[data-walk-to]')];
        const r = box.querySelector('ol')!.getBoundingClientRect();
        return {
          open: box.hasAttribute('open'), held: Boolean(document.querySelector('.watch-window .is-held')), now: all.findIndex((el) => el.hasAttribute('aria-current')), n: all.length,
          name: box.querySelector('[data-walk-now]')!.textContent === all.find((el) => el.hasAttribute('aria-current'))!.textContent,
          within: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, high: Math.min(...all.map((el) => el.getBoundingClientRect().height)) >= 44,
        };
      });
      const open = { open: true, held: true, now: 0, n: stories.length, name: true, within: true, high: true };
      await click('.watch-window .walk-periods > summary');
      await Bun.sleep(150);
      expect(await list()).toEqual(open);
      // The list goes before the window does.
      await page.key('Escape');
      await Bun.sleep(150);
      expect(await list()).toMatchObject({ open: false, held: false });
      expect(await now()).toMatchObject({ open: true, told: true, story: stories[0] });
      // A press on the picture puts it away as well, and turns no page.
      await click('.watch-window .walk-periods > summary');
      await Bun.sleep(150);
      const { beat } = await now();
      await page.mouseClick(width - 40, await page.evaluate(() => document.querySelector('.watch-window .walk-periods ol')!.getBoundingClientRect().bottom + 14));
      await Bun.sleep(150);
      expect([await list(), (await now()).beat]).toMatchObject([{ open: false, held: false }, beat]);
      await press(`.watch-window .walk-periods > summary`);
      await press(`.watch-window [data-walk-to="${stories.length - 1}"]`);
      expect(await until((is) => is.told && is.story === stories.at(-1))).toMatchObject({ told: true, story: stories.at(-1) });
      expect(await list()).toMatchObject({ open: false, held: false, now: stories.length - 1, name: true });
    }
  });

  test('from the list of them it begins when the page does, and never again', async () => {
    await go('/nb/historier/den-fortapte-sonn#se');
    expect(await until((is) => is.told)).toMatchObject({ told: true, path: '/nb/historier/den-fortapte-sonn' });
    await press('[data-watch-close]');
    await until((is) => !is.open);
    await page.navigate(`${server.url.origin}/nb/historier/den-fortapte-sonn`);
    await Bun.sleep(700);
    expect(await now()).toMatchObject({ open: false });
  });

  test('in a chapter it takes no room from the text, and stands clear of the name', async () => {
    // The name is the longest there is, and the story in Luke has the longest title.
    for (const path of ['/nb/apg/16', '/nb/luk/10', '/nb/1mos/3', '/de/apg/16']) {
      for (const [width, height, most] of [[390, 844, 11], [1100, 800, 0], [1280, 800, 0]] as const) {
        await go(path, width, height);
        const seen = await page.evaluate(() => {
          const shown = [...document.querySelectorAll<HTMLElement>('[data-watch]')].filter((el) => el.checkVisibility());
          const box = shown[0]!.getBoundingClientRect();
          const words = document.createRange();
          const under = [...document.querySelectorAll('.band h1, .band p:not(.band-watch), .who-row')].filter((el) => {
            words.selectNodeContents(el);
            const r = el.matches('.who-row') ? el.getBoundingClientRect() : words.getBoundingClientRect();
            return r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom;
          }).map((el) => el.className || el.tagName);
          const text = () => document.querySelector('#v1')!.getBoundingClientRect().top;
          const before = text();
          document.querySelector('.watch-picture')!.remove();
          document.querySelector('.band-watch')!.remove();
          document.querySelector('.who')!.classList.remove('has-story');
          return { shown: shown.length, under, moved: Math.round(before - text()) };
        });
        expect(seen, `${path} ${width}`).toMatchObject({ shown: 1, under: [] });
        expect(seen.moved, `${path} ${width}`).toBeLessThanOrEqual(most);
      }
    }
  });

  test('beside the faces no heading is broken inside a word, on the smallest phone with large text', async () => {
    for (const lang of ['nn', 'sv', 'fi', 'de']) {
      await go(`/${lang}/1mos/1?root=24px`, 320, 640);
      const broken = await page.evaluate(() =>
        [...document.querySelectorAll('.has-story .watch-says, .has-story h2')].flatMap((el) => {
          const text = el.firstChild as Text;
          return [...text.data.matchAll(/\S+/g)].filter((word) => {
            const range = document.createRange();
            range.setStart(text, word.index);
            range.setEnd(text, word.index + word[0].length);
            return range.getClientRects().length > 1;
          }).map(([word]) => word);
        }));
      expect([lang, broken]).toEqual([lang, []]);
    }
  });

  test('a reader who wants no movement is not offered any', async () => {
    await page.emulateMedia({ 'prefers-reduced-motion': 'reduce' });
    for (const path of ['/nb/luk/15', '/nb/historier/den-fortapte-sonn', '/nb/historier']) {
      await go(path);
      expect([path, await page.evaluate(() => [...document.querySelectorAll('[data-watch], .watch-mark')].filter((el) => el.checkVisibility()).length)]).toEqual([path, 0]);
    }
    await page.emulateMedia({});
  });
});
