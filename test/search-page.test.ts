// One search (#331): what each query puts first, where the first verse lands on
// the screen, and that every choice is a link. The layout part is real Chrome.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { greekKey, hebrewKey, latinAsGreek, latinIsHebrew } from '../src/lib/original-letters.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
beforeAll(() => initBooks());

const html = async (q: string, more = '', lang = 'nb') => {
  const res = await app.request(`/${lang}/sok?q=${encodeURIComponent(q)}${more}`);
  expect(res.status).toBe(200);
  return (await res.text()).replaceAll('&amp;', '&');
};
const rows = (page: string) => [...page.matchAll(/class="sr-ref">(?:<span class="sr-only">)?(.*?)<\/span>([^<]*)/g)].map((m) => `${m[1]}${m[2]}`);
const number = (page: string, name: string) => Number(new RegExp(`>\\s*${name} <span class="sr-n">(\\d+)`).exec(page)?.[1]);

describe('what the query names comes first', () => {
  test.each([
    ['joh 3 16', 'nb', 'Johannes 3,16', 'For så høyt har Gud elsket verden'],
    ['Joh 3,16-17', 'nb', 'Johannes 3,16–17', 'For Gud sendte ikke sin Sønn'],
    ['john 3:16', 'en', 'John 3:16', 'loved the world'],
    ['römer 8,1', 'de', 'Römer 8,1', 'Verurteilung'],
    ['1 kong 8 27', 'nb', '1. Kongebok 8,27', 'himmel'],
  ])('«%s» (%s) gives the text of the verse', async (q, lang, title, text) => {
    const page = await html(q, '', lang);
    const best = page.indexOf('data-best="passage"');
    const card = page.slice(best, page.indexOf('</section>', best));
    expect(card).toContain(`>${title}<`);
    expect(card).toContain(text);
  });

  test('«joh 3 16» can also be the letter', async () => {
    expect(rows(await html('joh 3 16'))).toEqual(['1. Johannes 3,16']);
  });

  test('a chapter or a verse that does not exist says how far the book goes', async () => {
    expect(await html('joh 99')).toContain('21 kapitler');
    expect(await html('joh 3,99')).toContain('Kapittelet har 36 vers');
  });

  test('«nikodemus» gives the person before the verses', async () => {
    const page = await html('nikodemus');
    expect(page.indexOf('/personer/nikodemus')).toBeGreaterThan(0);
    expect(page.indexOf('data-best="person"')).toBeLessThan(page.indexOf('class="sr-ref"'));
  });

  test('the quick search looks up the same', async () => {
    const top = async (q: string) =>
      ((await (await app.request(`/api/search/top?q=${encodeURIComponent(q)}&lang=nb`)).json()) as { hits: { kind: string; title: string; line: string; url: string }[] }).hits;
    expect((await top('joh 3 16'))[0]).toMatchObject({ kind: 'passage', title: 'Johannes 3,16', url: '/joh/3#v16' });
    expect((await top('joh 3 16'))[0]!.line).toContain('For så høyt');
    expect((await top('nikodemus'))[0]).toMatchObject({ kind: 'person', url: '/personer/nikodemus' });
    // The dictionary may have an article of the same name (#614): it comes after the theme.
    expect((await top('kjærlighet'))[0]).toMatchObject({ kind: 'theme' });
    expect(await top('xqzz')).toEqual([]);
  });
});

