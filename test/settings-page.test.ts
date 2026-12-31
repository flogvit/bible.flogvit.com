// The settings (#397, docs/claude/innstillinger.md): every choice is kept under the
// name the rest of the site reads, and shows what it does before the reader leaves.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { createApp } from '../src/app.ts';
import { getBibleEditions, initBooks, sampleVerses } from '../src/lib/bible.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const nb = DICTIONARIES.nb;
const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const PHONE = { width: 390, height: 844, mobile: true };
const SCREEN = { width: 1440, height: 900 };

async function open(settings: object = {}, size: { width: number; height: number; mobile?: boolean } = PHONE) {
  await page.setViewport(size);
  await page.navigate(`${server.url.origin}/nb/om`);
  await page.evaluate((s: string) => {
    localStorage.clear();
    localStorage.setItem('bible-settings', s);
    document.cookie = 'fv-prefs=; path=/; max-age=0';
  }, JSON.stringify(settings));
  await page.navigate(`${server.url.origin}/nb/innstillinger`);
}
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('bible-settings')!));
const press = (selector: string) => page.evaluate((s: string) => document.querySelector<HTMLElement>(s)!.click(), selector);
const text = (selector: string) => page.evaluate((s: string) => document.querySelector<HTMLElement>(s)!.innerText.trim(), selector);
const choose = (setting: string, value: string) =>
  page.evaluate((s: string, v: string) => {
    const field = document.querySelector<HTMLSelectElement>(`select[data-setting="${s}"]`)!;
    field.value = v;
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }, setting, value);
async function until<A extends unknown[]>(fn: (...args: A) => boolean, ...args: A) {
  for (let i = 0; i < 100; i++) {
    if (await page.evaluate(fn, ...args)) return;
    await Bun.sleep(50);
  }
  throw new Error(`never: ${fn}`);
}
const sampleHas = (s: string) => until((want: string) => document.querySelector<HTMLElement>('[data-sample]:not([hidden])')!.innerText.includes(want), s);

