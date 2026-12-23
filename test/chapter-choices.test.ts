// A chapter page lists no address per verse and none per translation (#332).
//
// It carried two links per verse (`/bidra?vers=…`, `/manuskripter/ny?vers=…`) and one
// per edition for the same chapter: more addresses than the content has, and that is
// what the scrapers were fetching. `nofollow` and robots.txt (#60) only stop those who
// ask. They are buttons in GET forms now, so this measures both halves: the page
// gives no address away, and a submit button of the browser's own, which needs neither a
// mouse nor a script, takes the reader to the same address. Measured in happy-dom, so
// it also stands where Chrome is not let start; how the buttons look is measured in
// Chrome by the sweeps over PAGES (mobile-layout, tilgjengelighet).

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { anchors } from './robots.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
beforeAll(initBooks);

const html = async (path: string) => (await app.request(path)).text();
const CHOICE = /[?&](?:vers|bible|secondary|mapping)=/;

describe('the addresses a chapter page lists', () => {
  test('none per verse and none per translation', async () => {
    for (const path of ['/en/sal/94', '/nb/joh/3']) {
      const page = await html(path);
      expect(page.match(/class="write-devotional-link"/g)!.length, path).toBeGreaterThan(40);
      expect(anchors(page).filter((a) => CHOICE.test(a.href)), path).toEqual([]);
    }
  });

  test('a shared link keeps the choice from chapter to chapter, and only the chosen one', async () => {
    const page = await html('/en/sal/94?bible=kjv&secondary=osnb');
    const chosen = anchors(page).filter((a) => CHOICE.test(a.href));
    const paths = new Set(chosen.map((a) => a.href.split('?')[0]));
    expect(paths).toContain('/en/sal/93');
    expect(paths).toContain('/en/sal/95');
    expect(new Set(chosen.map((a) => a.href.split('?')[1]!.replaceAll('&amp;', '&')))).toEqual(
      new Set(['bible=kjv&secondary=osnb']),
    );
    expect(chosen.filter((a) => a.rel !== 'nofollow')).toEqual([]);
  });
});

describe('the reader still gets there', () => {
  // Two verses: happy-dom spends seconds on the panels of a longer psalm.
  const CHAPTER = '/en/sal/117?bible=kjv&secondary=osnb';
  const cases: [what: string, from: string, button: string, to: string][] = [
    ['suggest a work on a verse', '/en/sal/117', 'button[form="suggest-work"][value="sal-117-2"]', '/en/bidra?vers=sal-117-2'],
    ['write a manuscript from a verse', '/en/sal/117', 'button[form="write-manuscript"][value="sal-117-2"]', '/en/manuskripter/ny?vers=sal-117-2'],
    ['another edition keeps the text under it', CHAPTER, '.tools-bible-button[value="web"]', '/en/sal/117?secondary=osnb&bible=web'],
    ["the language's own edition is the plain address", '/en/sal/117?bible=kjv', '.tools-bible-button:not([name])', '/en/sal/117?'],
    ['the original text keeps the edition', '/en/sal/117?bible=kjv', '.rail-chip[value="original"]', '/en/sal/117?bible=kjv&secondary=original'],
    ['the text under the verse, on', '/en/sal/117?bible=kjv', '.rail-chip[value="osnn"]', '/en/sal/117?bible=kjv&secondary=osnn'],
    ['and off again', CHAPTER, '.rail-chip[value="osnn"]', '/en/sal/117?bible=kjv'],
  ];
  const USER_BIBLE = '/en/sal/117?bible=user:none';
  const pages: Record<string, string> = {};

  beforeAll(async () => {
    // Before the DOM's globals are in: the app answers with Bun's own Response.
    for (const from of [...cases.map((c) => c[1]), USER_BIBLE]) pages[from] ??= await html(from);
    GlobalRegistrator.register({ url: 'https://bible.flogvit.com/en/sal/117' });
  });
  afterAll(() => GlobalRegistrator.unregister());

  const show = (path: string) => {
    const page = pages[path]!;
    document.body.innerHTML = page.slice(page.indexOf('<main'), page.lastIndexOf('</main>')).replace(/<script[^]*?<\/script>/g, '');
  };

  /** Where the browser goes when the button is pressed (HTML's form submission, GET). */
  function goesTo(button: HTMLButtonElement): string {
    const form = button.form!;
    expect([button.type, form.method]).toEqual(['submit', 'get']);
    const query = new URLSearchParams([...form.querySelectorAll('input')].map((i) => [i.name, i.value]));
    if (button.name) query.append(button.name, button.value);
    return `${form.getAttribute('action')}?${query}`;
  }

  for (const [what, from, selector, to] of cases) {
    test(what, () => {
      show(from);
      const buttons = document.querySelectorAll<HTMLButtonElement>(selector);
      expect(buttons.length, selector).toBe(1);
      expect(goesTo(buttons[0]!)).toBe(to);
    });
  }

  // The switcher used to read the edition from the link's address, and took every
  // edition but one for `osnb`.
  test('an edition hidden in the settings is hidden in the picker, and only that one', async () => {
    show(USER_BIBLE);
    localStorage.setItem('bible-settings', JSON.stringify({ hiddenBibles: ['web'] }));
    Object.assign(document.body.dataset, { userBible: 'user:none', bookId: '19', chapter: '117' });
    // happy-dom has no IndexedDB; this one has nothing in it.
    const answer = (result: unknown) => ({ set onsuccess(done: () => void) { queueMicrotask(done); }, result });
    const store = { getAll: () => answer([]), get: () => answer(undefined) };
    Object.assign(globalThis, {
      indexedDB: { open: () => answer({ transaction: () => ({ objectStore: () => store }) }) },
    });
    // A template string, as in islands.test.ts: the client modules have no types.
    await import(`../public/js/${'user-bibles'}.js`);
    const hidden = () =>
      [...document.querySelectorAll<HTMLButtonElement>('.tools-bible-button')].filter((b) => b.hidden).map((b) => b.value);
    for (let i = 0; i < 50 && hidden().length === 0; i++) await Bun.sleep(10);
    Reflect.deleteProperty(globalThis, 'indexedDB');
    expect(hidden()).toEqual(['web']);
  });
});