describe('original words', () => {
  test('«agape» finds ἀγάπη, with the reader\'s text beside it', async () => {
    const page = await html('agape');
    expect(page).toContain('<span lang="el">ἀγάπη</span>');
    // As many as in the Greek text itself (free-bible#179).
    expect(number(page, 'Vers')).toBe(56);
    expect(rows(page)[0]).toBe('Matteus 24,12');
    expect(page).toContain('kjærligheten bli kald');
  });

  test('a word in the reader\'s language shows the Greek word that stands in the same verses', async () => {
    expect(await html('kjærlighet')).toContain('lang="el">ἀγάπη<');
    expect(await html('nåde')).toContain('lang="el">χάρις<');
    // «house» is many words, and none of them is it.
    expect(await html('hus')).not.toContain('class="sr-tile-name" lang="el"');
  });

  test.each([
    ['logos', 'λόγος'], ['charis', 'χάρις'], ['ekklesia', 'ἐκκλησία'], ['psyche', 'ψυχή'], ['christos', 'Χριστός'], ['euangelion', 'εὐαγγέλιον'],
  ])('Greek: %s is %s', (latin, greek) => expect(latinAsGreek(latin)).toBe(greekKey(greek)));

  test.each([
    ['shalom', 'שָׁלוֹם'], ['sjalom', 'שָׁלוֹם'], ['chesed', 'חֶסֶד'], ['ruach', 'רוּחַ'], ['torah', 'תּוֹרָה'], ['berit', 'בְּרִית'], ['david', 'דָּוִד'],
  ])('Hebrew: %s is %s', (latin, hebrew) => expect(latinIsHebrew(latin)(hebrewKey(hebrew))).toBe(true));

  test('Sheol is not Saul', async () => {
    const page = await html('sheol');
    expect(page).toContain('שְׁאוֹל');
    expect(number(page, 'Vers')).toBeLessThan(100);
  });

  test('the old address leads to the search, with the word', async () => {
    const res = await app.request('/nb/sok/original?q=%E1%BC%80%CE%B3%CE%AC%CF%80%CE%B7');
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('/nb/sok?q=%E1%BC%80%CE%B3%CE%AC%CF%80%CE%B7');
  });
});

describe('narrowing', () => {
  test('the Old and the New Testament add up, and leave their own verses', async () => {
    const all = await html('kjærlighet');
    const [ot, nt] = [number(all, 'Det gamle testamente'), number(all, 'Det nye testamente')];
    expect(ot + nt).toBe(number(all, 'Vers'));
    const verses = (await getSql()`SELECT text FROM verses WHERE bible = 'osnb' AND book_id > 39`) as { text: string }[];
    expect(nt).toBe(verses.filter((v) => /(?<!\p{L})kjærlighet/iu.test(v.text)).length);
    expect(rows(await html('kjærlighet', '&del=nt'))[0]).toStartWith('Matteus');
  });

  test('a book leaves the verses of that book', async () => {
    const page = await html('kjærlighet', '&bok=høys');
    const found = rows(page);
    // Every verse of the book, and a press on its column again gives back the rest.
    expect(page).toMatch(/aria-label="Høysangen: 15" aria-current="true"/);
    expect(found.length).toBe(15);
    expect(found.every((ref) => ref.startsWith('Høysangen'))).toBe(true);
  });

  test('every kind of hit is a link that shows as many as it says', async () => {
    const page = await html('nikodemus');
    const kinds = [...page.matchAll(/href="([^"]*slag=[^"]*)"[\s\S]*?class="sr-n">(\d+)/g)];
    expect(kinds.length).toBeGreaterThan(2);
    for (const [, href, n] of kinds) {
      const list = await (await app.request(href!)).text();
      expect(list.match(/class="sr-row sr-other"/g)?.length, href).toBe(Math.min(20, Number(n)));
    }
  });

  test('words that do not stand together are found in the same verse', async () => {
    const page = await html('elsket verden enbårne');
    expect(rows(page)).toContain('Johannes 3,16');
  });

  test('% and _ are letters, not wildcards', async () => {
    expect(await html('__%')).toContain('Ingen treff');
  });

  test('what was typed is text, never markup', async () => {
    expect(await html('<img src=x onerror=alert(1)>')).not.toContain('<img src=x');
  });
});