describe('the page as it is served', () => {
  test('every choice has the name the rest of the site reads', async () => {
    const html = await (await app.request('/nb/innstillinger')).text();
    const names = new Set([...html.matchAll(/data-setting="([^"]+)"/g)].map((m) => m[1]!));
    const wanted = [
      'fontSize', 'showVerseNumbers', 'flowingText', 'liveDrawings', 'bible', 'secondaryBible', 'layoutMode', 'verseMapping', 'readTracking',
      'showBookSummary', 'showChapterSummary', 'showChapterContext', 'showChapterInsights', 'showImportantWords', 'showTimeline', 'showParallels', 'showVerseFootnotes',
      'showSongs', 'showFilms', 'showGames', 'showVerseDetails', 'showOriginalText', 'copyVerseNumbers', 'showDailyVerse', 'showChurchYear', 'showContinueReading',
      ...['stories', 'themes', 'persons', 'prophecies', 'timeline', 'parallels', 'plans', 'words', 'commentary', 'numberSymbolism', 'days'].map((k) => `searchResultTypes.${k}`),
    ];
    expect(wanted.filter((n) => !names.has(n))).toEqual([]);
    expect(html).toContain('id="fv-theme"');
  });

  test('without JavaScript the lists of editions stand, and nothing that needs it is shown', async () => {
    const html = await (await app.request('/nb/innstillinger')).text();
    expect(html).toMatch(/<button[^>]*data-opens="bible"[^>]*hidden/);
    expect(html).not.toMatch(/<label class="set-line" data-plain[^>]*hidden/);
    expect(html).toMatch(/<aside class="set-preview"[^>]*hidden/);
    expect(html).toContain((await sampleVerses()).get('osnb')!.verses[1]);
  });

  test('every edition shows a verse in its own text', async () => {
    const html = await (await app.request('/nb/innstillinger')).text();
    const texts = await sampleVerses();
    const readable = (await getBibleEditions()).filter((e) => e.philosophy !== 'source_text' && e.verses);
    const without = readable.filter((e) => !texts.has(e.id) || !new RegExp(`data-edition="${e.id}"[^>]*>(?:(?!</button>).)*class="set-verse"`, 's').test(html));
    expect(readable.length).toBeGreaterThan(50);
    expect(without.map((e) => e.id)).toEqual([]);
    expect(texts.get('jps')!.book).toBe(1);
    expect(texts.get('osnb')!.book).toBe(43);
  });
});

describe('on a phone', () => {
  beforeEach(() => open());

  test('the sample follows the edition, the second text, the numbers and the running text', async () => {
    const texts = await sampleVerses();
    await press('[data-opens="bible"]');
    expect(await page.evaluate(() => document.querySelector<HTMLDialogElement>('#set-edition')!.open)).toBe(true);
    await press('[data-edition="osnn"]');
    await sampleHas(texts.get('osnn')!.verses[1]);
    expect(await text('[data-chosen="bible"]')).toBe('Nynorsk');
    expect((await saved()).bible).toBe('osnn');

    await press('#set-edition [data-close]');
    await press('[data-opens="secondaryBible"]');
    await press('[data-edition="original"]');
    await until(() => /[α-ω]/.test(document.querySelector<HTMLElement>('[data-sample="43"] [data-under]')!.innerText));
    expect((await saved()).secondaryBible).toBe('original');

    const flow = () => page.evaluate(() => [...document.querySelectorAll('[data-sample]:not([hidden]) :is(p, .set-number)')].map((n) => getComputedStyle(n).display));
    expect(await flow()).toEqual(['block', 'inline-block', 'block', 'inline-block']);
    await press('[data-setting="flowingText"]');
    await press('[data-setting="showVerseNumbers"]');
    expect(await flow()).toEqual(['inline', 'none', 'inline', 'none']);
    expect(await saved()).toMatchObject({ flowingText: true, showVerseNumbers: false });
  });

  test('an edition with only the Old Testament shows Genesis, and the text under it too', async () => {
    const texts = await sampleVerses();
    await choose('secondaryBible', 'original');
    await choose('bible', 'jps');
    await sampleHas(texts.get('jps')!.verses[0]);
    expect(await text('[data-sample]:not([hidden]) .set-sample-band')).toBe('1. Mosebok 1');
    await until(() => /[א-ת]/.test(document.querySelector<HTMLElement>('[data-sample="1"] [data-under]')!.innerText));
  });

  test('the same edition twice is no second text', async () => {
    await choose('secondaryBible', 'osnn');
    await choose('bible', 'osnn');
    expect(await saved()).toMatchObject({ bible: 'osnn', secondaryBible: '' });
    expect(await text('[data-chosen="secondaryBible"]')).toBe(nb['common.none']);
  });

  test('a group says what is hidden, not how many', async () => {
    const line = () => text('[data-group="reading"] [data-group-line]');
    expect(await line()).toBe('Alt vises');
    await press('[data-setting="showTimeline"]');
    expect(await line()).toBe('Skjult: Tidslinje');
    await press('[data-setting="showVerseFootnotes"]');
    expect(await line()).toBe('Skjult: Tidslinje og Fotnoter');
    await press('[data-setting="showBookSummary"]');
    await press('[data-setting="showChapterSummary"]');
    expect(await line()).toBe('Skjult: Sammendrag av boka, Sammendrag av kapittelet og 2 til');
    expect(await text('[data-group="verse"] [data-group-line]')).toBe('Alt er på');
  });

  test('one switch turns a language off, but never the edition in use', async () => {
    const all = (await getBibleEditions()).filter((e) => e.philosophy !== 'source_text');
    const norwegian = all.filter((e) => ['nb', 'nn', 'no'].includes(e.lang_iso639_1 ?? '')).map((e) => e.id);
    await press('[data-shown-language="Norsk"] [data-language-shown]');
    expect((await saved()).hiddenBibles.toSorted()).toEqual(norwegian.filter((id) => id !== 'osnb').toSorted());
    expect(await text('[data-editions-line]')).toBe(`${all.length - norwegian.length + 1} av ${all.length} vises`);
    await press('[data-shown-language="Norsk"] [data-edition-shown="osnn"]');
    expect((await saved()).hiddenBibles).not.toContain('osnn');
  });

  test('the search finds an edition by name and by language', async () => {
    await press('[data-opens="bible"]');
    const found = (words: string) =>
      page.evaluate((w: string) => {
        const input = document.querySelector<HTMLInputElement>('[data-edition-search]')!;
        input.value = w;
        input.dispatchEvent(new Event('input'));
        return [...document.querySelectorAll<HTMLElement>('#set-edition [data-edition]')].filter((b) => b.checkVisibility()).map((b) => b.dataset.edition!);
      }, words);
    expect((await found('tysk')).toSorted()).toEqual(['elberfelder_1871', 'elberfelder_1905', 'luther_1912', 'osde']);
    expect(await found('king james')).toContain('kjv');
    expect(await found('finnes ikke')).toEqual([]);
    expect(await text('[data-no-editions]')).toBe(nb['rd.noEditions']);
  });

  test('put everything back, and undo it', async () => {
    const shown = () => page.evaluate(() => ['reset', 'undo'].filter((n) => !document.querySelector<HTMLElement>(`[data-${n}]`)!.hidden));
    expect(await shown()).toEqual([]);
    const chosen = { fontSize: 'large', showTimeline: false, hiddenBibles: ['kjv'], commentaries: { mhc: false }, sidebarWidth: 400 };
    await open(chosen);
    await choose('bible', 'osnn');
    await press('[data-theme="dark"]');
    expect(await shown()).toEqual(['reset']);
    await press('[data-reset]');
    expect(await saved()).toEqual({ sidebarWidth: 400 });
    expect(await page.evaluate(() => [document.documentElement.dataset.fvTheme ?? '', document.documentElement.dataset.textSize ?? ''])).toEqual(['', '']);
    expect(await shown()).toEqual(['undo']);
    await press('[data-undo]');
    expect(await saved()).toEqual({ ...chosen, bible: 'osnn' });
    expect(await page.evaluate(() => document.documentElement.dataset.fvTheme)).toBe('dark');
    expect(await shown()).toEqual(['reset']);
  });

  test('the drawings stand still at once when they are turned off', async () => {
    const moves = () => page.evaluate(() => getComputedStyle(document.querySelector('.band-art')!).animationName);
    expect(await moves()).toBe('live');
    await press('[data-setting="liveDrawings"]');
    expect(await moves()).toBe('none');
    await press('[data-setting="liveDrawings"]');
    expect(await moves()).toBe('live');
  });

  for (const width of [320, 390]) {
    test(`${width} px with 150 % text: nothing sticks out, also in the sheets`, async () => {
      await open({}, { width, height: 844, mobile: true });
      const out = await page.evaluate(() => {
        for (const d of document.querySelectorAll('details')) d.open = true;
        document.querySelectorAll('[data-language-editions]').forEach((ul) => ((ul as HTMLElement).hidden = false));
        const all = [...document.querySelectorAll<HTMLElement>('body *')];
        const sizes = all.map((n) => parseFloat(getComputedStyle(n).fontSize));
        all.forEach((n, i) => (n.style.fontSize = `${sizes[i]! * 1.5}px`));
        const found: string[] = [];
        const look = (within: Element, where: string) => {
          for (const n of within.querySelectorAll<HTMLElement>('*')) {
            if (n.closest('svg, .sr-only') || !n.checkVisibility()) continue;
            const r = n.getBoundingClientRect();
            if (r.right > innerWidth + 0.5 || r.left < -0.5) found.push(`${where}: ${n.className || n.tagName} ${Math.round(r.left)}–${Math.round(r.right)}`);
          }
        };
        look(document.querySelector('.set-choices')!, 'page');
        for (const d of document.querySelectorAll<HTMLDialogElement>('dialog.set-sheet')) {
          d.showModal();
          look(d, d.id);
          d.close();
        }
        if (document.documentElement.scrollWidth > innerWidth) found.push('the page scrolls sideways');
        return found.slice(0, 8);
      });
      expect(out).toEqual([]);
    });
  }
});

describe('on a wide screen', () => {
  const frame = <T>(fn: string) => page.evaluate((f: string) => new Function('page', `return (${f})(page)`)(document.querySelector('iframe')?.contentDocument) as never, fn) as Promise<T>;
  const frameHas = (fn: string) => until((f: string) => !!new Function('page', `return page && (${f})(page)`)(document.querySelector('iframe')?.contentDocument), fn);

  test('the page itself stands beside the choices, and goes to what is being changed', async () => {
    await open({}, SCREEN);
    await frameHas(`(p) => p.querySelector('.verse[data-verse-num="5"]')`);
    expect(await page.evaluate(() => document.querySelector('[data-sample]:not([hidden])')!.checkVisibility())).toBe(false);
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLDetailsElement>('[data-group]')].every((d) => d.open))).toBe(true);

    await press('[data-setting="showTimeline"]');
    await frameHas(`(p) => p.querySelector('[data-study-panel]:popover-open') && !p.querySelector('[data-block-id="tidslinje"]')?.checkVisibility()`);

    await press('[data-setting="showOriginalText"]');
    await frameHas(`(p) => p.querySelector('#v5 [data-verse-open][aria-expanded="true"]')`);
    expect(await page.evaluate(() => document.querySelector('[data-preview][aria-pressed="true"]')!.getAttribute('data-preview'))).toBe('verse');

    await press('[data-setting="showDailyVerse"]');
    await frameHas(`(p) => p.querySelector('.sky')?.hidden`);
    await press('[data-setting="searchResultTypes.stories"]');
    await frameHas(`(p) => p.location.pathname.endsWith('/sok') && p.querySelector('[data-search-type="stories"]')?.hidden`);

    await choose('bible', 'jps');
    await frameHas(`(p) => p.location.pathname === '/nb/1mos/1' && p.querySelector('.verse')`);
  });

  test('nobody is reading in it: no place kept, no chapter opened, and the focus stays', async () => {
    // With plus, or nothing is kept anyway.
    await open({}, SCREEN);
    await page.evaluate(() => (document.cookie = 'fv-auth=2; path=/'));
    await open({}, SCREEN);
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-setting="showVerseDetails"]')!.focus());
    await press('[data-setting="showOriginalText"]');
    await frameHas(`(p) => p.querySelector('#v5 [data-verse-open][aria-expanded="true"]')`);
    await Bun.sleep(1200);
    expect(await page.evaluate(() => [localStorage.getItem('bible-reading-position'), localStorage.getItem('bible-reading-progress')])).toEqual([null, null]);
    expect(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.setting)).toBe('showVerseDetails');
    expect(await frame<boolean>('(p) => p.defaultView.frameElement.inert')).toBe(true);
  });

  test('the wide study panel is shown as the whole wide page', async () => {
    await open({}, SCREEN);
    await choose('layoutMode', 'panel');
    await until(() => document.querySelector('[data-screen]')!.hasAttribute('data-wide') && document.querySelector('iframe')!.contentWindow!.innerWidth === 1240);
    await frameHas(`(p) => p.documentElement?.classList.contains('rd-half')`);
  });
});
