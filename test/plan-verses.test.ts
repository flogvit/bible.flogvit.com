// Making a reading plan day by day (#582): verses are chosen by pressing them, days come from a
// list, content is put into the text of a day, days are dragged, and verses come in from a chapter.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import type { ContentHit } from '../src/lib/content-search.ts';
import { closeSql } from '../src/lib/db.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { contentPath } from '../src/views/inline-refs.tsx';
// @ts-expect-error — shared client module without types
import { contentRef, contentTag } from '../public/js/content-refs.js';
// @ts-expect-error — shared client module without types
import { pickVerse, setChapter, versesOf } from '../public/js/own-plans.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

describe('choosing verses', () => {
  test('the first and the last take those between, and a chosen one goes out', () => {
    const passage = [3, 6].reduce((c: number[], v) => pickVerse(c, v), []);
    expect(passage).toEqual([3, 4, 5, 6]);
    expect(pickVerse(passage, 1)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(pickVerse(passage, 4)).toEqual([3, 5, 6]);
    expect(pickVerse([3], 3)).toEqual([]);
  });
  test('verses that do not follow on are places of their own, and the chapter keeps its turn', () => {
    const day = [{ bookId: 19, chapter: 23 }, { bookId: 43, chapter: 3 }, { bookId: 45, chapter: 8 }];
    const changed = setChapter(day, 43, 3, [16, 17, 21]);
    expect(changed).toEqual([day[0], { bookId: 43, chapter: 3, start: 16, end: 17 }, { bookId: 43, chapter: 3, start: 21, end: 21 }, day[2]]);
    expect(versesOf(changed, 43, 3)).toEqual([16, 17, 21]);
    expect(setChapter(changed, 43, 3, [])).toEqual(day);
  });
});

describe('what can be put in', () => {
  const app = createApp();
  const find = async (q: string) => ((await (await app.request(`/api/content?q=${encodeURIComponent(q)}&lang=nb`)).json()) as { hits: ContentHit[] }).hits;
  beforeAll(initBooks);
  test('what is named like the query comes first, and what only mentions it is not there', async () => {
    const hits = await find('noah');
    expect(hits[0]).toMatchObject({ kind: 'person', id: 'noah' });
    expect(hits.map((h) => h.id)).not.toContain('abel');
    expect((await find('7')).filter((h) => h.kind === 'tall').map((h) => h.id)).toEqual(['7']);
  });
  test('every hit leads to a page that is there', async () => {
    const hits = (await Promise.all(['noah', 'påske', 'nåde', 'messias', '12'].map(find))).flat().filter((h) => !h.plain);
    expect(hits).toContainEqual(expect.objectContaining({ kind: 'ord', id: 'nade', title: 'Nåde' }));
    expect(new Set(hits.map((h) => h.kind)).size).toBeGreaterThanOrEqual(6);
    for (const { kind, id } of hits) expect([kind, id, (await app.request(`/nb${contentPath(kind, id)}`.split('#')[0]!)).status]).toEqual([kind, id, 200]);
  });
  test('a word with an article is that article once, and one without is its explanation', async () => {
    const pakt = (await find('pakt')).filter((h) => h.kind === 'ord' && h.title.toLowerCase() === 'pakt');
    expect(pakt).toEqual([expect.objectContaining({ id: 'pakt' })]);
    expect(pakt[0]!.plain).toBeUndefined();
    const plain = (await find('messias')).filter((h) => h.plain);
    expect(plain.length).toBeGreaterThan(0);
    for (const h of plain) expect(h.line).not.toBe('');
  });
  test('what is written is read back', () => {
    const tag = contentTag({ kind: 'historie', id: 'noahs-flom', title: 'Noah [og] | arken' });
    expect(contentRef(` ${tag} `)).toEqual({ kind: 'historie', id: 'noahs-flom', name: 'Noah og arken' });
    expect(contentRef(`Se ${tag}`)).toBeNull();
  });
});

describe('on the pages', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
  const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
  const START = `document.cookie = 'fv-auth=2; path=/'; const $ = (s) => document.querySelector(s); const all = (s) => [...document.querySelectorAll(s)];
    const until = async (f) => { for (let i = 0; i < 100; i++) { const v = f(); if (v) return v; await new Promise((r) => setTimeout(r, 50)); } throw new Error('never: ' + f); };
    const type = (n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); };
    const saved = () => JSON.parse(localStorage.getItem('bible-reading-plans') ?? '[]')[0];
    const shown = document.querySelector('[data-mine-in]'); if (shown) shown.hidden = false; `;
  type Plan = { id: string; readings: { day: number; chapters: object[]; text?: string }[] };
  const kept = () => run<Plan>(`return JSON.parse(localStorage.getItem('bible-reading-plans'))[0];`);
  const verse = (n: number) => `(await until(() => $('[data-pick-list] [data-verse="${n}"] button'))).click();`;

  beforeAll(async () => {
    await initBooks();
    const app = withRootSize(createApp().fetch);
    server = startServer({
      async fetch(req) {
        const answer = await app(req);
        const res = new Response(answer.body, answer);
        res.headers.delete('set-cookie');
        return res;
      },
    });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
    await closeSql();
  }, 30_000);

  test('a book, a chapter and its verses are pressed, and changed from the place', async () => {
    await go('/nb/leseplan/ny');
    const seen = await run<string[]>(`${START} type($('[data-pe-name]'), 'Trøst'); $('[data-pe-add]').click();
      const book = $('[data-pick-book]'); book.value = '43'; book.dispatchEvent(new Event('change', { bubbles: true }));
      $('[data-pick-chapters] button:nth-child(3)').click();
      const whole = $('[data-places]').textContent; ${verse(16)} ${verse(18)}
      const text = $('[data-pick-list] [aria-pressed="true"]').textContent;
      await until(() => saved()?.readings[0].chapters[0]?.end === 18);
      return [whole, $('[data-places]').textContent, text];`);
    expect(seen.slice(0, 2)).toEqual(['Johannes 3✕', 'Johannes 3,16–18✕']);
    expect(seen[2]).toContain('For så høyt');
    // Later, from the place itself.
    const { id } = await kept();
    await go(`/nb/leseplan/egen/${id}/rediger`);
    await run(`${START} (await until(() => $('.pe-head'))).click(); $('.pe-chip button').click(); ${verse(17)} await until(() => saved().readings[0].chapters.length === 2);`);
    expect((await kept()).readings[0]!.chapters).toEqual([{ bookId: 43, chapter: 3, start: 16, end: 16 }, { bookId: 43, chapter: 3, start: 18, end: 18 }]);
  });

  test('a list is a day a line, from what is written and from a list the reader has', async () => {
    await run(`localStorage.setItem('bible-verse-lists', JSON.stringify([{ id: 'l', name: 'Håp', refs: ['rom-8-28', 'jer-29-11-13'], updatedAt: 1 }]));`);
    await go(`/nb/leseplan/egen/${(await kept()).id}/rediger`);
    const wrong = await run<string>(`${START} const lines = $('[data-pe-list]'); type(lines, 'Sal 23; Joh 14\\nTull 3'); $('[data-pe-list-form]').requestSubmit();
      return until(() => $('[data-pe-list-answer]').textContent);`);
    expect(wrong).toContain('Tull 3');
    expect((await kept()).readings).toHaveLength(1);
    await run(`${START} type($('[data-pe-list]'), 'Sal 23; Joh 14'); const from = $('[data-pe-from]'); from.value = '0'; from.dispatchEvent(new Event('change', { bubbles: true }));
      $('[data-pe-list-form]').requestSubmit(); await until(() => saved().readings.length === 4);`);
    expect((await kept()).readings.slice(1).map((d) => d.chapters)).toEqual([
      [{ bookId: 19, chapter: 23 }, { bookId: 43, chapter: 14 }], [{ bookId: 45, chapter: 8, start: 28, end: 28 }], [{ bookId: 24, chapter: 29, start: 11, end: 13 }],
    ]);
  });

  test('a story is put into the text, and is a card where the plan is read', async () => {
    await run(`${START} $('.pe-head').click(); type($('[data-text]'), 'Les denne:');
      const find = $('[data-insert] input'); type(find, 'noahs pakt');
      (await until(() => all('.ins-hit').find((b) => b.textContent.includes('Fortelling')))).click(); await until(() => saved().readings[0].text?.includes('[historie:'));`);
    const { id, readings } = await kept();
    expect(readings[0]!.text).toMatch(/^Les denne:\n\n\[historie:noahs-pakt[^|]*\|[^\]]+\]$/);
    await go(`/nb/leseplan/egen/${id}`);
    const card = await run<string[]>(`${START} const a = await until(() => $('.pl-days .ms-card')); return [a.getAttribute('href'), a.firstChild.textContent];`);
    expect(card).toEqual([expect.stringContaining('/nb/historier/noahs-pakt'), 'Fortelling']);
  });

  test('a day that is some verses is read where the plan is', async () => {
    expect(await run<string>(`${START} $('[data-plan-start] button').click(); await until(() => !$('[data-plan-today]').hidden);
      return until(() => $('[data-plan-text] .mv-text').textContent);`)).toContain('For så høyt');
  });

  test('a day is dragged past the others, and Escape puts it back', async () => {
    const { id, readings } = await kept();
    await go(`/nb/leseplan/egen/${id}/rediger`);
    const drag = (last: string) => run(`${START} const rows = () => all('[data-pe-days] > li'); await until(() => rows().length);
      rows()[0].scrollIntoView({ block: 'center' }); const at = (n) => n.getBoundingClientRect(); const h = $('.pe-handle');
      const ev = (type, y) => h.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: at(h).x, clientY: y, button: 0 }));
      ev('pointerdown', at(h).y + 5); ev('pointermove', at(rows()[2]).bottom - 2); ${last}`);
    const order = async () => (await kept()).readings.map((d) => d.day);
    await drag(`dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); ev('pointerup', 0);`);
    expect(await run<string[]>(`return [...document.querySelectorAll('[data-pe-days] > li')].map((l) => l.dataset.day);`)).toEqual(readings.map((d) => String(d.day)));
    await drag(`ev('pointerup', at(rows()[2]).bottom - 2);`);
    expect(await order()).toEqual([2, 3, 1, 4]);
  });

  test('verses that are chosen in a chapter are put in the plan from there', async () => {
    await go('/nb/rom/8');
    const said = await run<string>(`${START} $('[data-verse-open]').click(); $('[data-verse-more]').click();
      $('[data-plans-list] button').click(); return $('[data-plans-said]').textContent;`);
    expect(said).toBe('Leses på dag 5 i «Trøst».');
    expect((await kept()).readings.at(-1)!.chapters).toEqual([{ bookId: 45, chapter: 8, start: 1, end: 2 }]);
    await run(`${START} all('[data-plans-list] button')[1].click();`);
    expect((await kept()).readings.at(-1)!.chapters).toHaveLength(2);
  });

  test('nothing is wider than a small phone with large text, in any language', async () => {
    await page.setViewport({ width: 320, height: 700 });
    const { id } = await kept();
    for (const lang of LOCALES) {
      await go(`/${lang}/leseplan/egen/${id}/rediger?rot=24`);
      const wide = await run<unknown[]>(`${START} document.documentElement.style.fontSize = '150%'; all('details').forEach((d) => (d.open = true)); (await until(() => all('.pe-head')[2])).click(); $('.pe-chip button').click();
        await until(() => $('.pe-verse')); type($('[data-insert] input'), '7'); await until(() => $('.ins-hit'));
        return all('main *').filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className || e.tagName).slice(0, 5);`);
      expect([lang, wide]).toEqual([lang, []]);
    }
  });
});
