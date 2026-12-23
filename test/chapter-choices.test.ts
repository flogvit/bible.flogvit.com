// A chapter page lists no address per verse and none per translation (#332).
//
// It carried two links per verse (`/bidra?vers=…`, `/manuskripter/ny?vers=…`) and one
// per edition for the same chapter: more addresses than the content has, and that is
// what the scrapers were fetching. `nofollow` and robots.txt (#60) only stop those who
// ask. They are buttons in GET forms now, so this measures both halves: the page
// gives no address away, and a submit button of the browser's own, which needs neither a
// mouse nor a script, takes the reader to the same address. How the buttons look is
// measured in Chrome by the sweeps over PAGES (mobile-layout, tilgjengelighet).

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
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

interface Button {
  attrs: Record<string, string>;
  form: { action: string; method: string; hidden: [string, string][] };
}

/** The buttons of the page with the form each one submits, as the browser pairs them. */
function buttonsOf(page: string): Button[] {
  const forms: (Button['form'] & { id: string | null })[] = [];
  const found: { attrs: Record<string, string>; inside: Button['form'] | undefined }[] = [];
  let open: (typeof forms)[number] | undefined;
  new HTMLRewriter()
    .on('form', {
      element(el) {
        open = { id: el.getAttribute('id'), action: el.getAttribute('action')!, method: el.getAttribute('method') ?? 'get', hidden: [] };
        forms.push(open);
        el.onEndTag(() => {
          open = undefined;
        });
      },
    })
    .on('form input', {
      element(el) {
        open!.hidden.push([el.getAttribute('name')!, el.getAttribute('value')!]);
      },
    })
    .on('button', {
      element(el) {
        found.push({ attrs: Object.fromEntries(el.attributes), inside: open });
      },
    })
    .transform(page);
  return found.flatMap(({ attrs, inside }) => {
    const form = attrs.form ? forms.find((f) => f.id === attrs.form) : inside;
    return form ? [{ attrs, form }] : [];
  });
}

/** Where the browser goes when the button is pressed (HTML's form submission). */
function goesTo({ attrs, form }: Button): string {
  expect([attrs.type ?? 'submit', form.method]).toEqual(['submit', 'get']);
  const query = new URLSearchParams(form.hidden);
  if (attrs.name) query.append(attrs.name, attrs.value!);
  return `${form.action}?${query}`;
}

describe('the reader still gets there', () => {
  const KJV = '/en/sal/94?bible=kjv';
  const PAIR = '/en/sal/94?bible=kjv&secondary=osnb';
  const cases: [what: string, from: string, button: (a: Record<string, string>) => boolean, to: string][] = [
    ['suggest a work on a verse', '/en/sal/94', (a) => a.form === 'suggest-work' && a.value === 'sal-94-3', '/en/bidra?vers=sal-94-3'],
    ['write a manuscript from a verse', '/en/sal/94', (a) => a.form === 'write-manuscript' && a.value === 'sal-94-3', '/en/manuskripter/ny?vers=sal-94-3'],
    ['another edition keeps the text under it', PAIR, (a) => has(a, 'tools-bible-button') && a.value === 'web', '/en/sal/94?secondary=osnb&bible=web'],
    ["the language's own edition is the plain address", KJV, (a) => has(a, 'tools-bible-button') && !a.name, '/en/sal/94?'],
    ['the original text keeps the edition', KJV, (a) => has(a, 'rail-chip') && a.value === 'original', '/en/sal/94?bible=kjv&secondary=original'],
    ['the text under the verse, on', KJV, (a) => has(a, 'rail-chip') && a.value === 'osnn', '/en/sal/94?bible=kjv&secondary=osnn'],
    ['and off again', PAIR, (a) => has(a, 'rail-chip') && a.value === 'osnn', '/en/sal/94?bible=kjv'],
  ];
  const has = (attrs: Record<string, string>, cls: string) => (attrs.class ?? '').split(' ').includes(cls);

  for (const [what, from, wanted, to] of cases) {
    test(what, async () => {
      expect(buttonsOf(await html(from)).filter((b) => wanted(b.attrs)).map(goesTo)).toEqual([to]);
    });
  }

  // The switcher used to read the edition from the link's address, and took every
  // edition but one for `osnb`.
  test('an edition hidden in the settings is hidden in the picker, and only that one', async () => {
    const page = await html('/en/sal/94?bible=user:none');
    const start = page.lastIndexOf('<form', page.indexOf('class="tools-bibles"'));
    GlobalRegistrator.register({ url: 'https://bible.flogvit.com/en/sal/94' });
    try {
      document.body.innerHTML = page.slice(start, page.indexOf('</form>', start));
      localStorage.setItem('bible-settings', JSON.stringify({ hiddenBibles: ['web'] }));
      Object.assign(document.body.dataset, { userBible: 'user:none', bookId: '19', chapter: '94' });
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
      expect(hidden()).toEqual(['web']);
    } finally {
      Reflect.deleteProperty(globalThis, 'indexedDB');
      await GlobalRegistrator.unregister();
    }
  });
});
