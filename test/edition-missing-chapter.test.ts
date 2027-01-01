// A chapter the chosen translation does not have (#334). `/en/jes/1?bible=tyndale`
// answered 404 although Isaiah 1 exists: Tyndale never translated it. The reader
// gets the chapter in the edition shown without `?bible=`, and one line that says
// which translation lacks it. Our own links never lead there: #238 took such
// editions out of the picker, but Next from Malachi in the Tanakh, and every New
// Testament book in the sheet, still carried `?bible=tanach`.
//
// Requires the local DB (DBngin :3326) with imported content.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { chaptersInEdition, getBibleEditions, getVerses } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { editionLabel } from '../src/lib/edition-label.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const get = (path: string, cookie?: string) => app.request(`http://x${path}`, cookie ? { headers: { cookie } } : {});
const page = async (path: string, cookie?: string) => {
  const res = await get(path, cookie);
  expect(res.status, path).toBe(200);
  return res.text();
};
const chose = (edition: string) => `fv-prefs=${encodeURIComponent(JSON.stringify({ 'bible.edition': edition }))}`;

const words = (text: string) =>
  text.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const firstVerse = (html: string) => {
  const [, lang, text] = html.match(/<span data-verse-plain="true" lang="([^"]+)"[^>]*>([\s\S]*?)<\/span>/) ?? [];
  return { lang, text: words(text ?? '') };
};
const hint = (html: string) => words(html.match(/<p[^>]*data-edition-missing[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const hintText = async (locale: 'en' | 'es', missing: string, shown: string) => {
  const editions = await getBibleEditions();
  const label = (id: string) => editionLabel(editions.find((e) => e.id === id)!);
  const sentence = DICTIONARIES[locale]['is.chapterMissingInOwn'];
  return words(sentence.replace('{name}', label(missing)).replace('{fallback}', label(shown)));
};
/** Every link to a chapter that names the edition, as `book/chapter`. */
const linksWith = (html: string, bible: string) =>
  [...html.matchAll(new RegExp(`href="/en/([^"?]+)\\?[^"]*bible=${bible}[^"]*"`, 'g'))].map((m) => decodeURI(m[1]!));
/** The edition the verse numbers carry on: they are buttons in one form (#332). */
const verseFormEdition = (html: string) =>
  html.match(/<form id="verse-details"[\s\S]*?<\/form>/)![0].match(/name="bible" value="([^"]+)"/)?.[1];

describe('an address to a chapter the edition does not have', () => {
  const CASES = [
    { path: '/en/jes/1?bible=tyndale', locale: 'en', missing: 'tyndale', shown: 'osen', book: 23 },
    { path: '/es/matt/1?bible=jps', locale: 'es', missing: 'jps', shown: 'oses', book: 40 },
    { path: '/en/jes/1?bible=sblgnt', locale: 'en', missing: 'sblgnt', shown: 'osen', book: 23 },
    { path: '/en/matt/1?bible=tanach', locale: 'en', missing: 'tanach', shown: 'osen', book: 40 },
    // The numbering filled the missing verses with Norwegian text, without a word.
    { path: '/en/jes/1?bible=tyndale&mapping=kjv', locale: 'en', missing: 'tyndale', shown: 'osen', book: 23 },
    { path: '/en/jes/1?bible=tyndale&secondary=osnb', locale: 'en', missing: 'tyndale', shown: 'osen', book: 23 },
  ] as const;
  for (const c of CASES) {
    test(`${c.path}: the chapter in ${c.shown}, and the hint`, async () => {
      const html = await page(c.path);
      const [verse] = await getVerses(c.book, 1, c.shown);
      expect(firstVerse(html)).toEqual({ lang: c.locale, text: words(verse!.text) });
      expect(hint(html)).toBe(await hintText(c.locale, c.missing, c.shown));
      expect(html).not.toContain('data-untranslated');
      expect(html).toContain(`<link rel="canonical" href="https://bible.flogvit.com${c.path.split('?')[0]}"`);
    });
  }

  test('the verse page follows the chapter page', async () => {
    const html = await page('/en/vers/jes-1-1?bible=tyndale');
    const [verse] = await getVerses(23, 1, 'osen');
    expect(words(html.match(/<p class="rd-verse-quote"[^>]*>([\s\S]*?)<\/p>/)![1]!)).toBe(words(verse!.text));
    expect(hint(html)).toBe(await hintText('en', 'tyndale', 'osen'));
    expect((await get('/en/vers/jes-1-99?bible=tyndale')).status).toBe(404);
  });

  test("the reader's own choice is shown first, and named when it is the one that lacks the chapter", async () => {
    const [kjv] = await getVerses(23, 1, 'kjv');
    expect(firstVerse(await page('/en/jes/1?bible=tyndale', chose('kjv'))).text).toBe(words(kjv!.text));
    const [osen] = await getVerses(23, 1, 'osen');
    for (const [path, missing] of [['/en/jes/1', 'tyndale'], ['/en/jes/1?bible=sblgnt', 'sblgnt']] as const) {
      const html = await page(path, chose('tyndale'));
      expect(firstVerse(html).text, path).toBe(words(osen!.text));
      expect(hint(html), path).toBe(await hintText('en', missing, 'osen'));
    }
  });

  test('an edition that has the chapter is shown, without a hint', async () => {
    const html = await page('/en/1mos/1?bible=tanach');
    expect(firstVerse(html).lang).toBe('he');
    expect(hint(html)).toBe('');
    expect(hint(await page('/en/jes/1'))).toBe('');
    expect(hint(await page('/en/jes/1?bible=user:abc'))).toBe('');
  });

  test('a chapter no edition has, an unknown book and an unknown edition are still 404', async () => {
    for (const path of ['/en/jes/73', '/en/jes/73?bible=tyndale', '/nn/ef/7', '/en/nosuch/1?bible=tyndale', '/en/jes/1?bible=nosuch']) {
      expect((await get(path)).status, path).toBe(404);
    }
  });
});

describe('links keep the edition only where it has the chapter', () => {
  test('Malachi 3 in the Tanakh: no New Testament link carries it, the Old Testament ones do', async () => {
    const html = await page('/en/mal/3?bible=tanach');
    const links = linksWith(html, 'tanach');
    expect(links.filter((l) => /^(matt|mark|luk|joh|apg|rom|åp)\//.test(l))).toEqual([]);
    for (const l of ['1mos/1', 'sak/1', 'mal/2']) expect(links, l).toContain(l);
    expect(verseFormEdition(html)).toBe('tanach');
    expect(html).toContain('href="/en/matt/1"');
    expect(html).toContain('d.prevQuery="?bible=tanach";d.nextQuery="";');
  });

  test('Matthew 1 in Greek: Previous leaves the edition out, Next keeps it', async () => {
    const html = await page('/en/matt/1?bible=sblgnt');
    expect(html).toContain('d.prevQuery="";d.nextQuery="?bible=sblgnt";');
    expect(linksWith(html, 'sblgnt')).not.toContain('mal/3');
  });

  test('Micah 1 in Tyndale: Previous keeps it for Jonah, and nothing leads to Micah in it', async () => {
    const html = await page('/en/mika/1?bible=tyndale&secondary=osnb');
    const links = linksWith(html, 'tyndale');
    expect(links).toContain('jona/4');
    expect(links.filter((l) => l.includes('mika'))).toEqual([]);
    expect(verseFormEdition(html)).toBeUndefined();
  });

  test("an uploaded edition of the reader's own stays in every link", async () => {
    expect(linksWith(await page('/en/mal/3?bible=user:abc'), 'user%3Aabc')).toContain('matt/1');
  });

  test('the lookup agrees with the verses table, for every edition', async () => {
    const all = Object.entries(verseCounts).flatMap(([book, chapters]) =>
      chapters.map((_, i) => ({ bookId: Number(book), chapter: i + 1 })),
    );
    const rows = (await getSql()`SELECT DISTINCT bible, book_id, chapter FROM verses`) as {
      bible: string;
      book_id: number;
      chapter: number;
    }[];
    const editions = [...new Set(rows.map((r) => r.bible))];
    expect(editions.length).toBeGreaterThan(10);
    for (const bible of editions) {
      const expected = rows.filter((r) => r.bible === bible).map((r) => `${r.book_id}-${r.chapter}`).sort();
      expect([...(await chaptersInEdition(bible, all))].sort(), bible).toEqual(expected);
    }
  });
});

describe('a chapter only the other numbering has', () => {
  test("KJV's Malachi 4 is our Malachi 3:19-24", async () => {
    for (const [path, target] of [
      ['/en/mal/4?bible=kjv', '/en/mal/3?bible=kjv#v19-24'],
      ['/en/mal/4?bible=kjv&mapping=kjv&secondary=osnb', '/en/mal/3?bible=kjv&secondary=osnb#v19-24'],
      ['/en/mal/4?mapping=kjv', '/en/mal/3#v19-24'],
    ] as const) {
      const res = await get(path);
      expect(res.status, path).toBe(301);
      expect(res.headers.get('location'), path).toBe(target);
    }
    const target = await page('/en/mal/3?bible=kjv');
    expect(target).toContain('id="v19"');
    expect(target).toContain('id="v24"');
  });

  test('a chapter the numbering does not have either is 404', async () => {
    for (const path of ['/en/mal/5?bible=kjv', '/en/mal/4', '/en/mal/4?bible=osen', '/en/jes/73?bible=kjv']) {
      expect((await get(path)).status, path).toBe(404);
    }
  });
});

// The picker's chapters and the arrow keys are built in the browser.
describe('the scripts follow the same links', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let tab: Page;
  beforeAll(async () => {
    server = startServer({ fetch: app.fetch });
    chrome = await Chrome.launch();
    tab = await chrome.open('about:blank');
  }, 60_000);
  // An edition in the address is the reader's from then on (#634), and then no link names it.
  beforeEach(async () => {
    await tab.navigate(`${server.url.origin}/robots.txt`);
    await tab.evaluate(() => {
      document.cookie = 'fv-prefs=;path=/;max-age=0';
      localStorage.clear();
    });
  });
  afterAll(async () => {
    await tab?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);

  test('the picker: Matthew without the Tanakh, Genesis with it', async () => {
    await tab.navigate(`${server.url.origin}/en/mal/3?bible=tanach`);
    const firstChapterOf = (slug: string) =>
      tab.evaluate((s: string) => {
        (document.querySelector(`[data-picker-slug="${s}"]`) as HTMLElement).click();
        return document.querySelector('[data-picker-grid] a')!.getAttribute('href');
      }, slug);
    expect(await firstChapterOf('matt')).toBe('/en/matt/1');
    expect(await firstChapterOf('1mos')).toBe('/en/1mos/1?bible=tanach');
  });

  for (const [key, from, to] of [
    ['ArrowRight', '/en/mal/3?bible=tanach', '/en/matt/1'],
    ['ArrowRight', '/en/matt/1?bible=sblgnt', '/en/matt/2?bible=sblgnt'],
    ['ArrowLeft', '/en/mal/3?bible=tanach', '/en/mal/2?bible=tanach'],
  ] as const) {
    test(`${key} on ${from} leads to ${to}`, async () => {
      await tab.navigate(`${server.url.origin}${from}`);
      await tab.evaluate((k: string) => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
      }, key);
      const here = () => tab.evaluate(() => location.pathname + location.search).catch(() => '');
      let at = '';
      for (let i = 0; i < 50 && at !== to; i++) {
        await Bun.sleep(100);
        at = (await here()) as string;
      }
      expect(at).toBe(to);
    });
  }
});
