// The detail pages (#348): the content first, short on a phone, and nothing
// heavy loaded before the reader asks for it.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { clearPageCache } from '../src/lib/page-cache.ts';
import { passages } from '../src/lib/passages.ts';
import { storyRows } from '../src/lib/study-lists.ts';
import { verseListLabel } from '../src/lib/verse-ref-label.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let music: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;
const before = process.env.MUSIC_INDEX_URL;
let mp3s = 0;

beforeAll(async () => {
  const tag = (slug: string) => [{ slug }];
  music = startServer({
    fetch: (req) => {
      if (!req.url.endsWith('index.json')) {
        mp3s++;
        return new Response('', { status: 404 });
      }
      const songs = Array.from({ length: 9 }, (_, i) => ({
        id: `s${i}`, title: `Song ${i}`, files: { mp3: `s${i}.mp3` }, style: ['folk'],
        tags: { persons: tag('moses'), themes: tag('kjerlighet'), stories: tag('jesus-og-nikodemus') },
      }));
      return Response.json({ songs });
    },
  });
  process.env.MUSIC_INDEX_URL = `${music.url.origin}/index.json`;
  clearPageCache(); // another file may have made the same pages, without songs
  await initBooks();
  server = startServer({ idleTimeout: 60, fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  if (before === undefined) delete process.env.MUSIC_INDEX_URL;
  else process.env.MUSIC_INDEX_URL = before;
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  music?.stop(true);
}, 30_000);

const html = async (path: string) => {
  const res = await app.request(path);
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
const open = async (path: string, width = 390) => {
  await page.setViewport({ width, height: 844 });
  await page.navigate(`${server.url.origin}${path}`);
  await Bun.sleep(300);
};

describe('short, on a phone', () => {
  // The longer text (#457) stands after what is said in short, and a theme begins with its parts.
  for (const [path, screens, longer] of [
    // The opening of round 3 (#393) is a third of a screen on its own.
    // The life and the family have pictures (#409).
    ['/nb/personer/moses', 3.8, '.pe-stories'],
    ['/nb/historier/jesus-og-nikodemus', 4.5, null],
    ['/nb/temaer/kjerlighet', 1.6, '.dt-main'],
    ['/nb/tall/1', 3, null],
  ] as const) {
    test(`${path} is under ${screens} screens${longer ? ' before the longer text' : ''}`, async () => {
      await open(path);
      expect(await page.measure((q) => (q ? document.querySelector(q)!.getBoundingClientRect().top + scrollY : document.documentElement.scrollHeight) / innerHeight, longer)).toBeLessThan(screens);
    });
  }
});

describe('the songs and the topics', () => {
  test('are closed rows after the content, and no player is loaded', async () => {
    for (const path of ['/nb/personer/moses', '/nb/temaer/kjerlighet', '/nb/historier/jesus-og-nikodemus']) {
      await open(path);
      const seen = await page.measure(() => {
        const row = document.querySelector<HTMLDetailsElement>('.dt-songs')!;
        const main = document.querySelector('.dt-main, .pe-life')!;
        return {
          open: row.open,
          count: row.querySelector('.fl-row-end')!.textContent,
          after: Boolean(main.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING),
          players: [...document.querySelectorAll('audio')].filter((a) => a.checkVisibility() || a.networkState === 2).length,
        };
      });
      expect({ path, ...seen }).toEqual({ path, open: false, count: '9', after: true, players: 0 });
    }
    expect(mp3s).toBe(0);
    await page.evaluate(() => document.querySelector<HTMLElement>('.dt-songs summary')!.click());
    expect(await page.evaluate(() => document.querySelector('.dt-songs audio')!.checkVisibility())).toBe(true);
  });

  test('the row of topics says plus, and stands open when the reader has some', async () => {
    await open('/nb/personer/moses');
    const row = () => page.evaluate(() => { const d = document.querySelector<HTMLDetailsElement>('.dt-topic')!; return [d.open, d.querySelector('summary')!.textContent!.trim()]; });
    expect(await row()).toEqual([false, 'Legg til emne plus']);
    // What the reader keeps requires plus (`fv-auth=2`).
    await page.evaluate(() => { document.cookie = 'fv-auth=2; path=/'; localStorage.setItem('bible-topics', JSON.stringify({ topics: [{ id: 'a', name: 'Leder' }], verseTopics: [], itemTopics: [{ itemType: 'person', itemId: 'moses', topicId: 'a' }] })); });
    await open('/nb/personer/moses');
    expect((await row())[0]).toBe(true);
    await page.evaluate(() => { localStorage.clear(); document.cookie = 'fv-auth=; path=/; max-age=0'; });
  });
});

describe('running text', () => {
  test('references that follow on are one passage, and what is not there is no passage', async () => {
    const at = (p: Awaited<ReturnType<typeof passages>>) => p.map((x) => x.verses.map((v) => v.verse));
    expect(at(await passages([{ bookId: 43, chapter: 3, verse: 16 }, { bookId: 43, chapter: 3, verses: [17, 18] }]))).toEqual([[16, 17, 18]]);
    expect(at(await passages([{ bookId: 62, chapter: 4, verses: [8, 16] }, { bookId: 43, chapter: 3, verse: 16 }]))).toEqual([[8, 16], [16]]);
    expect(await passages([{ bookId: 52, chapter: 16, verse: 5 }])).toEqual([]);
    expect(verseListLabel(62, 4, [8, 16], 'nb')).toBe('1 Joh 4,8.16');
    expect(verseListLabel(42, 6, [27, 28, 35], 'en')).toBe('Luke 6:27-28, 35');
  });

  test('a theme has one reference per passage, and a press on a verse opens the sheet', async () => {
    const text = await html('/nb/temaer/kjerlighet');
    expect(text).toContain('>1 Joh 4,7–12</a>');
    expect(text).not.toContain('original-verse');
    await open('/nb/temaer/kjerlighet');
    await page.evaluate(() => document.querySelector<HTMLElement>('.dt-passage .fl-verse-text')!.click());
    expect(await page.evaluate(() => document.querySelector('.fl-sheet-title')!.textContent)).toBe('1 Joh 4,7');
  });

  test('a story that has the same text twice in its references shows it once', async () => {
    const text = await html('/nb/historier/korsfestelsen');
    const numbers = [...text.matchAll(/class="fl-verse" data-verse-ref="([^"]+)"/g)].map((m) => m[1]!);
    expect(numbers.length).toBeGreaterThan(50);
    expect(new Set(numbers).size).toBe(numbers.length);
  });
});

describe('a story', () => {
  test('leads to the one before and the one after, and the ends have one way', async () => {
    const rows = await storyRows();
    const links = (text: string) => [...(/<nav class="fl-list fl-prevnext".*?<\/nav>/s.exec(text)?.[0] ?? '').matchAll(/<a [^>]*?href="([^"]+)"/g)].map((m) => m[1]);
    const at = (i: number) => html(`/en/historier/${rows[i]!.slug}`);
    const path = (i: number) => `/en/historier/${rows[i]!.slug}`;
    expect(links(await at(0))).toEqual([path(1)]);
    expect(links(await at(500))).toEqual([path(499), path(501)]);
    expect(links(await at(rows.length - 1))).toEqual([path(rows.length - 2)]);
  });

  test('Susanna has no text with us, and promises none', async () => {
    const text = await html('/nb/historier/susanna-frikjennes-av-daniel');
    expect(text).not.toContain('dt-story');
    expect(text).not.toContain('fl-verse');
  });
});

describe('a person', () => {
  test('the places are all there, per book and chapter, and lead to a verse', async () => {
    const text = await html('/nb/personer/moses');
    const total = Number(/Nevnt i Bibelen \((\d+)\)/.exec(text)![1]);
    const counts = [...text.matchAll(/aria-label="[^"]+, antall vers: (\d+)"/g)].map((m) => Number(m[1]));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(total);
    expect(text).toContain('href="/nb/2mos/2#v10"');
  });

  test('nobody in the family is under «See also» too', async () => {
    const people = [...(await html('/nb/personer/moses')).matchAll(/class="face" href="([^"]+)"/g)].map((m) => m[1]!);
    expect(people.length).toBeGreaterThan(5);
    expect(new Set(people).size).toBe(people.length);
  });

  test('two columns on a wide screen, one on a phone', async () => {
    const beside = () =>
      page.measure(() => document.querySelector('.dt-aside, .pe-life')!.getBoundingClientRect().left >= document.querySelector('.dt-main, .pe-about')!.getBoundingClientRect().right);
    for (const path of ['/nb/personer/moses', '/nb/temaer/kjerlighet', '/nb/historier/jesus-og-nikodemus', '/nb/tall/7', '/nb/dager/julaften']) {
      await open(path, 1280);
      expect([path, await beside()]).toEqual([path, true]);
      await open(path);
      expect([path, await beside()]).toEqual([path, false]);
    }
  });
});
