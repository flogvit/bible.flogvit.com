// The ordinary chapter pages on disk (#332).
//
// On 25 December 2 063 requests were refused in bursts, 1 977 of them for ordinary
// chapters asked for once: there are 9 512 such pages, and the page cache in memory
// holds a few hundred. A page that has been made is now answered from a file, without
// a render place. The app here is a small one that counts its renders; the last
// describe takes the real one.

import { afterAll, afterEach, beforeEach, describe, expect, setDefaultTimeout, setSystemTime, test } from 'bun:test';
import { Hono } from 'hono';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.ts';
import { ChapterPages, fillChapterPages } from '../src/lib/chapter-pages.ts';
import { minneRegnskap } from '../src/lib/minne-regnskap.ts';
import {
  configurePageCache,
  pageCacheStats,
  resetPageCache,
  setChapterPages,
  setContentVersionReader,
  withPageCache,
} from '../src/lib/page-cache.ts';
import { chapterPaths } from '../src/lib/sitemap-paths.ts';
import { filmIndex, resetFilmIndex } from '../src/lib/films.ts';
import { resetSongIndex, songIndex } from '../src/lib/songs.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let dir = '';
let version: string | undefined;
const musicUrl = process.env.MUSIC_INDEX_URL;

beforeEach(() => {
  resetPageCache();
  dir = mkdtempSync(join(tmpdir(), 'chapter-pages-test-'));
  version = '7';
  configurePageCache({ versionCheckMs: 0 });
  setContentVersionReader(async () => version);
  setChapterPages(new ChapterPages(dir));
});
afterEach(async () => {
  setSystemTime();
  process.env.MUSIC_INDEX_URL = musicUrl;
  await resetSongIndex();
  rmSync(dir, { recursive: true, force: true });
});
afterAll(resetPageCache);

/** The app: every page says which render it is. `gate` holds the renders of paths it matches. */
function buildApp() {
  const renders: string[] = [];
  const held: Array<() => void> = [];
  const state = { gate: null as RegExp | null, status: 200 };
  const app = new Hono();
  app.use('*', withPageCache);
  app.get('*', async (c) => {
    renders.push(c.req.path);
    const body = `<html>${c.req.path} render ${renders.length} ${'x'.repeat(5000)}</html>`;
    if (state.gate?.test(c.req.path)) await new Promise<void>((open) => held.push(open));
    return c.html(body, state.status as 200);
  });
  return { app, renders, held, state };
}

const reader = { headers: { cookie: 'fv-prefs=%7B%7D' } };

/** Takes every render place until the function it gives is called. */
async function takeEveryPlace({ app, held, state }: ReturnType<typeof buildApp>) {
  state.gate = /^\/busy/;
  const busy = Array.from({ length: 6 }, (_, i) => app.request(`/busy/${i}`, reader));
  while (held.length < 6) await Bun.sleep(1);
  return async () => {
    held.splice(0).forEach((open) => open());
    await Promise.all(busy);
  };
}

const CHAPTERS = chapterPaths().map(({ path }) => encodeURI(`/es${path}`));

