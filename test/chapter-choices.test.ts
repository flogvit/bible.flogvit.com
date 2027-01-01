// A chapter page lists no address per verse and none per edition (#332).
//
// It carried links per verse and one per edition for the same chapter: more
// addresses than the content has, and that is what the scrapers were fetching.
// `nofollow` and robots.txt (#60) only stop those who ask. They are buttons in GET
// forms now, so this measures both halves: the page gives no address away, and a
// submit button of the browser's own, which needs neither a mouse nor a script,
// takes the reader to the same address. How the buttons look is measured in Chrome by
// the sweeps over PAGES (mobile-layout, tilgjengelighet).

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { anchors } from './robots.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
beforeAll(initBooks);

const html = async (path: string) => (await app.request(path)).text();
const CHOICE = /[?&](?:vers|bible|secondary|mapping)=/;

describe('the addresses a chapter page lists', () => {
  test('none per verse and none per edition', async () => {
    for (const path of ['/en/sal/94', '/nb/joh/3']) {
      const page = await html(path);
      expect(page.match(/data-verse-open/g)!.length, path).toBeGreaterThan(20);
      expect(page.match(/class="rd-edition"/g)!.length, path).toBeGreaterThan(20);
      expect(anchors(page).filter((a) => CHOICE.test(a.href) || a.href.includes('/vers/')), path).toEqual([]);
      // Nor anywhere else in the page, for a scraper that reads more than links.
      expect(page, path).not.toMatch(/\/vers\/[^"]/);
      expect(page, path).not.toMatch(/[?&](?:amp;)?(?:vers|bible|secondary)=/);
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
  const has = (attrs: Record<string, string>, cls: string) => (attrs.class ?? '').split(' ').includes(cls);
  const cases: [what: string, from: string, button: (a: Record<string, string>) => boolean, to: string][] = [
    ['what there is about a verse', '/en/sal/94', (a) => has(a, 'verse-number') && a.value === 'sal-94-3', '/en/vers?vers=sal-94-3'],
    ['and in the edition being read', PAIR, (a) => has(a, 'verse-number') && a.value === 'sal-94-3', '/en/vers?bible=kjv&secondary=osnb&vers=sal-94-3'],
    ['another edition keeps the text under it', PAIR, (a) => has(a, 'rd-edition') && a.value === 'web', '/en/sal/94?secondary=osnb&bible=web'],
    // Named too: what is pressed there is the reader's choice from then on (#634).
    ["the language's own edition", KJV, (a) => has(a, 'rd-edition') && a.value === 'osen', '/en/sal/94?bible=osen'],
    ['the original text under each verse keeps the edition', KJV, (a) => a['data-secondary'] === 'original', '/en/sal/94?bible=kjv&secondary=original'],
    ['and nothing under it again', PAIR, (a) => a['data-secondary'] === '', '/en/sal/94?bible=kjv'],
  ];

  for (const [what, from, wanted, to] of cases) {
    test(what, async () => {
      // Our own editions stand first and again in their language (#546): both go to the same place.
      expect([...new Set(buttonsOf(await html(from)).filter((b) => wanted(b.attrs)).map(goesTo))]).toEqual([to]);
    });
  }

  test('the number of a verse ends on the page of the verse, with the edition, in every language', async () => {
    for (const locale of LOCALES) {
      const res = await app.request(`/${locale}/vers?bible=kjv&vers=joh-3-16`);
      expect([res.status, res.headers.get('location')]).toEqual([302, `/${locale}/vers/joh-3-16?bible=kjv`]);
    }
    expect(await html('/en/vers/joh-3-16?bible=kjv')).toContain('data-block-id="references"');
    // A slug outside ASCII is encoded, and what is not a verse leads nowhere else.
    expect((await app.request('/nb/vers?vers=1kr%C3%B8n-1-1')).headers.get('location')).toBe('/nb/vers/1kr%C3%B8n-1-1');
    expect((await app.request('/nb/vers?vers=//example.com')).headers.get('location')).toBe('/nb/vers/%2F%2Fexample.com');
    expect((await app.request('/nb/vers')).status).toBe(404);
  });

  test("a translation of the reader's own is a choice in the same form, and a hidden edition is not offered", async () => {
    const page = await html('/en/sal/94?secondary=osnb');
    GlobalRegistrator.register({ url: 'https://bible.flogvit.com/en/sal/94?secondary=osnb' });
    try {
      document.body.innerHTML = page.slice(page.indexOf('id="rd-edition"') - '<section '.length, page.indexOf('id="rd-text"'));
      localStorage.setItem('bible-settings', JSON.stringify({ hiddenBibles: ['web'] }));
      Object.assign(document.body.dataset, { bookId: '19', chapter: '94' });
      // happy-dom has no IndexedDB; this one has one translation in it.
      const answer = (result: unknown) => ({ set onsuccess(done: () => void) { queueMicrotask(done); }, result });
      const store = { getAll: () => answer([{ id: 'user:mine', name: 'Mine' }]), get: () => answer(undefined) };
      Object.assign(globalThis, {
        indexedDB: { open: () => answer({ transaction: () => ({ objectStore: () => store }) }) },
      });
      // A template string, as in islands.test.ts: the client modules have no types.
      await import(`../public/js/${'user-bibles'}.js`);
      const own = () => document.querySelector<HTMLButtonElement>('[data-user-bible] button');
      for (let i = 0; i < 50 && !own(); i++) await Bun.sleep(10);
      const form = own()!.closest('form')!;
      expect([own()!.type, own()!.name, own()!.value, form.getAttribute('action')]).toEqual(['submit', 'bible', 'user:mine', '/en/sal/94']);
      expect([...form.querySelectorAll('input')].map((i) => [i.name, i.value])).toEqual([['secondary', 'osnb']]);
      const offered = [...document.querySelectorAll<HTMLButtonElement>('.rd-edition')].map((b) => b.value);
      expect(offered).toContain('kjv');
      expect(offered).not.toContain('web');
    } finally {
      Reflect.deleteProperty(globalThis, 'indexedDB');
      await GlobalRegistrator.unregister();
    }
  });
});
