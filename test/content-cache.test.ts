// The study content a chapter page shows does not depend on the translation the
// reader chose, and it was read again for every pair of translations (#332): persons,
// stories, numbers and the timeline each read a whole table per render, and every
// verse query read the index of a whole edition. With 60 editions the pairs are
// thousands per chapter, so a finished page per pair never helps.
//
// Requires the local DB (DBngin :3326) with imported content.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, spyOn, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import * as bible from '../src/lib/bible.ts';
import { clearContentCache, contentCacheStats, remembered, rememberedSearch } from '../src/lib/content-cache.ts';
import { getSql } from '../src/lib/db.ts';
import { minneRegnskap } from '../src/lib/minne-regnskap.ts';
import { clearPageCache } from '../src/lib/page-cache.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

describe('remembered()', () => {
  beforeEach(() => clearContentCache());

  test('loads once, and hands out a copy each time', async () => {
    let loads = 0;
    const load = async () => ({ n: ++loads, names: ['Αβρααμ', 'אַבְרָהָם', 'Øystein'] });
    const first = await remembered('k', load);
    const second = await remembered('k', load);
    expect(second).toEqual(first);
    second.names.length = 0;
    expect((await remembered('k', load)).names).toHaveLength(3);
    expect(loads).toBe(1);
  });

  test('simultaneous asks share one load; a failed load is not kept', async () => {
    let loads = 0;
    const load = async () => {
      loads++;
      await Bun.sleep(2);
      if (loads === 1) throw new Error('away');
      return 'here';
    };
    const both = await Promise.allSettled([remembered('k', load), remembered('k', load)]);
    expect(both.map((r) => r.status)).toEqual(['rejected', 'rejected']);
    expect(loads).toBe(1);
    expect(await remembered('k', load)).toBe('here');
  });

  test('a load that began before the cache was emptied is neither kept nor shared', async () => {
    let release = () => {};
    const old = remembered('k', () => new Promise<string>((r) => (release = () => r('old'))));
    clearPageCache(); // what an import does (page-cache.ts)
    const fresh = remembered('k', async () => 'new');
    release();
    expect([await old, await fresh]).toEqual(['old', 'new']);
    expect(await remembered('k', async () => 'again')).toBe('new');
  });

  test('a wave of searches pushes out no chapter, and an import empties both (#382)', async () => {
    await remembered('chapter', async () => 'kept');
    const studyBytes = contentCacheStats().bytes;
    for (let i = 0; i < 20; i++) await rememberedSearch(`q${i}`, async () => crypto.randomUUID().repeat(20), 500);
    expect(contentCacheStats().bytes).toBe(studyBytes);
    expect(minneRegnskap().kilder['content-cache/searches']!.byte).toBeWithin(1, 501);
    clearPageCache(); // what an import does (page-cache.ts)
    expect(contentCacheStats().bytes).toBe(0);
    expect(minneRegnskap().kilder['content-cache/searches']!.byte).toBe(0);
  });

  test('stays within its budget, least recently used out first', async () => {
    const noise = () => Buffer.from(crypto.getRandomValues(new Uint8Array(3000))).toString('hex');
    const budget = 10_000;
    await remembered('kept', async () => 'kept', budget);
    for (let i = 0; i < 20; i++) {
      await remembered(`k${i}`, async () => noise(), budget);
      await remembered('kept', async () => 'lost', budget);
    }
    expect(contentCacheStats().bytes).toBeLessThanOrEqual(budget);
    expect(contentCacheStats().entries).toBeGreaterThan(1);
    expect(await remembered('kept', async () => 'lost', budget)).toBe('kept');
  });
});

describe('a chapter with a new pair of translations', () => {
  const app = createApp();
  const music = process.env.MUSIC_INDEX_URL;
  beforeAll(() => {
    process.env.MUSIC_INDEX_URL = ''; // the songs come over the net, and not always
  });
  afterAll(() => {
    if (music === undefined) delete process.env.MUSIC_INDEX_URL;
    else process.env.MUSIC_INDEX_URL = music;
  });
  const page = async (path: string) => {
    const res = await app.request(path);
    expect(res.status).toBe(200);
    return res.text();
  };

  test('reads no study content again', async () => {
    clearPageCache();
    await page('/en/joh/3?bible=kjv&secondary=osnb');
    const getters = [
      'getPersonsByChapter',
      'getStoriesByChapter',
      'getNumberSymbolismByChapter',
      'getThemesByChapter',
      'getTimelineEventsForChapter',
      'getPropheciesForChapter',
      'getReadingTextsByChapter',
      'getGospelParallelsForChapter',
      'getImportantWords',
      'getChapterInsight',
    ] as const;
    const spies = getters.map((g) => spyOn(bible, g));
    try {
      const html = await page('/en/joh/3?bible=osnb&secondary=kjv');
      expect(html).toContain('secondary-verse');
      expect(getters.filter((_, i) => spies[i]!.mock.calls.length > 0)).toEqual([]);
      await page('/en/joh/4?bible=osnb&secondary=kjv'); // the spies do see a chapter that is new
      expect(spies[0]!.mock.calls.length).toBe(1);
    } finally {
      spies.forEach((s) => s.mockRestore());
    }
  });

  test('is the same page from the pack as from the database', async () => {
    const editions = async () => JSON.stringify(await getSql()`SELECT id FROM bible_editions ORDER BY id`);
    // A gospel with parallels, a psalm, Genesis 1 (insights, book summary), and a
    // numbering where one shown chapter spans two (amharic2000, Ps 51).
    for (const path of ['/en/matt/5?bible=kjv', '/nb/sal/94?secondary=original', '/de/1mos/1', '/en/sal/51?mapping=amharic2000']) {
      // The menu of editions is not from the pack, and other test files have one of their own
      // in the same database for a moment: then it is made once more.
      for (let tries = 1; ; tries++) {
        clearPageCache();
        const before = await editions();
        const cold = await page(path);
        const known = contentCacheStats().entries;
        expect(known).toBeGreaterThan(0);
        const warm = await page(`${path}${path.includes('?') ? '&' : '?'}again=1`);
        if ((await editions()) !== before && tries < 10) continue;
        // The log-in link carries the address it returns to.
        expect(warm.replace(/%(?:3F|26)again%3D1/g, '') === cold, path).toBe(true);
        expect(contentCacheStats().entries).toBe(known);
        break;
      }
    }
  });

  // Over 2 MB, it had grown past the limit for one page and was rendered for every reader.
  test('the longest page we serve, Psalm 119, is kept in the page cache', async () => {
    await page('/nb/sal/119');
    expect((await app.request('/nb/sal/119')).headers.get('x-cache')).toBe('hit');
  });

  test('the verse query reads the chapter, not the whole edition', async () => {
    const [plan] = (await getSql().unsafe(`EXPLAIN FORMAT=TREE ${bible.CHAPTER_VERSES_SQL}`, [19, 94, 'kjv'])) as {
      EXPLAIN: string;
    }[];
    expect(plan!.EXPLAIN).toContain('uq_verses');
    expect(plan!.EXPLAIN).not.toContain('Intersect');
  });
});