describe('a chapter that has been made takes no render place', () => {
  // The memory cache of these tests holds about twenty of the pages.
  const SMALL = { versionCheckMs: 0, maxTotalBytes: 100_000 };

  test('more chapters than the memory holds, asked for twice, the second time with every place taken', async () => {
    configurePageCache(SMALL);
    const it = buildApp();
    const urls = CHAPTERS.slice(0, 300);
    for (const url of urls) expect((await it.app.request(url)).status).toBe(200);
    const release = await takeEveryPlace(it);
    const before = it.renders.length;

    const again = await Promise.all(urls.map((url) => it.app.request(url)));
    expect(again.filter((r) => r.status !== 200).length).toBe(0);
    expect(await again[7]!.text()).toContain(`${urls[7]} render 8 `);
    expect(again[7]!.headers.get('content-type')).toContain('text/html');
    expect(again[7]!.headers.get('cache-control')).toContain('public');
    expect(again[7]!.headers.get('vary')).toBe('Cookie');
    expect(it.renders.length).toBe(before);
    await release();
  });

  test('the same without the files is refused: the test above measures something', async () => {
    configurePageCache({ ...SMALL, queueWaitMs: 20 });
    setChapterPages(null);
    const it = buildApp();
    const urls = CHAPTERS.slice(0, 300);
    for (const url of urls) await it.app.request(url);
    const release = await takeEveryPlace(it);
    const again = await Promise.all(urls.map((url) => it.app.request(url)));
    expect(again.filter((r) => r.status === 503).length).toBeGreaterThan(200);
    await release();
  });

  test('a sender that has used its allowance still gets it', async () => {
    configurePageCache({ versionCheckMs: 0, senderBurst: 1, senderPerSecond: 0.001 });
    const { app } = buildApp();
    const from = { headers: { 'x-forwarded-for': '10.0.0.1' } };
    expect((await app.request(CHAPTERS[0]!, from)).status).toBe(200);
    expect((await app.request(CHAPTERS[1]!, from)).status).toBe(429);
    expect((await app.request(CHAPTERS[0]!, from)).status).toBe(200);
  });

  test('chapters leave the memory cache to the other pages, and /api/minne counts them', async () => {
    const { app } = buildApp();
    await app.request('/es/bidra');
    for (const url of CHAPTERS.slice(0, 5)) await app.request(url);
    expect(pageCacheStats().entries).toBe(1);
    expect(minneRegnskap().kilder['page-cache/chapterPages']!.oppforinger).toBe(5);
  });
});

describe('an old page is never shown', () => {
  const url = '/nb/joh/3';

  test('a new content version gives the new page', async () => {
    const { app } = buildApp();
    await app.request(url);
    expect(await (await app.request(url)).text()).toContain('render 1 ');
    version = '8';
    expect(await (await app.request(url)).text()).toContain('render 2 ');
    expect(await (await app.request(url)).text()).toContain('render 2 ');
  });

  test('not even when there is no place for making it', async () => {
    configurePageCache({ versionCheckMs: 0, queueWaitMs: 20 });
    const it = buildApp();
    await it.app.request(url);
    const release = await takeEveryPlace(it);
    version = '8';
    expect((await it.app.request(url)).status).toBe(503);
    await release();
  });

  test('a new release (a new process on the same folder) gives the new page', async () => {
    const { app } = buildApp();
    await app.request(url);
    setChapterPages(new ChapterPages(dir));
    expect(await (await app.request(url)).text()).toContain('render 2 ');
  });

  test('a render that began before an import is not kept', async () => {
    const { app, held, state } = buildApp();
    state.gate = /joh/;
    const old = app.request(url);
    while (held.length === 0) await Bun.sleep(1);
    version = '8';
    await app.request('/nb/bidra'); // sees the new version
    held.splice(0).forEach((open) => open());
    expect((await old).status).toBe(200);
    state.gate = null;
    expect(await (await app.request(url)).text()).toContain('render 3 ');
  });

  test('nothing goes to a file while the version is unknown; the memory works as before', async () => {
    version = undefined;
    const { app } = buildApp();
    await app.request(url);
    expect((await app.request(url)).headers.get('x-cache')).toBe('hit');
    expect(pageCacheStats().entries).toBe(1);
    expect(readdirSync(dir)).toEqual([]);
  });
});

describe('a page that is due is made again, and served meanwhile when there is no place', () => {
  const url = '/nb/sal/23';

  test('after a day', async () => {
    const it = buildApp();
    await it.app.request(url);
    setSystemTime(Date.now() + 23 * 3600_000);
    expect(await (await it.app.request(url)).text()).toContain('render 1 ');
    setSystemTime(Date.now() + 2 * 3600_000);
    const release = await takeEveryPlace(it);
    const meanwhile = await it.app.request(url);
    expect(meanwhile.headers.get('x-cache')).toBe('stale');
    expect(await meanwhile.text()).toContain('render 1 ');
    await release();
    expect(await (await it.app.request(url)).text()).toContain('render 8 ');
    expect(await (await it.app.request(url)).text()).toContain('render 8 ');
  });

  test('when its songs are others, also with the same id; the other chapters are left alone', async () => {
    let title = 'The Lord Is My Shepherd';
    const server = startServer({
      fetch: () =>
        Response.json({
          songs: [{ id: 'psalm-23', title, files: { mp3: 'a.mp3' }, references: [{ bookId: 19, chapter: 23 }] }],
        }),
    });
    try {
      process.env.MUSIC_INDEX_URL = new URL('/index.json', server.url).href;
      const { app, renders } = buildApp();
      // Made before the index was read: without its song.
      for (const u of [url, '/nb/sal/24']) await app.request(u);
      await songIndex();
      for (const u of [url, url, '/nb/sal/24']) await app.request(u);
      expect(renders).toEqual([url, '/nb/sal/24', url]);

      title = 'Shepherd of Mine';
      await resetSongIndex();
      await songIndex();
      for (const u of [url, url, '/nb/sal/24']) await app.request(u);
      expect(renders).toEqual([url, '/nb/sal/24', url, url]);
    } finally {
      server.stop(true);
    }
  });
});

