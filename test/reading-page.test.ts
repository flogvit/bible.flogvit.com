// The reading page (#337): the text comes first, a verse opens where it is
// pressed, and what there is about it is fetched then. Measured in Chrome, since
// where the text starts and what a press does are not in the HTML.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const PHONE = { width: 390, height: 844 };
const WIDE = { width: 1440, height: 900, mobile: false };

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
const html = async (path: string) => (await fetch(url(path))).text();
const run = <T>(body: string) =>
  page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
/** Until `condition` holds in the page, at most 20 s. */
const until = (condition: string) => `for (let i = 0; i < 200 && !(${condition}); i++) await new Promise((r) => setTimeout(r, 100));`;

describe('the text comes first', () => {
  // The band with the name of the chapter (#392) stands above it, and the row
  // of those who are in the chapter (#409), which is one row of faces, and one of buttons.
  // On a phone the band has a line for the verse of its drawing too (#642).
  for (const [name, viewport, within] of [['phone', PHONE, 226], ['wide screen', WIDE, 255]] as const) {
    test(`${name}: the first verse starts within ${within} px, with and without an insight above it`, async () => {
      await page.setViewport(viewport);
      for (const path of ['/nb/joh/3', '/nb/joh/4', '/en/ps/23']) {
        await page.navigate(url(path));
        const top = await run<number>(`return document.querySelector('#v1').getBoundingClientRect().top;`);
        const who = await run<number>(`return [...document.querySelectorAll('.who, .figs-text')].filter((w) => w.checkVisibility()).reduce((h, w) => h + w.getBoundingClientRect().height + 16, 0);`);
        expect(who, path).toBeLessThan(220);
        expect(top - who, path).toBeLessThan(within);
        expect(top, path).toBeGreaterThan(50);
      }
    });
  }

  test('a chapter page is under 100 kB compressed, also the longest', async () => {
    for (const path of ['/nb/joh/3', '/nb/sal/119', '/nb/jes/1']) {
      expect(Bun.gzipSync(Buffer.from(await html(path))).length, path).toBeLessThan(100_000);
    }
  });
});

describe('a verse opens where it is pressed', () => {
  const OPEN = `document.querySelector('#v16 .verse-text').click(); ${until(`document.querySelector('[data-verse-panel] [data-block-id="references"]')`)}`;

  for (const [name, viewport] of [['phone', PHONE], ['wide screen', WIDE]] as const) {
    test(`${name}: a press in the text opens it with its references; the same press closes it`, async () => {
      await page.setViewport(viewport);
      await page.navigate(url('/nb/joh/3'));
      const before = await run<boolean>(`return document.querySelector('[data-verse-panel]').getClientRects().length > 0;`);
      const m = await run<{ title: string; marked: string[]; rows: string[]; top: number; covered: number; closed: boolean }>(`
        ${OPEN}
        const panel = document.querySelector('[data-verse-panel]');
        await Promise.all(panel.getAnimations().map((a) => a.finished));
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50)));
        const verse = document.querySelector('#v16').getBoundingClientRect();
        const box = panel.getBoundingClientRect();
        const m = {
          title: panel.querySelector('[data-verse-title]').textContent,
          marked: [...document.querySelectorAll('.verse.is-open')].map((v) => v.id),
          rows: [...panel.querySelectorAll('.fl-drill')].filter((r) => r.getClientRects().length).map((r) => r.dataset.blockId ?? 'commentary'),
          top: verse.top,
          covered: box.left < verse.right && box.top < verse.bottom ? verse.bottom - box.top : 0,
        };
        document.querySelector('#v16 .verse-text').click();
        return { ...m, closed: panel.getClientRects().length === 0 };`);
      expect(before).toBe(false);
      expect(m.title).toBe('Johannes 3,16');
      expect(m.marked).toEqual(['v16']);
      expect(m.rows).toContain('references');
      expect(m.rows).toContain('original');
      expect(m.top).toBeGreaterThanOrEqual(0);
      expect(m.covered).toBe(0);
      expect(m.closed).toBe(true);
    });
  }

  test('nothing about a verse is in the page before it is opened', async () => {
    const chapter = await html('/nb/joh/3');
    expect(chapter).not.toContain('data-block-id="references"');
    expect(chapter).not.toContain('data-cm-parts');
  });

  test('copy and share stand outside what is marked plus; favourite, note and list inside', async () => {
    const chapter = await html('/nb/joh/3');
    const panel = chapter.slice(chapter.indexOf('data-verse-panel'));
    const plus = panel.slice(panel.indexOf('<fieldset'), panel.indexOf('</fieldset>'));
    const actions = (s: string) => [...s.matchAll(/data-verse-action="(\w+)"/g)].map((m) => m[1]);
    expect(plus).toContain('<legend>plus</legend>');
    expect(actions(plus)).toEqual(['favorite', 'note', 'lists']);
    expect(actions(panel)).toEqual(['copy', 'share', 'favorite', 'note', 'lists']);
  });

  test('without JavaScript the verse number leads to the same rows, in every language', async () => {
    for (const locale of LOCALES) {
      const chapter = await html(`/${locale}/joh/3`);
      const [, name, value] = /<div id="v16"[^>]*><button class="verse-number" form="verse-details" name="([^"]+)" value="([^"]+)"/.exec(chapter) ?? [];
      const action = /<form id="verse-details" action="([^"]+)"/.exec(chapter)?.[1];
      expect(await html(`${action}?${name}=${value}`), locale).toContain('data-block-id="references"');
    }
  });

  test('a verse that does not exist is 404', async () => {
    for (const ref of ['joh-3-99', 'joh-99-1', 'finnesikke-1-1', 'joh-3']) {
      expect((await fetch(url(`/nb/vers/${ref}`))).status, ref).toBe(404);
    }
  });
});

