// The Bible dictionary (#614): the articles, and every way to them.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getDictionaryList, getImportantWords, initBooks } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import type { TopHit } from '../src/lib/search.ts';
import { languageScopedPaths } from '../src/lib/sitemap-paths.ts';
import { WORDS_LOCALES, WORDS_PATH } from '../src/lib/words-path.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;
beforeAll(async () => {
  await initBooks();
  server = startServer({ idleTimeout: 60, fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const escape = (s: string) => s.replaceAll("'", '&#39;');
const html = async (path: string) => {
  const res = await app.request(path);
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};

describe('the pages', () => {
  test('every article is in the list and has its page, with the original words and the passages in full', async () => {
    const articles = await getDictionaryList('nb');
    expect(articles.length).toBeGreaterThanOrEqual(10);
    const first = await html(`/nb${WORDS_PATH}`);
    const letters = [...first.matchAll(/href="\/nb(\/viktige-ord\/bokstav\/[^"]+)"/g)].map((m) => m[1]!);
    let list = '';
    for (const path of letters) list += await html(`/nb${path}`); // one at a time: many at once from one reader are turned away
    for (const { id } of articles) expect(list).toContain(`href="/nb${WORDS_PATH}/${id}"`);
    // A few of every letter: there are two thousand.
    for (const { id, title } of articles.filter((_, i) => i % Math.ceil(articles.length / 30) === 0)) {
      expect(first + list).toContain(`href="/nb${WORDS_PATH}/${id}"`);
      const one = await html(`/nb${WORDS_PATH}/${id}`);
      expect(one.toLowerCase()).toContain(`<title>hva betyr ${escape(title.toLowerCase())} i bibelen?`);
      expect(one).toMatch(/<bdi lang="(he|el)">/);
      expect(one.split('class="dt-passage"').length).toBeGreaterThan(1); // a rare word may stand in one passage only
    }
  });

  test('a name keeps its capital letter in the title, and a word does not', async () => {
    expect(await html(`/nb${WORDS_PATH}/sion`)).toContain('<title>Hva betyr Sion i Bibelen?');
    expect(await html(`/nb${WORDS_PATH}/pakt`)).toContain('<title>Hva betyr pakt i Bibelen?');
  });

  test('an article about a place has the place on a map, and no other article has one', async () => {
    const mapIn = async (id: string) => /<svg class="map art" data-here="([^"]*)"/.exec(await html(`/nb${WORDS_PATH}/${id}`))?.[1];
    for (const id of ['gilead', 'betlehem', 'nilen']) expect(await mapIn(id)).toBeString();
    for (const id of ['pakt', 'sjilo-herskeren', 'dan-stamme']) expect(await mapIn(id)).toBeUndefined();
    // Two mountains are called Hor, and each article has its own.
    expect(await mapIn('hor-fjellet')).toContain('ad8027f');
    expect(await mapIn('hor-fjellet-i-nord')).toContain('a62fa2d');
    expect(await html(`/nb${WORDS_PATH}/gilead`)).toContain('data-open-atlas');
  });

  test('the menu, the front page and the quick search lead to the list in every language that has it, and in no other', async () => {
    expect((await languageScopedPaths()).get(WORDS_PATH)).toEqual([...WORDS_LOCALES]);
    for (const locale of LOCALES) {
      const has = WORDS_LOCALES.includes(locale), links = (await html(`/${locale}`)).split(`href="/${locale}${WORDS_PATH}"`).length - 1;
      expect(`${locale}: ${links}`).toBe(`${locale}: ${has ? 3 : 0}`); // the menu on a wide screen, the menu on a phone, and «explore»
    }
    expect(await Bun.file('public/js/cmdk.js').text()).toContain(`to: '${WORDS_PATH}', group: 'menu.lookUp', langs: ['${WORDS_LOCALES.join("', '")}']`);
  });

  test('a word has its picture in the list, and the article has it in the band, in the same colours (#631)', async () => {
    const list = await html(`/nb${WORDS_PATH}`);
    const rows = [...list.matchAll(/<a class="fl-row fl-link-row" href="[^"]*\/viktige-ord\/([^"]+)">(.{0,120})/gs)];
    expect(rows.length).toBeGreaterThan(20);
    const inList = new Map(rows.map(([, id, inside]) => [id!, /^<span class="person-frame scene-frame (book-\d+)[^"]* person-day"/.exec(inside!)?.[1]]));
    expect([...inList].filter(([, book]) => !book)).toEqual([]);
    for (const id of [...inList.keys()].slice(0, 5)) {
      const one = await html(`/nb${WORDS_PATH}/${id}`);
      expect(/<html[^>]* class="([^"]*)"/.exec(one)?.[1]?.split(' '), id).toContain(inList.get(id)!);
      expect(one, id).toContain('<svg class="art scene band-art band-wide"');
      // No verse is promised: the word is in many.
      expect(one, id).not.toContain('class="band-drawn"');
    }
  });

  test('the words an article points to have their pictures in the page itself, without fetching the files with every part', async () => {
    const foot = (await html(`/nb${WORDS_PATH}/pakt`)).split('class="dt-foot"')[1]!;
    const tiles = foot.match(/ scene-frame /g)?.length;
    expect(tiles).toBeGreaterThan(0);
    expect(tiles).toBe(foot.match(/<a href="\/nb\/viktige-ord\//g)?.length);
    expect(foot).not.toContain('scenes.svg');
  });

  test('the list is short until a letter or a search is chosen', async () => {
    const rows = async (path: string) => (await html(path)).split('class="fl-row ').length - 1;
    expect(await rows(`/nb${WORDS_PATH}`)).toBeLessThanOrEqual(40);
    expect(await html(`/nb${WORDS_PATH}?q=pakt`)).toContain(`href="/nb${WORDS_PATH}/pakt"`);
    expect(await rows(`/nb${WORDS_PATH}?q=qqqq`)).toBe(0);
    expect((await app.request(`/nb${WORDS_PATH}/bokstav/Q`)).status).toBe(404);
  });

  test('are only where there is something to read', async () => {
    const scoped = await languageScopedPaths();
    for (const path of [WORDS_PATH, `${WORDS_PATH}/pakt`]) {
      for (const locale of LOCALES) expect(`${locale}${path} ${(await app.request(`/${locale}${path}`)).status}`).toBe(`${locale}${path} ${scoped.get(path)!.includes(locale) ? 200 : 404}`);
    }
  });
});

describe('the ways to an article', () => {
  test('every word beside a chapter that leads to one, leads to one that is there', async () => {
    const lost = await getSql()`SELECT DISTINCT w.article FROM important_words w LEFT JOIN dictionary_articles a ON a.name = w.article WHERE w.article IS NOT NULL AND a.name IS NULL`;
    expect([...lost]).toEqual([]);
  });

  test('the word in the chapter has the link, and no language is promised an article it does not have', async () => {
    const chapter = await html('/nb/1mos/15');
    expect(chapter).toContain(`href="/nb${WORDS_PATH}/pakt"`);
    // Each has its picture, and the files it is made of are fetched when the reader opens the list.
    const words = chapter.slice(chapter.indexOf('data-block-id="viktige-ord"')).split('</details>')[0]!;
    expect(words.match(/<div class="fl-item"><span class="person-frame scene-frame /g)?.length).toBe(words.match(/href="\/nb\/viktige-ord\//g)?.length);
    expect(words).not.toMatch(/ href="[^"]*scenes\.svg/);
    for (const locale of LOCALES) {
      const has = new Set((await getDictionaryList(locale)).map((a) => a.id));
      const words = await getImportantWords(1, 15, locale);
      expect(words.length).toBeGreaterThan(0);
      expect(words.filter((w) => w.article && !has.has(w.article.id))).toEqual([]);
      expect((await html(`/${locale}/1mos/15`)).includes(`${WORDS_PATH}/`)).toBe(has.has('pakt'));
    }
  });

  test('a word that is a person leads to the page of that person, in every language', async () => {
    const [row] = (await getSql()`SELECT book_id, chapter, person FROM important_words WHERE language = 'nb' AND person = 'david' ORDER BY book_id, chapter LIMIT 1`) as { book_id: number; chapter: number; person: string }[];
    const names = await Promise.all(LOCALES.map(async (l) => (await getImportantWords(row!.book_id, row!.chapter, l)).find((w) => w.person?.id === 'david')?.person?.name));
    expect(names.filter(Boolean).length).toBeGreaterThanOrEqual(3);
    const gone = (await getSql()`SELECT DISTINCT w.person FROM important_words w LEFT JOIN persons p ON p.name = w.person WHERE w.person IS NOT NULL AND p.name IS NULL`) as unknown[];
    expect(gone).toEqual([]);
  });

  test('a search for the word has it at the top, on the page and while one types', async () => {
    const found = await html('/nb/sok?q=pakt');
    const tiles = found.slice(found.indexOf('sr-tiles'), found.indexOf('sr-row'));
    expect(tiles).toContain(`${WORDS_PATH}/pakt`);
    expect(tiles).toContain(' scene-frame ');
    const { hits } = JSON.parse(await html('/api/search/top?q=brennoffer&lang=nb')) as { hits: TopHit[] };
    expect(hits.find((h) => h.kind === 'word')?.url).toBe(`${WORDS_PATH}/brennoffer`);
  });
});

describe('on a phone, with large text', () => {
  test.each([[320, 16], [320, 24], [390, 16], [390, 24]])('%i px wide with %i px text: nothing is wider than the screen', async (width, size) => {
    for (const path of [WORDS_PATH, `${WORDS_PATH}/bokstav/B`, `${WORDS_PATH}/pakt`, `${WORDS_PATH}/brennoffer`]) {
      await page.setViewport({ width, height: 844 });
      await page.navigate(`${server.url.origin}/nb${path}`);
      await page.evaluate((px) => { document.documentElement.style.fontSize = `${px}px`; }, size);
      await Bun.sleep(200);
      const wide = await page.measure(() => [
        document.documentElement.scrollWidth > innerWidth ? 'the page' : '',
        ...[...document.querySelectorAll<HTMLElement>('main :is(a, p, dt, dd, bdi, h2):not(.fl-chips a)')].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 || e.getBoundingClientRect().right > innerWidth).map((e) => e.textContent!.slice(0, 40)),
      ].filter(Boolean));
      expect({ path, wide }).toEqual({ path, wide: [] });
    }
  });
});
