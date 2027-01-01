// Under the mouse, with the focus, the frames of fields and words on drawings: every kind of
// control on every page, in light and dark (#549). axe (tilgjengelighet.test.ts) reads a page
// at rest and says nothing about these. The rules are in public/css/states.css.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getBookById, initBooks } from '../src/lib/bible.ts';
import { href } from '../src/lib/i18n.ts';
import { toUrlSlug } from '../src/lib/url-utils.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { PAGES } from './pages.ts';
import { controls, prepare, weakFields, wordsOnDrawings } from './state-sight.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let server: ReturnType<typeof startServer>;
let konto: ReturnType<typeof startMockKonto>;
let chrome: Chrome;
/** One browser, two tabs: the owner's ceiling. */
const tabs: Page[] = [];

const ON_DRAWINGS = '.band, .sky, .rd-next, .fig-art, .tile';
const MORE = ['/hvordan-har-du-det', '/personer/moses', '/personer/jesus', '/temaer/sorg', '/historier/david-og-goliat', '/api/docs',
  '/sok?q=når gud ikke svarer', '/sok?q=moses', '/sok?q=sju', '/1kong/14', '/apg/13', '/4mos/2', '/åp/2', '/figur/kongene/1kong/14', '/temaer/gud-svarer-ikke'];
const SIGNED_IN = ['/', '/mine-vers', '/favoritter', '/notater', '/emner', '/lister', '/lesekart', '/manuskripter', '/bidra'];

const url = (path: string) => {
  if (path.startsWith('/api/')) return `${server.url.origin}${path}`;
  const [p, query] = path.split('?');
  return `${server.url.origin}${href('nb', p!)}${query ? `?${query}` : ''}`;
};

async function set(theme: 'light' | 'dark', plus: boolean) {
  await tabs[0]!.navigate(url('/om'));
  await tabs[0]!.evaluate((t: string, p: boolean) => {
    document.cookie = `fv-prefs=${encodeURIComponent(JSON.stringify({ theme: t }))}; path=/`;
    document.cookie = p ? 'fv-session=state-plus; path=/' : 'fv-session=; path=/; max-age=0';
  }, theme, plus);
}

async function each(paths: { path: string; status?: number }[], look: (page: Page, path: string) => Promise<string[]>): Promise<string[]> {
  const faults: string[] = [];
  let next = 0;
  await Promise.all(tabs.map(async (page) => {
    while (next < paths.length) {
      const { path, status } = paths[next++]!;
      await page.navigate(url(path), status);
      await prepare(page);
      faults.push(...(await look(page, path)).map((f) => `${path}  ${f}`));
    }
  }));
  return faults;
}

const everything = (known: Set<string>) => async (page: Page) => {
  // The list of a bar lies over the text (#694): first all the rest with it closed, and then the list itself.
  const overText = await page.evaluate(() => {
    const over = (d: HTMLDetailsElement) => d.closest('.fl-bar') !== null;
    const all = [...document.querySelectorAll<HTMLDetailsElement>('main details')];
    for (const d of all) d.open = !over(d);
    return all.some(over);
  });
  const faults = [...(await wordsOnDrawings(page, ON_DRAWINGS)), ...(await weakFields(page)), ...(await controls(page, known))];
  if (!overText) return faults;
  await page.evaluate(() => { for (const d of document.querySelectorAll<HTMLDetailsElement>('.fl-bar details, details.fl-bar')) d.open = true; });
  return [...faults, ...(await controls(page, known))];
};

beforeAll(async () => {
  await initBooks();
  konto = startMockKonto({ 'state-plus': () => kontoUser({ id: 9_549, plus: true, displayName: 'Kari' }) });
  server = startServer({ fetch: createApp().fetch });
  chrome = await Chrome.launch();
  for (let i = 0; i < 2; i++) {
    const page = await chrome.open('about:blank');
    await page.emulateFocus();
    await page.setViewport({ width: 1280, height: 900, mobile: false });
    tabs.push(page);
  }
}, 120_000);

afterAll(async () => {
  for (const page of tabs) await page.close();
  await chrome?.close();
  server?.stop(true);
  konto?.stop(true);
}, 30_000);

describe('the look finds what is wrong', () => {
  test('each fault that is planted, and none beside it', async () => {
    const page = tabs[0]!;
    await set('light', false);
    await page.navigate(url('/om'));
    await prepare(page);
    await page.evaluate(() => {
      document.querySelector('main')!.innerHTML = `<style>
        .t a, .t button, .t input { display: inline-block; margin: 9px; padding: 6px; background: #fff; color: #111 }
        .t .ok:hover { background: #ccc } .t .dead:hover { color: #111; text-decoration: none }
        .t .gone:hover { color: #eee } .t .blind { outline: none !important } .t .blind:hover { background: #ccc }
        .t .pale { border: 1px solid #ddd !important }</style>
        <div class="t"><a href="#a" class="ok">fine</a><a href="#b" class="dead">dead</a><a href="#c" class="gone">gone</a>
        <button class="blind">blind</button><input class="pale" aria-label="x"><p class="on" style="background: #888; color: #999">weak words</p></div>`;
    });
    const faults = [...(await wordsOnDrawings(page, '.on')), ...(await weakFields(page)), ...(await controls(page, new Set()))].filter((f) => f.includes('div.t'));
    const about = (what: string) => faults.filter((f) => f.includes(what)).length;
    expect({ ok: about('a.ok'), dead: about('a.dead'), gone: about('a.gone'), blind: about('button.blind'), pale: about('input.pale'), on: about('p.on') }).toEqual({ ok: 0, dead: 1, gone: 1, blind: 1, pale: 1, on: 1 });
  }, 60_000);
});

describe('every kind of control on every page', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(theme, async () => {
      const known = new Set<string>();
      await set(theme, false);
      const faults = await each([...PAGES, ...MORE.map((path) => ({ path }))], everything(known));
      await set(theme, true);
      faults.push(...(await each(SIGNED_IN.map((path) => ({ path })), everything(known))));
      expect(faults).toEqual([]);
    }, 600_000);
  }
});

describe('the words on the sky of the front page', () => {
  test('in the light of every hour and day', async () => {
    const css = await Bun.file(`${import.meta.dir}/../public/css/sky.css`).text();
    const lights = [...new Set([...css.matchAll(/^\.sky\[data-light='([\w-]+)'\]/gm)].map((m) => m[1]!))];
    expect(lights.length).toBeGreaterThan(7);
    await set('light', false);
    const page = tabs[0]!, faults: string[] = [];
    await page.navigate(url('/'));
    await prepare(page);
    for (const light of lights) {
      await page.evaluate((l: string) => document.querySelector('.sky')!.setAttribute('data-light', l), light);
      faults.push(...(await wordsOnDrawings(page, '.sky')).map((f) => `${light}  ${f}`));
    }
    expect(faults).toEqual([]);
  }, 60_000);
});

describe('the words on every cover', () => {
  // The cloth has the same colours in light and dark.
  for (const width of [390, 1280]) {
    test(`${width} px`, async () => {
      await set('light', false); // signed in, a chapter would be written down as read
      for (const page of tabs) await page.setViewport({ width, height: 6000, mobile: width < 800 });
      const books = Array.from({ length: 66 }, (_, i) => ({ path: `/${toUrlSlug(getBookById(i + 1)!.short_name)}/1` }));
      const faults = await each(books, (page) => wordsOnDrawings(page, '.band, .rd-next'));
      for (const page of tabs) await page.setViewport({ width: 1280, height: 900, mobile: false });
      expect(faults).toEqual([]);
    }, 300_000);
  }
});
