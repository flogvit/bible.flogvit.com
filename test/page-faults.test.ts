// The faults measured on the live pages before the redesign (#327), each in the
// state a reader meets it: the search open, a filter pressed, the plus notice up.
//
// Real Chrome: every one of them was invisible in the served HTML. The labels
// were there and hidden by a stylesheet, the buttons were there and did nothing,
// the notice was there and lay on top of the bottom bar.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { booksData, bookName } from '../src/lib/books-data.ts';
import { readingDayNames } from '../src/routes/pages/overview.tsx';
import { withoutRefCodes } from '../src/views/inline-refs.tsx';
import { Chrome, type Page } from './chrome-cdp.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const PHONE = { width: 390, height: 844 };
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

const open = async (path: string, viewport = PHONE) => {
  await page.setViewport(viewport);
  await page.navigate(`http://localhost:${server.port}${path}`);
};
const html = async (path: string) => (await app.request(path)).text();

beforeAll(async () => {
  await initBooks();
  server = Bun.serve({ port: 0, fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

/** Visible controls inside `root` whose middle point belongs to something else. */
function covered(root: string): string[] {
  const out: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(`${root} a, ${root} button`)) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || el.getAttribute('aria-disabled') === 'true') continue;
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    const hit = document.elementFromPoint(x, y);
    if (hit !== el && !el.contains(hit)) out.push(`${el.textContent?.trim()} <- ${hit?.className}`);
  }
  return out;
}

/** Words inside `selector` that run over more than one line. */
function brokenWords(selector: string): string[] {
  const out: string[] = [];
  for (const el of document.querySelectorAll(selector)) {
    const node = el.firstChild!;
    for (const m of node.textContent!.matchAll(/\S+/g)) {
      const r = document.createRange();
      r.setStart(node, m.index);
      r.setEnd(node, m.index + m[0].length);
      if (new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size > 1) out.push(m[0]);
    }
  }
  return out;
}

describe('on a phone', () => {
  test('quick search shows the text of every hit', async () => {
    await open('/nb');
    await page.evaluate(() => (document.querySelector('.cmdk-trigger') as HTMLElement).click());
    const widths = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.cmdk-row .cmdk-label')].map((e) => e.getBoundingClientRect().width),
    );
    expect(widths.length).toBeGreaterThan(5);
    expect(Math.min(...widths)).toBeGreaterThan(40);
  });

  for (const width of [320, 390]) {
    test(`the plus notice covers neither its own buttons nor the bottom bar (${width} px)`, async () => {
      await open('/nb/1mos/1', { width, height: 844 });
      await page.evaluate(() => (window as unknown as { fvPlus: { cta(w: string): void } }).fvPlus.cta('Favoritter'));
      expect(await page.evaluate(covered, '.plus-cta')).toEqual([]);
      expect(await page.evaluate(covered, '.mobile-toolbar')).toEqual([]);
    });

    test(`«mark selection as read» can be pressed below the header (${width} px)`, async () => {
      await open('/nb/ps/119', { width, height: 844 });
      await page.evaluate(() => {
        const verses = document.querySelectorAll<HTMLElement>('.verse[data-verse-num]');
        verses[60]!.scrollIntoView({ block: 'center', behavior: 'instant' });
        getSelection()!.selectAllChildren(verses[60]!.querySelector('.verse-text')!);
      });
      await Bun.sleep(300);
      const box = await page.evaluate(() => {
        const b = document.querySelector<HTMLElement>('[data-mark-selection-read]')!;
        const r = b.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { onTop: hit === b, top: r.top, header: document.querySelector('.site-header')!.getBoundingClientRect().bottom };
      });
      expect(box.onTop).toBe(true);
      expect(box.top).toBeGreaterThanOrEqual(box.header);
    });
  }

  test('the tabs in the verse details do not lie on top of each other', async () => {
    await open('/nb/1mos/1');
    const overlaps = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>('.vd-tabs')!;
      for (let p: HTMLElement | null = row; p; p = p.parentElement) p.hidden = false;
      const box = document.createElement('div');
      box.style.width = '350px';
      document.body.append(box);
      box.append(row);
      const tabs = [...row.querySelectorAll<HTMLElement>('.vd-tab')];
      return { n: tabs.length, cut: tabs.filter((t) => t.scrollWidth > t.clientWidth + 1).map((t) => t.textContent) };
    });
    expect(overlaps.n).toBeGreaterThan(3);
    expect(overlaps.cut).toEqual([]);
  });

  test('a reading day keeps its date inside the card, and its name in whole words', async () => {
    await open('/nb/lesetekster', { width: 320, height: 693 });
    // 150 % text, the size that pushed the date out.
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '24px';
    });
    const out = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.reading-text-card')]
        .filter((c) => [...c.children].some((k) => k.getBoundingClientRect().right > c.getBoundingClientRect().right))
        .map((c) => c.textContent),
    );
    expect(out).toEqual([]);
    expect(await page.evaluate(brokenWords, '.reading-text-name')).toEqual([]);
  });

  test('settings show the text size that applies', async () => {
    await open('/nb/innstillinger');
    expect(await page.evaluate(() => (document.querySelector('[data-setting="fontSize"]') as HTMLSelectElement).value)).toBe('medium');
  });

  test('no label in settings is broken inside a word', async () => {
    for (const width of [320, 390]) {
      await open('/nb/innstillinger', { width, height: 844 });
      const broken = await page.evaluate(brokenWords, '.settings-row > span:first-child');
      expect(broken).toEqual([]);
    }
  });

  test('a page heading fits on its line', async () => {
    await open('/nb/tilgjengelighet');
    const lines = await page.evaluate(() => {
      const r = document.createRange();
      r.selectNodeContents(document.querySelector('h1')!);
      return new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size;
    });
    expect(lines).toBe(1);
  });
});