test('a chapter page is due again when a film is published for it', async () => {
  const server = startServer({
    fetch: () => Response.json({ films: [{ id: 'hyrden', book: 19, languages: { nb: { title: 'Hyrden', ref: 'Salme 23,1–6', seconds: 60 } } }] }),
  });
  const before = process.env.VIDEO_INDEX_URL;
  try {
    process.env.VIDEO_INDEX_URL = new URL('/index.json', server.url).href;
    const { app, renders } = buildApp();
    for (const u of ['/nb/sal/23', '/nb/sal/24']) await app.request(u);
    await filmIndex();
    for (const u of ['/nb/sal/23', '/nb/sal/23', '/nb/sal/24']) await app.request(u);
    expect(renders).toEqual(['/nb/sal/23', '/nb/sal/24', '/nb/sal/23']);
  } finally {
    process.env.VIDEO_INDEX_URL = before;
    await resetFilmIndex();
    server.stop(true);
  }
});

describe('only the ordinary chapters are kept', () => {
  test('no query, chosen edition, session, alias, chapter we do not have, other page or refused answer', async () => {
    const { app, state } = buildApp();
    const prefs = encodeURIComponent(JSON.stringify({ 'bible.edition': 'kjv' }));
    await app.request('/en/joh/3?bible=kjv');
    await app.request('/en/joh/3', { headers: { cookie: `fv-prefs=${prefs}` } });
    await app.request('/en/joh/3', { headers: { cookie: 'fv-session=abc' } });
    await app.request('/en/joh/3', { method: 'HEAD' });
    for (const url of ['/en/john/3', '/en/joh/22', '/joh/3', '/en/personer/1', '/en/bidra']) await app.request(url);
    state.status = 404;
    await app.request('/en/joh/3');
    expect(readdirSync(dir)).toEqual([]);

    state.status = 200;
    await app.request('/en/joh/3');
    await app.request('/nb/åp/3');
    expect(readdirSync(dir).sort()).toEqual(['en-joh-3', 'nb-%C3%A5p-3']);
  });
});

describe('trouble with the disk never reaches the reader', () => {
  test('a folder that cannot be made or written: the page goes to the memory, as before', async () => {
    const file = join(dir, 'a-file');
    writeFileSync(file, '');
    setChapterPages(new ChapterPages(join(file, 'folder')));
    const { app, renders } = buildApp();
    for (const _ of [1, 2]) expect((await app.request('/nb/joh/3')).status).toBe(200);
    expect(renders.length).toBe(1);
    expect(pageCacheStats().entries).toBe(1);
  });

  test('a file that is gone or broken: the page is made again', async () => {
    const { app } = buildApp();
    await app.request('/nb/joh/3');
    rmSync(join(dir, 'nb-joh-3'));
    expect(await (await app.request('/nb/joh/3')).text()).toContain('render 2 ');
    writeFileSync(join(dir, 'nb-joh-3'), 'not a packed page');
    expect(await (await app.request('/nb/joh/3')).text()).toContain('render 3 ');
    expect(await (await app.request('/nb/joh/3')).text()).toContain('render 3 ');
  });
});