test('crawlers are asked to leave the verse pages, and nothing else on the way', async () => {
  const robots = await html('/robots.txt');
  expect(robots).toContain('Disallow: /*/vers/');
  expect('/nb/verslister').not.toMatch(/\/vers\//);
});

describe('the commentary is fetched when a part is opened', () => {
  test('a shared link to a part opens it in the chapter', async () => {
    await page.setViewport(PHONE);
    const part = /kommentar#(cm-mhc-[\w-]+)"/.exec(await html('/nb/joh/3'))![1]!;
    await page.navigate('about:blank');
    await page.navigate(url(`/nb/joh/3#${part}`));
    const m = await run<{ open: boolean; id: string; length: number }>(`
      ${until(`document.querySelector('.cm-read[data-current]')`)}
      const now = document.querySelector('.cm-read[data-current]');
      return { open: document.querySelector('[data-cm-reader]').open, id: now?.id, length: now?.textContent.length ?? 0 };`);
    expect(m.open).toBe(true);
    expect(m.id).toBe(part);
    expect(m.length).toBeGreaterThan(500);
  });

  test('without JavaScript the link leads to the text on its own page', async () => {
    const link = /href="(\/nb\/joh\/3\/kommentar)#(cm-mhc-[\w-]+)"/.exec(await html('/nb/joh/3'))!;
    expect(await html(link[1]!)).toContain(`id="${link[2]}"`);
  });

  test('a chapter that does not exist has no commentary page', async () => {
    expect((await fetch(url('/nb/joh/99/kommentar'))).status).toBe(404);
  });
});

test('wide screen: the small covers of the group carry their short names, whole, in every language (#415)', async () => {
  await page.setViewport(WIDE);
  const wrong: string[] = [];
  let seen = 0;
  // One book from each group.
  for (const slug of ['1mos', 'jos', 'job', 'jes', 'hos', 'matt', 'rom', 'hebr'])
    for (const locale of LOCALES) {
      await page.navigate(url(`/${locale}/${slug}/1`));
      const { count, cut } = await run<{ count: number; cut: string[] }>(`
        await document.fonts.ready;
        const covers = [...document.querySelectorAll('.rd-left .rd-grid-books .is-near')];
        const cut = covers.filter((cover) => {
          const range = document.createRange();
          range.selectNodeContents(cover.querySelector('.rd-abbr'));
          const name = range.getBoundingClientRect(), box = cover.getBoundingClientRect(), art = cover.querySelector('svg').getBoundingClientRect();
          return !name.width || name.left < box.left || name.right > box.right || name.bottom > art.top + 1;
        });
        return { count: covers.length, cut: cut.map((cover) => cover.textContent) };`);
      seen += count;
      wrong.push(...cut.map((name) => `${locale}: ${name}`));
    }
  expect(wrong).toEqual([]);
  expect(seen).toBeGreaterThanOrEqual(8 * 60);
});

test('wide screen: a small cover keeps its colours under the pointer, so its name can be read (#420)', async () => {
  await page.setViewport(WIDE);
  for (const theme of ['light', 'dark']) {
    await page.navigate(url('/nb/1kor/5'));
    const look = (selector: string) => run<{ x: number; y: number; over: boolean; colours: string[]; frame: string }>(`
      document.documentElement.dataset.theme = ${JSON.stringify(theme)};
      const el = document.querySelector(${JSON.stringify(selector)}), box = el.getBoundingClientRect(), css = getComputedStyle(el);
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, over: el.matches(':hover'), colours: [css.backgroundColor, css.color], frame: css.boxShadow };`);
    const cover = '.rd-left .rd-grid-books .is-near:not([aria-current])';
    await page.mouseMove(1, 1);
    const before = await look(cover);
    await page.mouseMove(before.x, before.y);
    const under = await look(cover);
    expect([before.over, under.over]).toEqual([false, true]);
    expect(under.colours).toEqual(before.colours);
    expect(under.frame).not.toBe(before.frame);
    // A chapter number still gets its background.
    const number = '.rd-left [data-picker-grid] .rd-cell:not([aria-current])';
    const chapter = await look(number);
    await page.mouseMove(chapter.x, chapter.y);
    expect((await look(number)).colours[0]).not.toBe(chapter.colours[0]);
  }
});
