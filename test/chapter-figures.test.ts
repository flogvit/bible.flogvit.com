// The ten figures that explain a text (#409): the numbers in them stand in the
// chapter, every language can read them, and dragging and pressing does what it says.
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getVerses, initBooks } from '../src/lib/bible.ts';
import { JOURNEYS, journeyOf } from '../src/lib/chapter-map.ts';
import { FIGURE_NAMES, FIGURES, figuresIn } from '../src/lib/figures.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';
import { FLOOD, GENERATIONS, ISRAEL, JUDAH, LIVES } from '../src/views/chapter-figures.tsx';
import { TRIBES } from '../src/views/tribe-signs.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
beforeAll(() => initBooks());

const WHERE = {
  goliat: '1sam/17', gideon: 'dom/7', levetid: '1mos/5', leiren: '4mos/2', kongene: '2kong/14', slekten: 'matt/1',
  gjelden: 'matt/18', langfredag: 'mark/15', reisene: 'apg/20', byen: 'åp/21',
} as const;
const PATHS = Object.entries(WHERE).map(([name, at]) => `/figur/${name}/${encodeURI(at)}`);

describe('where they are', () => {
  test('each stands in its own chapter, and nowhere else', async () => {
    const chapters = Object.entries(verseCounts).flatMap(([book, counts]) => counts.map((_, i) => [Number(book), i + 1] as const));
    const found = Object.fromEntries(FIGURE_NAMES.filter((n) => n !== 'kart').map((name) => [name, chapters.filter(([b, c]) => FIGURES[name].in(b, c)).length]));
    expect(found).toEqual({ goliat: 1, gideon: 1, levetid: 1, leiren: 1, kongene: 36, slekten: 1, gjelden: 1, langfredag: 1, reisene: 16, byen: 1 });
    expect(figuresIn(9, 17)).toEqual(['kart', 'goliat']);
    for (const path of ['/nb/figur/goliat/1sam/18', '/nb/figur/ukjent/1sam/17', '/nb/figur/toString/1sam/17']) expect((await app.request(path)).status, path).toBe(404);
  });

  test('a chapter of Acts opens on the journey it tells of', () => {
    for (const [i, { from, to }] of JOURNEYS.entries())
      for (let c = from[1] > 1 && i > 1 ? from[0] + 1 : from[0]; c < to[0]; c++) expect(journeyOf(c), `Acts ${c}`).toBe(i);
  });
});

test('every one of them is whole in every language', async () => {
  const wrong: string[] = [];
  // One path at a time: the site turns away more than it can answer.
  for (const path of PATHS) await Promise.all(LOCALES.map(async (locale) => {
    const res = await app.request(`/${locale}${path}`);
    const page = await res.text();
    const figure = page.slice(page.indexOf('<figure'), page.indexOf('</figure>')).replace(/data-(seen|heading)="[^"]*"/g, '');
    if (res.status !== 200 || figure.length < 1000) wrong.push(`${locale}${path}: ${res.status}`);
    for (const [bad] of figure.matchAll(/\{\w+\}|NaN|undefined|\[object/g)) wrong.push(`${locale}${path}: ${bad}`);
  }));
  expect(wrong).toEqual([]);
});

describe('in the browser', () => {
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
  const open = (path: string) => page.navigate(`${server.url.origin}${path}`);
  const run = <T>(body: string) =>
    page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;

  for (const [width, scale] of [[390, 100], [320, 150]] as const)
    test(`${width} px, ${scale} %: every name is inside its drawing, and the page is no wider than the screen`, async () => {
      await page.setViewport({ width, height: 844 });
      const wrong: string[] = [];
      for (const path of PATHS)
        for (const locale of ['nb', 'de', 'fi', 'es']) {
          await open(`/${locale}${path}${scale > 100 ? '?tekst=stor' : ''}`);
          wrong.push(...(await run<string[]>(`
            document.documentElement.style.fontSize = '${scale}%';
            await document.fonts.ready;
            const out = [];
            if (document.documentElement.scrollWidth > innerWidth) out.push('wider than the screen: ' + document.documentElement.scrollWidth);
            for (const svg of document.querySelectorAll('.fig-art > svg')) {
              const frame = svg.getBoundingClientRect();
              if (!frame.width) continue;
              for (const text of svg.querySelectorAll('text')) {
                const box = text.getBoundingClientRect();
                if (box.width && (box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1)) out.push(text.textContent);
              }
            }
            return out;`)).map((what) => `${locale}${path}: ${what}`));
        }
      expect(wrong).toEqual([]);
    });

  test('they answer when the reader presses, drags and scrolls', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await open('/nb/figur/gideon/dom/7');
    expect(await run<unknown>(`
      const root = document.querySelector('[data-steps]');
      const seen = () => [root.dataset.at, [...root.querySelectorAll('.fig-title')].filter((h) => h.checkVisibility()).map((h) => h.textContent).join()];
      const before = seen();
      root.querySelector('[data-step="0"]').click();
      return [before, seen()];`)).toEqual([['2', 'Tre prikker igjen'], ['0', 'Alle som kom']]);

    await open('/nb/figur/levetid/1mos/5');
    expect(await run<unknown>(`
      const slider = document.querySelector('.fig input');
      const at = (year) => { slider.value = year; slider.dispatchEvent(new Event('input', { bubbles: true })); return [document.querySelector('.fig-title').textContent, document.querySelector('[data-alive]').textContent, document.querySelectorAll('.fig-life.is-alive').length]; };
      return [at(100), at(1656)];`)).toEqual([['År 100: 1 av 10 lever', 'Adam (100)', 2], ['År 1656: 1 av 10 lever', 'Noah (600)', 2]]);

    await open('/nb/figur/gjelden/matt/18');
    expect(await run<unknown>(`
      const field = document.querySelector('.fig-debt'), dots = field.querySelector('.fig-dots');
      const heading = () => [...document.querySelectorAll('.fig [data-only]')].filter((d) => d.checkVisibility()).map((d) => d.dataset.only).join();
      const settle = () => new Promise((r) => setTimeout(r, 200));
      await settle();
      const across = Math.floor(field.clientWidth / 3), down = dots.clientHeight / 3;
      const out = [across * down >= 600000 && across * (down - 1) < 600000, heading()];
      field.scrollTop = field.scrollHeight / 2; await settle(); out.push(heading());
      field.scrollTop = field.scrollHeight; await settle(); out.push(heading());
      return out;`)).toEqual([true, '0', '1', '2']);

    await open('/nb/figur/langfredag/mark/15');
    expect(await run<unknown>(`
      const root = document.querySelector('[data-friday]');
      return [...root.querySelectorAll('[data-hour]')].map((b) => { b.click(); return [root.querySelector('input').value, root.dataset.sky]; });`))
      .toEqual([['6', 'dusk'], ['9', 'day'], ['12', 'dark'], ['15', 'day'], ['18', 'dusk']]);
  });

  test('a figure opens under its button in the chapter, and closes again', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await open('/nb/apg/27');
    expect(await run<unknown>(`
      const button = [...document.querySelectorAll('.figs-text a')].at(-1);
      button.click();
      for (let i = 0; i < 100 && !document.querySelector('.figs-text .fig'); i++) await new Promise((r) => setTimeout(r, 100));
      const fig = document.querySelector('.figs-text .fig');
      const out = [button.getAttribute('aria-expanded'), fig.querySelector('[data-steps]').dataset.at, fig.checkVisibility()];
      button.click();
      return [...out, button.getAttribute('aria-expanded'), fig.checkVisibility()];`)).toEqual(['true', '3', true, 'false', false]);
  });
});
