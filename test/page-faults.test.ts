// The faults measured on the live pages before the redesign (#327), each in the
// state a reader meets it: the search open, a filter pressed, the plus notice up.
//
// Real Chrome: every one of them was invisible in the served HTML. The labels
// were there and hidden by a stylesheet, the buttons were there and did nothing,
// the notice was there and lay on top of the bottom bar.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { LOCALES } from '../src/lib/i18n.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { booksData, bookName } from '../src/lib/books-data.ts';
import { withoutRefCodes } from '../src/views/inline-refs.tsx';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const PHONE = { width: 390, height: 844 };
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

const open = async (path: string, viewport = PHONE) => {
  await page.setViewport(viewport);
  await page.navigate(`${server.url.origin}${path}`);
};
const html = async (path: string) => (await app.request(path)).text();

beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: withRootSize(app.fetch) });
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

  test('what one can do with a verse stands side by side, uncut, in every language', async () => {
    for (const locale of LOCALES) {
      await open(`/${locale}/1mos/1`, { width: 320, height: 693 });
      const cut = await page.evaluate(() => {
        (document.querySelector('#v1 .verse-text') as HTMLElement).click();
        const all = [...document.querySelectorAll<HTMLElement>('.rd-action')];
        return { n: all.filter((b) => b.getClientRects().length).length, cut: all.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent) };
      });
      expect(cut, locale).toEqual({ n: 5, cut: [] });
    }
  });

  test('a reading day keeps its date inside the card, and its name in whole words', async () => {
    // 150 % text, the size that pushed the date out.
    await open('/nb/dager?root=24px', { width: 320, height: 693 });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('24px');
    const out = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.fl-link-row')]
        .filter((c) => [...c.children].some((k) => k.getBoundingClientRect().right > c.getBoundingClientRect().right))
        .map((c) => c.textContent),
    );
    expect(out).toEqual([]);
    expect(await page.evaluate(brokenWords, '.fl-link-row .fl-row-name')).toEqual([]);
    for (const [path, names] of [['/nb/historier', '.story-tiles b'], ['/nb/temaer', '.person-groups b'], ['/en/temaer', '.person-groups b']] as const) {
      await open(`${path}?root=24px`, { width: 320, height: 693 });
      expect(await page.evaluate(brokenWords, names), path).toEqual([]);
    }
  });

  test('only a long word in the name of a theme is divided', async () => {
    for (const path of ['/nb/temaer', '/en/temaer']) {
      await open(path);
      expect((await page.evaluate(brokenWords, '.person-groups b')).filter((word) => word.length < 12), path).toEqual([]);
    }
  });

  test('settings show the text size that applies', async () => {
    await open('/nb/innstillinger');
    expect(await page.measure(() => (document.querySelector('[data-setting="fontSize"]:checked') as HTMLInputElement).value)).toBe('medium');
  });

  test('no label in settings is broken inside a word', async () => {
    for (const width of [320, 390]) {
      await open('/nb/innstillinger', { width, height: 844 });
      const broken = await page.measure(brokenWords, '.set-label');
      expect(broken).toEqual([]);
    }
  });

  test('a page heading fits on its line', async () => {
    await open('/nb/tilgjengelighet');
    const lines = await page.measure(() => {
      const r = document.createRange();
      r.selectNodeContents(document.querySelector('h1')!);
      return new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size;
    });
    expect(lines).toBe(1);
  });
});

describe('choice of group', () => {
  /** Make every choice and count what is left; the list must follow it. */
  for (const path of ['/nb/paralleller', '/nb/profetier', '/nb/historier/kategori/kongetiden']) {
    test(`${path}: every choice shows some, never all, and as many as it says`, async () => {
      await open(path);
      const { all, groups } = await page.evaluate(() => {
        const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-group-chips] button')];
        const rows = [...document.querySelectorAll<HTMLElement>('[data-group] :is(.fl-row, .pa-row, .story-tiles > a)')];
        const shown = (chip: HTMLButtonElement) => {
          chip.click();
          return rows.filter((r) => r.offsetParent).length;
        };
        return {
          all: shown(chips[0]!),
          groups: chips.slice(1).map((o) => ({ value: o.value, says: Number(o.querySelector('.fl-chip-count')!.textContent), shown: shown(o) })),
        };
      });
      expect(groups.length).toBeGreaterThan(3);
      expect(groups.filter((g) => g.shown === 0 || g.shown === all || g.shown !== g.says)).toEqual([]);
      expect(groups.reduce((n, g) => n + g.shown, 0)).toBe(all);
    });
  }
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

  test('a day the source has twice shows its readings once', async () => {
    const page = await html('/nb/lesetekster/2026-12-25');
    expect(page.match(/Mika 5,1–4a/g)).toHaveLength(1);
    // The other service that day is still there.
    expect(page).toContain('Joh 1,1–14');
  });

  test('the last chapter leads to the next book by its name in the page language, also in the bottom bar', async () => {
    const page = await html('/de/1mos/50');
    const end = page.slice(page.indexOf('class="rd-end"'));
    expect(end).toMatch(/<a class="rd-next book-2" href="\/de\/2mos\/1"/);
    expect(end).toContain('<span class="rd-next-name">2. Mose 1</span>');
    expect(page).toMatch(/<a [^>]*class="rd-step rd-step-forward"[^>]*aria-label="[^"]*2\. Mose 1"/);
    // Revelation 22 is the end: no next book.
    expect(await html('/de/åp/22')).toContain('aria-disabled="true"');
  });

  test('a typed reference opens the passages', async () => {
    const page = await html(`/nb/tekst?refs=${encodeURIComponent('Joh 3,16; Rom 8,28-30')}`);
    expect(page.match(/class="text-passage"/g)).toHaveLength(2);
    expect(page).toContain('8:28-30');
  });
});
