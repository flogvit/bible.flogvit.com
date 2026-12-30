// The lists of the studies (#343): short when they open, a search and choices
// that say how many they leave, and still a way to every row without a query.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllNumberSymbolism, getAllPersonsData, getAllStories, getGospelParallels, initBooks } from '../src/lib/bible.ts';
import { ERAS, find, personRows, ROLE_KEYS, STORY_PARTS, storyRows } from '../src/lib/study-lists.ts';
import { verseSpan } from '../src/lib/verse-ref-label.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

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
const html = async (path: string) => {
  const res = await fetch(url(path));
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
const open = async (path: string) => {
  await page.setViewport({ width: 390, height: 844 });
  await page.navigate(url(path));
};
const count = () => page.evaluate(() => document.querySelector('[data-list-count], [data-group-count]')?.textContent?.trim() ?? '');
const waitFor = async (what: string) => {
  for (let i = 0; i < 100; i++) {
    if (await page.evaluate((code: string) => Boolean(new Function(`return ${code}`)()), what)) return;
    await Bun.sleep(50);
  }
  throw new Error(`never: ${what} (${await count()})`);
};

/** Everything a crawler reaches from `start` by links without a query, staying under `start`. */
async function crawl(start: string, isRow: (path: string) => boolean): Promise<Set<string>> {
  const rows = new Set<string>();
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const text = await html(queue.shift()!);
    for (const [, tag] of text.matchAll(/<a ([^>]*)>/g)) {
      const href = /href="([^"]*)"/.exec(tag!)?.[1] ?? '';
      if (!href.startsWith(`${start}/`) || href.includes('?') || /nofollow/.test(tag!)) continue;
      const path = decodeURI(href.split('#')[0]!);
      if (isRow(path)) rows.add(path);
      else if (!seen.has(path)) {
        seen.add(path);
        queue.push(path);
      }
    }
  }
  return rows;
}
const missing = (ids: (string | number)[], found: Set<string>, start: string) => ids.filter((id) => !found.has(`${start}/${id}`));

describe('a crawler still reaches every row', () => {
  test('persons', async () => {
    const found = await crawl('/en/personer', (p) => /^\/en\/personer\/[^/]+$/.test(p));
    const ids = (await getAllPersonsData('en')).map((p) => p.id);
    expect(ids.length).toBeGreaterThan(1800);
    expect(missing(ids, found, '/en/personer')).toEqual([]);
  });

  test('stories', async () => {
    const found = await crawl('/en/historier', (p) => /^\/en\/historier\/[^/]+$/.test(p));
    const ids = (await getAllStories('en')).map((s) => s.slug);
    expect(ids.length).toBeGreaterThan(1300);
    expect(missing(ids, found, '/en/historier')).toEqual([]);
  });

  test('numbers and parallels', async () => {
    const numbers = await crawl('/en/tall', () => true);
    expect(missing((await getAllNumberSymbolism('en')).map((n) => n.number), numbers, '/en/tall')).toEqual([]);
    const parallels = await crawl('/en/paralleller', () => true);
    expect(missing((await getGospelParallels('en')).map((p) => p.id), parallels, '/en/paralleller')).toEqual([]);
  });
});

test('the timeline has its search over the periods, and over what it finds (#497)', async () => {
  for (const [path, list] of [['/nb/tidslinje', 'class="tl-layers"'], ['/nb/tidslinje?q=david', 'data-list-result']] as const) {
    const page = await html(path);
    expect(page.indexOf('data-list-search')).toBeGreaterThan(page.indexOf('class="tl-walk"'));
    expect(page.indexOf(list)).toBeGreaterThan(page.indexOf('data-list-search'));
  }
});

test('no list is more than three screens when it opens on a phone', async () => {
  for (const path of ['/nb/personer', '/nb/historier', '/nb/tidslinje', '/nb/tall', '/de/personer', '/fi/historier']) {
    await open(path);
    const screens = await page.measure(() => document.querySelector('main, #main-content, body')!.scrollHeight / innerHeight);
    // The known stories with their pictures stand above the parts of the Bible (#409).
    const most = path.endsWith('/historier') ? 4 : 3;
    expect(`${path} ${screens <= most}`).toBe(`${path} true`);
  }
});