describe('on the screen', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ idleTimeout: 60, fetch: app.fetch });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);
  const open = async (path: string, width: number, height: number) => {
    await page.setViewport({ width, height });
    await page.navigate(`${server.url.origin}${path}`);
  };

  test.each([[390, 844], [1280, 800]])('the first verse for «kjærlighet» is visible without scrolling (%i px)', async (width, height) => {
    await open(`/nb/sok?q=${encodeURIComponent('kjærlighet')}`, width, height);
    const at = await page.measure(() => {
      const first = document.querySelector('.sr-verse')!.getBoundingClientRect();
      return { bottom: first.bottom, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(at.bottom).toBeLessThan(height);
    expect(at.over).toBe(0);
  });

  test('«show more» adds the next verses below the ones already read', async () => {
    await open(`/nb/sok?q=${encodeURIComponent('kjærlighet')}`, 390, 844);
    const refs = () => page.evaluate(() => [...document.querySelectorAll('.sr-ref')].map((e) => e.textContent));
    const before = await refs();
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-more]')!.click());
    for (let i = 0; i < 50 && (await refs()).length === before.length; i++) await Bun.sleep(100);
    const after = await refs();
    expect(after.slice(0, before.length)).toEqual(before);
    expect(new Set(after).size).toBe(after.length);
    expect(await page.evaluate(() => {
      const books = [...document.querySelectorAll<HTMLElement>('[data-book]')].map((b) => b.dataset.book);
      return new Set(books).size === books.length;
    })).toBe(true);
    expect(await page.evaluate(() => location.search)).not.toContain('side');
  });

  test('a verse typed in the quick search opens on Enter, also before the answer has come', async () => {
    await open('/nb/om', 390, 844);
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('#cmdk-trigger')!.click();
      const input = document.querySelector<HTMLInputElement>('.cmdk-input')!;
      input.value = 'joh 3 16';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });
    const where = () => page.evaluate(() => location.pathname + location.hash);
    for (let i = 0; i < 80 && (await where()) === '/nb/om'; i++) await Bun.sleep(100);
    expect(await where()).toBe('/nb/joh/3#v16');
  });

  // #504: only the header answered while the reader typed.
  const write = (text: string, field = '.sr-form .sr-input') => page.evaluate((field, text) => {
    const input = document.querySelector<HTMLInputElement>(field)!;
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, field, text);
  const until = async (ready: () => Promise<boolean>) => {
    for (let i = 0; i < 80 && !(await ready()); i++) await Bun.sleep(100);
    expect(await ready()).toBe(true);
  };
  const names = (what: string) => page.evaluate((what) => [...document.querySelectorAll('.field-hits:not([hidden]) .cmdk-label')].some((l) => l.textContent === what), what);
  const at = () => page.evaluate(() => location.pathname + location.search);

  test.each([['/nb', 390], ['/nb/sok?q=paulus', 390], ['/nb/sok?q=paulus', 1280], ['/nb/finnes-ikke', 390]] as const)(
    'the search field on %s (%d px) answers while the reader types',
    async (path, width) => {
      await open(path, width, 900);
      await write('peter');
      await until(() => names('Peter'));
      // Every row can be pressed: nothing covers it or cuts it off.
      expect(await page.evaluate(() => {
        const list = document.querySelector('.field-hits')!;
        list.scrollIntoView({ block: 'center' });
        return [...list.children].filter((row) => {
          const r = row.getBoundingClientRect();
          return r.bottom <= list.getBoundingClientRect().bottom && !row.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2));
        }).length;
      })).toBe(0);
    },
  );

  test('Enter in the field searches, and an arrow and Enter opens what is chosen', async () => {
    await open('/nb', 390, 844);
    await write('peter');
    await until(() => names('Peter'));
    await page.key('ArrowDown');
    await page.evaluate(() => document.querySelector('.sr-input')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
    await until(async () => (await at()) === '/nb/personer/peter');
    await open('/nb', 390, 844);
    await write('peter');
    await page.evaluate(() => document.querySelector<HTMLFormElement>('.sr-form')!.requestSubmit());
    await until(async () => (await at()) === '/nb/sok?q=peter');
  });

  test.each([['/nb', '.sr-form .sr-input'], ['/nb/personer', '.sr-form .sr-input'], ['/nb/om', '.cmdk-input']])('on %s the × and Esc empty the field', async (path, field) => {
    await open(path, 390, 844);
    if (field === '.cmdk-input') await page.evaluate(() => document.querySelector<HTMLElement>('#cmdk-trigger')!.click());
    const now = () => page.evaluate((field) => {
      const input = document.querySelector<HTMLInputElement>(field)!;
      return { value: input.value, cross: input.parentElement!.querySelector('.field-clear')!.checkVisibility(), focus: document.activeElement === input };
    }, field);
    expect((await now()).cross).toBe(false);
    for (const way of ['press', 'Escape']) {
      await write('peter', field);
      expect(await now()).toEqual({ value: 'peter', cross: true, focus: true });
      if (way === 'press') await page.evaluate((field) => document.querySelector(field)!.parentElement!.querySelector<HTMLElement>('.field-clear')!.click(), field);
      else await page.key('Escape');
      expect(await now()).toEqual({ value: '', cross: false, focus: true });
    }
  });
});