describe('the pages are made in the background', () => {
  const made = () => minneRegnskap().kilder['page-cache/chapterPages']!.oppforinger;
  const quick = { rest: 0, afterFailureMs: 1, lookAgainMs: 1 };

  async function during(run: Promise<void>, stop: AbortController, check: () => Promise<void>) {
    try {
      await check();
    } finally {
      stop.abort();
      await run;
    }
  }

  test('every chapter in every language', async () => {
    const stop = new AbortController();
    const asked = new Set<string>();
    const run = fillChapterPages((url) => {
      if (asked.has(url)) stop.abort(); // the second round
      asked.add(url);
      return new Response('');
    }, { ...quick, afterFailureMs: 0, signal: stop.signal });
    await run;
    expect(asked.size).toBe(8 * 1189);
    for (const url of ['/en/1mos/1', '/nb/%C3%A5p/22', '/de/sal/150']) expect(asked).toContain(url);
  });

  test('a page that is made is not asked for again, until there is an import', async () => {
    const { app, renders } = buildApp();
    const stop = new AbortController();
    // Five chapters are answered, so a round over the other thousands is quick.
    const five = CHAPTERS.slice(0, 5);
    let rounds = 0;
    const run = fillChapterPages((url) => {
      if (url === '/es/1mos/6') rounds++;
      return five.includes(url) ? app.request(url) : new Response('');
    }, { ...quick, afterFailureMs: 0, signal: stop.signal });
    const rounded = async (n: number) => {
      const from = rounds;
      while (rounds < from + n) await Bun.sleep(1);
    };
    await during(run, stop, async () => {
      await rounded(3);
      expect(renders).toEqual(five);
      version = '8';
      await app.request('/nb/bidra');
      expect(made()).toBe(0);
      await rounded(2);
      expect(renders).toEqual([...five, '/nb/bidra', ...five]);
      expect(made()).toBe(5);
    });
  });

  test('it waits while the page of somebody else is being made, and rests after each of its own', async () => {
    const it = buildApp();
    const release = await takeEveryPlace(it);
    const stop = new AbortController();
    const asked: number[] = [];
    const slow = async (url: string) => {
      asked.push(performance.now());
      await Bun.sleep(20);
      return it.app.request(url);
    };
    const run = fillChapterPages(slow, { signal: stop.signal });
    await during(run, stop, async () => {
      await Bun.sleep(100);
      expect(asked.length).toBe(0);
      await release();
      while (asked.length < 4) await Bun.sleep(1);
      for (const i of [1, 2, 3]) expect(asked[i]! - asked[i - 1]!).toBeGreaterThanOrEqual(75);
    });
  });

  test('a page that fails does not stop the next, and is tried again later', async () => {
    const { app } = buildApp();
    const stop = new AbortController();
    const tries = new Map<string, number>();
    const run = fillChapterPages((url) => {
      tries.set(url, (tries.get(url) ?? 0) + 1);
      if (tries.size <= 2 && tries.get(url) === 1) throw new Error('away');
      // The two after them are made, the rest never.
      return tries.size <= 4 ? app.request(url) : new Response('', { status: 503 });
    }, { ...quick, afterFailureMs: 0, signal: stop.signal });
    await during(run, stop, async () => {
      while (tries.size < 5) await Bun.sleep(1);
      expect(made()).toBe(2);
      const [first] = tries.keys();
      while (tries.get(first!)! < 2) await Bun.sleep(1);
    });
  });
});

describe('the real chapter page', () => {
  test('is the same whoever asked first, and byte for byte from the file', async () => {
    const app = createApp();
    const ask = async (init?: RequestInit, host = 'localhost') => {
      setChapterPages(new ChapterPages(dir));
      return (await app.request(`http://${host}/nb/joh/3`, init)).text();
    };
    const filler = await ask();
    const again = await app.request('/nb/joh/3');
    expect(again.headers.get('x-cache')).toBe('hit');
    expect(await again.text()).toBe(filler);
    expect(filler).toContain('data-reading-root');

    const cookie = `fv-prefs=${encodeURIComponent(JSON.stringify({ theme: 'dark', locale: 'de' }))}; x=1`;
    const visitor = { cookie, 'accept-language': 'de', referer: 'https://www.google.com/', 'user-agent': 'x' };
    // Other test files put an edition of their own in the same database for a moment, and the
    // page lists the editions. So the visitor's page is held against one made before it and
    // one made after it, in a moment when those two are the same.
    let before = '', theirs = '', after = '-';
    for (let round = 0; round < 5 && before !== after; round++) {
      before = await ask();
      theirs = await ask({ headers: visitor }, 'other.example');
      after = await ask();
    }
    expect(after).toBe(before);
    expect(theirs).toBe(before);
  });
});