describe('a choice says how many it leaves', () => {
  test('persons: a role, a period, both, and a page that is not there', async () => {
    const all = await personRows();
    const kings = all.filter((p) => p.roles.includes('konge'));
    expect(await html('/en/personer/rolle/konge')).toContain(`${kings.length} people`);
    const inExile = kings.filter((p) => p.era === 'exile').length;
    expect(inExile).toBeGreaterThan(0);

    await open('/en/personer/rolle/konge');
    await page.evaluate(() => {
      const select = document.querySelector<HTMLSelectElement>('[data-list-choose]')!;
      select.value = 'exile';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await waitFor(`document.querySelector('[data-list-count]').textContent.trim() === '${inExile} people'`);
    expect(await page.evaluate(() => document.querySelectorAll('[data-list-rows] > a').length)).toBe(inExile);

    for (const path of ['/en/personer/side/0', '/en/personer/side/999', '/en/personer/rolle/keiser', '/en/personer/rolle/konge/side/9', '/en/historier/kategori/x', '/en/tidslinje/x', '/en/paralleller/x']) {
      expect(`${path} ${(await fetch(url(path))).status}`).toBe(`${path} 404`);
    }
  });

  test('every role has persons, every person a period we show, and every story a part', async () => {
    const persons = await personRows();
    expect(ROLE_KEYS.filter((k) => persons.filter((p) => p.roles.includes(k)).length < 4)).toEqual([]);
    expect(persons.filter((p) => !ERAS.includes(p.era)).map((p) => p.id)).toEqual([]);
    const parts = new Set(STORY_PARTS.map((p) => p.key));
    expect((await storyRows()).filter((s) => !parts.has(s.category)).map((s) => s.slug)).toEqual([]);
  });

  test('stories: a book', async () => {
    await open('/nb/historier/kategori/landnaam');
    const { says, shown, all } = await page.evaluate(() => {
      const rows = () => [...document.querySelectorAll<HTMLElement>('.story-tiles > a')].filter((r) => r.offsetParent).length;
      const all = rows();
      const judges = document.querySelector<HTMLButtonElement>('[data-group-chips] button[value="7"]')!;
      judges.click();
      return { says: parseInt(judges.querySelector('.fl-chip-count')!.textContent!, 10), shown: rows(), all };
    });
    expect(shown).toBe(says);
    expect(shown).toBeLessThan(all);
  });

  test('timeline: the important first, and all when asked, also for a link to one event', async () => {
    const shown = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.fl-expand')].filter((r) => r.offsetParent).length);
    await open('/nb/tidslinje/creation');
    const major = await shown();
    await page.evaluate(() => document.querySelector<HTMLInputElement>('.tl-all-box')!.click());
    const every = await shown();
    expect(major).toBeGreaterThan(3);
    expect(every).toBeGreaterThan(major);
    await page.navigate('about:blank');
    await open('/nb/tidslinje/creation#enoch-taken');
    await waitFor(`document.getElementById('enoch-taken').offsetParent !== null`);
  });
});

describe('the search in a list', () => {
  const type = (text: string) =>
    page.evaluate((q: string) => {
      const input = document.querySelector<HTMLInputElement>('form[data-list-search] input[name=q]')!;
      input.focus();
      input.value = q;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, text);
  const names = () => page.evaluate(() => [...document.querySelectorAll('[data-list-result] .fl-row-name, [data-list-result] .tile-digits')].map((n) => n.textContent!.trim()));

  test('answers while the reader types, keeps the focus, and says how many', async () => {
    await open('/nb/personer');
    await type('nikodemus');
    await waitFor(`location.search === '?q=nikodemus'`);
    expect((await names())[0]).toBe('Nikodemus');
    expect(await page.evaluate(() => (document.activeElement as HTMLInputElement).name)).toBe('q');
    expect(await page.evaluate(() => document.querySelector('p[role=status].sr-only')!.textContent)).toMatch(/^\s*\d+ treff\s*$/);
    await type('');
    await waitFor(`location.search === ''`);
    expect(await names()).toHaveLength(14); // God and the Holy Spirit above, and twelve people
  });

  test('a number gives that number first, though 12 also begins 120', async () => {
    await open('/nb/tall');
    await type('12');
    await waitFor(`location.search === '?q=12'`);
    const found = await names();
    expect(found[0]).toBe('12');
    expect(found.every((n) => n.startsWith('12'))).toBe(true);
  });

  test('«Show more» adds the next page below', async () => {
    await open('/nb/personer/side/1');
    await page.evaluate(() => document.querySelector<HTMLAnchorElement>('[data-list-more]')!.click());
    // The first nine are large pictures above the rows.
    await waitFor(`document.querySelectorAll('.person-tiles > a, [data-list-rows] > a').length === 200`);
    const hrefs = await page.evaluate(() => [...document.querySelectorAll('.person-tiles > a, [data-list-rows] > a')].map((a) => a.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(200);
  });

  test('without JavaScript the same address answers', async () => {
    const row = /class="fl-row-name">([^<]*)</;
    const tile = /story-tiles.*?<b>([^<]*)</s;
    for (const [path, first, name] of [['/nb/personer?q=nikodemus', 'nikodemus', row], ['/nb/historier?q=nikodemus', 'nikodemus', tile], ['/nb/tidslinje?q=ildovnen', 'ildovnen', row]] as const) {
      const text = await html(encodeURI(path));
      expect(text).toContain('noindex');
      expect(name.exec(text)?.[1]?.toLowerCase()).toContain(first);
    }
    expect(await html('/nb/personer?q=xqzz')).toContain('Ingen personer matcher');
  });

  test('best first: the name itself, then a beginning, then a part, then the text', () => {
    const rows = ['Johanan', 'Maria, mor til Johan', 'Johan', 'Peter'].map((n) => ({ n }));
    expect(find(rows, ' johan ', (r) => r.n, (r) => (r.n === 'Peter' ? 'venn av johan' : '')).map((r) => r.n)).toEqual(['Johan', 'Johanan', 'Maria, mor til Johan', 'Peter']);
    expect(find(rows, '  ', (r) => r.n, () => '')).toEqual([]);
    // From the start of a word, not inside one.
    expect(find([{ n: 'Manoah' }, { n: 'Noah' }, { n: 'Sem (Noahs sønn)' }], 'noa', (r) => r.n, () => '').map((r) => r.n)).toEqual(['Noah', 'Sem (Noahs sønn)']);
  });
});

describe('one parallel', () => {
  const visible = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.pa-text')].filter((s) => s.offsetParent).map((s) => s.dataset.gospel));

  test('phone: one gospel at a time, or two; wide: all that have it, and no empty column', async () => {
    await open('/nb/paralleller/genealogy');
    expect(await visible()).toEqual(['matthew']);
    await page.evaluate(() => document.querySelector<HTMLButtonElement>('.pa-tab[data-gospel=luke]')!.click());
    expect(await visible()).toEqual(['luke']);
    await page.evaluate(() => document.querySelector<HTMLInputElement>('[data-parallel-two]')!.click());
    expect(await visible()).toEqual(['matthew', 'luke']);
    await page.setViewport({ width: 1280, height: 900, mobile: false });
    await page.navigate(url('/nb/paralleller/genealogy'));
    expect(await visible()).toEqual(['matthew', 'luke']);
  });

  test('without JavaScript every text is there, whole', async () => {
    const text = await html('/nb/paralleller/genealogy');
    expect(text.match(/class="fl-verse"/g)).toHaveLength(17 + 16);
  });
});

test('a passage over two chapters names both', () => {
  const ref = { startChapter: 1, startVerse: 1, endChapter: 2, endVerse: 3 };
  expect(verseSpan(ref, 'nb')).toBe('1,1–2,3');
  expect(verseSpan({ ...ref, endChapter: 1 }, 'en')).toBe('1:1-3');
});

// The lists were drawn for a phone only, and stood as one in the middle of a
// large screen; the search page had two search fields (#362).
describe('on a large screen', () => {
  const wide = async (path: string) => {
    await page.setViewport({ width: 1280, height: 900 });
    await page.navigate(url(path));
  };

  test.each(['/nb/personer', '/nb/historier', '/nb/historier/kategori/patriarkene', '/nb/temaer', '/nb/tall', '/nb/profetier', '/nb/dager'])(
    '%s has rows beside each other, over the width of the page',
    async (path) => {
      await wide(path);
      const at = await page.measure(() => {
        const boxes = [...document.querySelectorAll<HTMLElement>('.site-main :is(.fl-row, .tile, .person-groups > a)')].filter((r) => r.checkVisibility()).map((r) => r.getBoundingClientRect());
        return { columns: new Set(boxes.map((b) => Math.round(b.left))).size, right: Math.max(...boxes.map((b) => b.right)), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect(at.columns).toBeGreaterThan(1);
      expect(at.right).toBeGreaterThan(1150);
      expect(at.over).toBe(0);
    },
  );

  test('the search page has one search field, on a large screen', async () => {
    await wide('/nb/sok?q=nåde');
    const fields = () => page.measure(() => [...document.querySelectorAll<HTMLElement>('.cmdk-form, .sr-form')].filter((f) => f.checkVisibility()).length);
    expect(await fields()).toBe(1);
    await wide('/nb/personer');
    expect(await fields()).toBe(2);
  });
});

test('every page begins at the edge of the logo on a wide screen', async () => {
  await page.setViewport({ width: 1440, height: 900 });
  const edges: Record<string, number> = {};
  for (const path of ['/nb/innstillinger', '/nb/om', '/nb/bidra', '/nb/tilgjengelighet', '/nb/finnes-ikke', '/nb/personer', '/nb/mine', '/nb/offline']) {
    await page.navigate(`${server.url.origin}${path}`);
    edges[path] = await page.measure(() =>
      Math.round(document.querySelector('h1')!.getBoundingClientRect().left - document.querySelector('.site-header-inner')!.getBoundingClientRect().left - parseFloat(getComputedStyle(document.querySelector('.site-header-inner')!).paddingLeft)),
    );
  }
  expect(Object.entries(edges).filter(([, off]) => Math.abs(off) > 2)).toEqual([]);
});

test('the known stories fill the first screen of 1440 × 900, and all the parts of the Bible follow', async () => {
  await page.setViewport({ width: 1440, height: 900 });
  await page.navigate(`${server.url.origin}/nb/historier`);
  const at = await page.measure(() => ({
    known: Math.max(...[...document.querySelectorAll('.story-tiles > a')].map((a) => a.getBoundingClientRect().bottom)) / innerHeight,
    parts: document.querySelectorAll('.tile-scene').length,
  }));
  expect(at.known).toBeLessThan(1.15);
  expect(at.parts).toBe(16);
});