describe('filter buttons', () => {
  /** Press every button and count what is left; the list must follow the button. */
  const sweep = (list: string, card: string, buttons: string) =>
    page.evaluate(
      (l, c, b) => {
        const cards = [...document.querySelectorAll<HTMLElement>(`${l} ${c}`)];
        return [...document.querySelectorAll<HTMLElement>(b)].map((btn) => {
          btn.click();
          return { value: btn.dataset.value, shown: cards.filter((x) => !x.hidden).length, all: cards.length };
        });
      },
      list,
      card,
      buttons,
    );

  for (const path of ['/nb/paralleller', '/nb/historier']) {
    test(`${path}: every button shows some, never all`, async () => {
      await open(path);
      const [all, ...rest] = await sweep('[data-card-list]', '[data-cat]', '[data-card-catfilter] button');
      expect(all!.shown).toBe(all!.all);
      expect(rest.length).toBeGreaterThan(3);
      expect(rest.filter((r) => r.shown === 0 || r.shown === r.all)).toEqual([]);
      // Every card is under a button.
      expect(rest.reduce((n, r) => n + r.shown, 0)).toBe(all!.all);
    });
  }

  test('/nb/personer: every role has persons', async () => {
    await open('/nb/personer');
    const roles = await sweep('#person-list', '.persons-card', '[data-filter="role"] button');
    expect(roles.length).toBeGreaterThan(100);
    expect(roles.filter((r) => r.shown === 0)).toEqual([]);
  });

  test('the story buttons have the same look as elsewhere', async () => {
    await open('/nb/historier');
    const radius = await page.evaluate(() => getComputedStyle(document.querySelector('[data-card-catfilter] button')!).borderRadius);
    expect(radius).not.toBe('0px');
  });
});

describe('text', () => {
  test('no bracket codes on the story cards or in the description of a story', async () => {
    for (const locale of ['nb', 'en']) {
      const list = await html(`/${locale}/historier`);
      expect(list.replace(/data-search="[^"]*"/g, '')).not.toMatch(/\[(ref|vers|person|tema):/);
    }
    expect(withoutRefCodes('He rose. [ref:Joh 20:1|John 20:1]')).toBe('He rose.');
    expect(withoutRefCodes('He rose ([ref:Joh 20:1]). Then')).toBe('He rose. Then');
    expect(withoutRefCodes('As in [ref:Joh 20:1|John 20:1] he rose.')).toBe('As in John 20:1 he rose.');
  });

  test('one name per reading day, however the source spaces it', () => {
    expect(readingDayNames([{ name: 'Julenatt /Ottesang' }, { name: 'Julenatt / Ottesang' }])).toBe('Julenatt / Ottesang');
    expect(readingDayNames([{ name: 'Julenatt' }, { name: 'Juledag' }])).toBe('Julenatt · Juledag');
  });

  test('a day the source has twice shows its readings once', async () => {
    const page = await html('/nb/lesetekster/2026-12-25');
    expect(page.match(/Mika 5,1-4a/g)).toHaveLength(1);
    // The other service that day is still there.
    expect(page).toContain('Joh 1,1-14');
  });

  test('the last chapter leads to the next book by its name in the page language, also in the bottom bar', async () => {
    const exodus = booksData.find((b) => b.id === 2)!;
    const page = await html('/de/1mos/50');
    const footer = page.slice(page.indexOf('chapter-footer'));
    expect(footer).toContain(`${bookName(exodus, 'de')} →`);
    expect(page).toMatch(/href="\/de\/2mos\/1[^"]*"[^>]*class="mt-nav\s*"/);
    // Revelation 22 is the end: no next book.
    expect(await html('/de/åp/22')).toContain('aria-disabled="true"');
  });

  test('a typed reference opens the passages', async () => {
    const page = await html(`/nb/tekst?refs=${encodeURIComponent('Joh 3,16; Rom 8,28-30')}`);
    expect(page.match(/class="text-passage"/g)).toHaveLength(2);
    expect(page).toContain('8:28-30');
  });
});
