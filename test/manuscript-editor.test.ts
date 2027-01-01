// Writing a manuscript (#581), in Chrome: the buttons, what can be put in, and the way back from the
// page one went away to. What the buttons make of a text is tested in writing.test.ts.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  const app = withRootSize(createApp().fetch);
  // The page is asked for without a session, and the browser keeps what a reader with plus keeps.
  server = startServer({
    async fetch(req: Request) {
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
}, 30_000);

const open = (path: string) => page.navigate(`${server.url.origin}${path}`);
/** Run `body` in the page, with a few short names. */
const run = <T>(body: string) =>
  page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, `
    document.cookie = 'fv-auth=2; path=/';
    const $ = (s) => document.querySelector(s);
    const all = (s) => [...document.querySelectorAll(s)];
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const until = async (f) => { for (let i = 0; i < 200; i++) { const v = f(); if (v) return v; await wait(50); } throw new Error('never: ' + f); };
    const inside = $('[data-mine-in]'); if (inside) { inside.hidden = false; const out = $('[data-mine-out]'); if (out) out.hidden = true; }
    const field = $('[data-editor-content]');
    const look = (q) => { const i = $('.ms-sheet input'); i.value = q; i.dispatchEvent(new Event('input', { bubbles: true })); };
    ${body}`) as Promise<T>;
const afresh = async (path = '/nb/manuskripter/ny') => {
  await open(path);
  await run('localStorage.clear(); sessionStorage.clear()');
  await open(path);
};

describe('the editor', () => {
  test('an empty page begins with the headings of a sermon, and they can be undone', async () => {
    await page.setViewport({ width: 1280, height: 860 });
    await afresh();
    const [text, at, hidden, undone] = await run<[string, number, boolean, string]>(`
      $('[data-ms-headings]').click();
      const seen = [field.value, field.selectionStart, $('[data-ms-begin]').hidden];
      document.execCommand('undo');
      return [...seen, field.value];`);
    expect(text).toBe('# Innledning\n\n\n# Teksten\n\n\n# Hva det betyr for oss\n\n\n# Avslutning');
    expect([at, hidden, undone]).toEqual(['# Innledning\n'.length, true, '']);
  });

  test('a heading, a picture and a link become one, without a space after the sign too', async () => {
    await afresh();
    const seen = await run<unknown[]>(`
      field.focus();
      document.execCommand('insertText', false, '#Tittel\\n### Mindre\\nEt [sted](https://a.no/b) her.\\n\\n![Et kart](https://a.no/b.png)');
      await until(() => $('[data-editor-preview] h2'));
      const size = (s) => parseFloat(getComputedStyle($('[data-editor-preview] ' + s)).fontSize);
      return [$('[data-editor-preview] h2').textContent, size('h2') > size('h4') && size('h4') > size('p'), $('[data-editor-preview] p a').getAttribute('href')];`);
    expect(seen).toEqual(['Tittel', true, 'https://a.no/b']);
  });

  test('every kind can be put in, and becomes something with a page', async () => {
    await afresh();
    const kinds = await run<string[]>(`$('[data-ms-insert]').click(); return all('.ms-kinds button').map((b) => b.value).filter((k) => k && !['ref', 'manuskript'].includes(k))`);
    expect(kinds.length).toBeGreaterThanOrEqual(12);
    for (const kind of kinds) {
      const tag = await run<string>(`
        $('dialog')?.close();
        await until(() => !$('dialog'));
        $('[data-ms-insert]').click();
        $('.ms-kinds button[value=${kind}]').click();
        (await until(() => $('.ins-hit'))).click();
        return field.value.trim().split('\\n').at(-1);`);
      expect(tag).toStartWith(`[${kind}:`);
    }
    const links = await run<string[]>(`await until(() => all('[data-editor-preview] a').length >= ${kinds.length}); return all('[data-editor-preview] a').map((a) => a.getAttribute('href'))`);
    // One at a time: the server says no to one sender who asks for everything at once.
    for (const link of links) expect([link, (await fetch(new URL(link, server.url))).status]).toEqual([link, 200]);
  });

  test('a verse is found by its words, and by pressing it', async () => {
    await afresh();
    const text = await run<string>(`
      $('[data-ms-insert]').click();
      look('hyrde');
      (await until(() => all('.ins-hit').find((h) => h.querySelector('.ins-kind').textContent === 'Vers'))).click();
      await until(() => !$('dialog'));
      $('[data-ms-insert]').click();
      $('.ms-kinds button[value=ref]').click();
      const book = $('.ms-sheet [data-pick-book]');
      book.value = '43';
      book.dispatchEvent(new Event('change', { bubbles: true }));
      all('.ms-sheet .pe-cell')[2].click();
      (await until(() => $('.ms-sheet [data-verse="16"] button'))).click();
      $('.ms-sheet [data-verse="17"] button').click();
      $('[data-insert-chosen]').click();
      return field.value;`);
    expect(text).toMatch(/^\[ref:[^\]]+\]\n\n\[ref:Joh 3,16-17\]\n\n$/);
  });

  test('a verse is shown as the verse, and kept', async () => {
    await afresh();
    const [shown, dev] = await run<[string, Record<string, unknown>]>(`
      $('[data-editor-title]').value = 'Julaften';
      $('[data-ms-insert]').click();
      look('luk 2:10-11');
      (await until(() => $('.ins-hit'))).click();
      await until(() => $('[data-ms-saved]').textContent);
      return [(await until(() => $('.ms-quote .mv-text'))).textContent, JSON.parse(localStorage.getItem('bible-devotionals'))[0]];`);
    expect(shown.length).toBeGreaterThan(40);
    expect(dev).toMatchObject({ title: 'Julaften', verses: ['luk-2-10-11'], versions: [{ content: '[ref:Luk 2,10-11]\n\n' }] });
    expect(dev.slug).toStartWith('julaften-');
  });

  test('«write about this verse» brings the verse along', async () => {
    await afresh('/nb/manuskripter/ny?vers=joh-3-16');
    expect(await run<string>('return field.value')).toBe('[ref:Joh 3,16]\n\n');
  });

  test('a picture is fetched only by a safe way', async () => {
    await afresh();
    const seen = await run<string[]>(`
      $('[data-ms-do=picture]').click();
      const form = $('.ms-address');
      form.elements.address.value = 'http://a.no/b.png';
      form.requestSubmit();
      const said = $('[data-address-said]').textContent;
      form.elements.address.value = 'a.no/b.png';
      form.elements.text.value = 'Kart';
      form.requestSubmit();
      return [said, field.value];`);
    expect(seen).toEqual(['Adressen må begynne med https://', '![Kart](https://a.no/b.png)\n\n']);
  });
});

describe('the way back', () => {
  test('from the page of a person, with the person', async () => {
    await afresh();
    await run(`field.focus(); document.execCommand('insertText', false, 'Se på  her.'); field.setSelectionRange(6, 6); await until(() => $('[data-ms-saved]').textContent)`);
    await open('/nb/personer/david');
    expect(await run<string>(`return (await until(() => $('.writing-bar button'))).textContent`)).toBe('Sett inn David');
    await Promise.all([run(`$('.writing-bar button').click()`)]);
    const back = await run<string>(`return (await until(() => $('[data-editor-content]')?.value.includes('david') && $('[data-editor-content]').value))`).catch(() =>
      run<string>(`return (await until(() => $('[data-editor-content]')?.value.includes('david') && $('[data-editor-content]').value))`));
    expect(back).toBe('Se på [person:david|David] her.');
  });

  for (const [path, says] of [
    ['/nb/joh/3#v16-18', 'Johannes 3,16–18'], ['/nb/joh/3', 'Johannes 3'], ['/nb/tidslinje/exodus', null], ['/nb/temaer', undefined],
  ] as const) {
    test(`${path} ${says === undefined ? 'is nothing to put in' : 'can be put in'}`, async () => {
      await open('/nb/hjelp');
      await run(`sessionStorage.setItem('bible-writing', JSON.stringify({ slug: 'x', title: 'X', at: 0, marks: [',', '–'] }))`);
      await open(path);
      const [hidden, name] = await run<[boolean, string]>(`const b = await until(() => $('.writing-bar button')); return [b.hidden, b.textContent]`);
      expect(hidden).toBe(says === undefined);
      if (says) expect(name).toBe(`Sett inn ${says}`);
    });
  }

  test('«Ferdig» and × end it', async () => {
    await open('/nb/personer/david');
    await run(`(await until(() => $('.writing-bar .icon-btn'))).click()`);
    await open('/nb/temaer');
    expect(await run<boolean>(`await wait(300); return Boolean($('.writing-bar'))`)).toBe(false);
  });
});

describe('the versions of a manuscript (#657)', () => {
  const OWN = `localStorage.setItem('bible-devotionals', JSON.stringify([{ id: 'dev-1', slug: 'hyrden-1', title: 'Hyrden', date: '2027-01-01', tags: [], type: 'preken', createdAt: 1, updatedAt: 1,
    versions: [{ id: 'v-1', name: '', content: 'Som den var.', createdAt: 1, locked: false, presentations: [] }] }]));`;
  const SHEET = `
    const press = (text) => [...document.querySelectorAll('button')].find((b) => b.textContent === text).click();
    const fill = (values) => { $('dialog').querySelectorAll('input, textarea').forEach((f, i) => { if (values[i] !== undefined) f.value = values[i]; }); $('dialog form').requestSubmit(); };
    const kept = () => JSON.parse(localStorage.getItem('bible-devotionals'));`;

  test('held with a date and a place, found again in the list, and written on from', async () => {
    await afresh('/nb/manuskripter');
    await run(OWN);
    await open('/nb/manuskripter/hyrden-1');
    const row = await run<string[]>(`${SHEET}
      press('Jeg har holdt denne');
      fill(['2027-03-14', 'Bergen', 'Påske']);
      const a = $('.ms-versions a');
      return [a.textContent, String(document.activeElement === a), a.getAttribute('href'), kept()[0].versions.map((v) => v.locked).join()];`);
    expect(row[0]).toContain('14. mars 2027');
    expect(row[0]).toContain('Holdt 14. mars 2027, Bergen, Påske');
    expect([row[1], row[3]]).toEqual(['true', 'true,false']);

    await open('/nb/manuskripter');
    expect(await run<string>(`return $('[data-list] a').textContent`)).toBe('HyrdenHoldt 14. mars 2027, Bergen, Påske');

    // The manuscript has gone on since, and the version is as it was.
    await run(`${SHEET} const devs = kept(); devs[0].versions[1].content = 'Ny tekst'; localStorage.setItem('bible-devotionals', JSON.stringify(devs));`);
    await open(row[2]!);
    const seen = await run<string[]>(`${SHEET}
      const text = $('[data-article]').textContent;
      $('[data-held]').click();
      fill([undefined, 'Oslo']);
      const changed = $('[data-held]').textContent;
      const focused = document.activeElement === $('[data-held]');
      await until(() => !$('dialog'));
      $('[data-held]').click();
      press('Fjern');
      return [text, changed, String(focused), String(all('[data-held]').length), String(document.activeElement === $('[data-add-held]'))];`);
    expect(seen[0]).toContain('Som den var.');
    expect(seen[0]).not.toContain('Ny tekst');
    expect(seen[1]).toContain('Oslo, Påske');
    expect(seen.slice(2)).toEqual(['true', '0', 'true']);

    const after = await run<string[]>(`${SHEET}
      press('Skriv videre på denne');
      const dev = kept()[0];
      return [dev.versions.at(-1).content, dev.versions.filter((v) => v.locked).map((v) => v.content).join('|')];`);
    expect(after).toEqual(['Som den var.', 'Som den var.|Ny tekst']);
  });

  test('a new manuscript of a version leaves the old one alone, and a version that is not there says so', async () => {
    await afresh('/nb/manuskripter');
    await run(OWN);
    await open('/nb/manuskripter/hyrden-1');
    await run(`${SHEET} press('Ta vare på denne versjonen'); fill(['Bergen']);`);
    await open('/nb/manuskripter/hyrden-1/versjon/v-1');
    const titles = await run<string[]>(`${SHEET} const line = $('[data-article]').textContent; press('Lag et nytt manuskript av den'); return [line, ...kept().map((d) => d.title)];`);
    expect(titles[0]).toContain('Versjon: Bergen');
    expect(titles.slice(1)).toEqual(['Hyrden', 'Hyrden (kopi)']);
    await open('/nb/manuskripter/hyrden-1/versjon/v-0');
    expect(await run<string>(`return $('[data-empty]').hidden ? '' : $('[data-empty]').textContent`)).toBe('Fant ikke versjonen.');
  });
});

test('nothing is wider than the phone, with large text and in every language', async () => {
  for (const [width, root] of [[320, '150%'], [390, '100%']] as const) {
    await page.setViewport({ width, height: 780, mobile: true });
    for (const lang of LOCALES) {
      await open(`/${lang}/manuskripter/ny?root=${encodeURIComponent(root)}`);
      const wide = await run<string[]>(`
        const over = (name) => document.documentElement.scrollWidth > innerWidth ? [name] : [];
        const inSheet = (name) => { const d = $('dialog'); return d.scrollWidth > d.clientWidth ? [name, ...[...d.querySelectorAll('*')].filter((n) => n.getBoundingClientRect().right > d.getBoundingClientRect().right).map((n) => n.className || n.localName)] : []; };
        const seen = over('page');
        $('[data-ms-insert]').click(); seen.push(...inSheet('chooser')); $('dialog').close();
        await until(() => !$('dialog'));
        $('[data-ms-do=link]').click(); seen.push(...inSheet('link')); $('dialog').close();
        return seen;`);
      await run(`localStorage.setItem('bible-devotionals', JSON.stringify([{ id: 'd', slug: 'd', title: 'Hyrden', createdAt: 1, updatedAt: 1, versions: [
        { id: 'v', name: 'Kristiansand domkirke', content: 'x', createdAt: 1, locked: true, presentations: [{ id: 'p', date: '2027-09-14', location: 'Kristiansand', event: 'Konfirmasjonsgudstjeneste', notes: 'x' }] },
        { id: 'w', name: '', content: 'x', createdAt: 2, locked: false }] }]))`);
      for (const at of ['', '/d', '/d/versjon/v']) {
        await open(`/${lang}/manuskripter${at}?root=${encodeURIComponent(root)}`);
        wide.push(...(await run<string[]>(`
          const seen = document.documentElement.scrollWidth > innerWidth ? ['${at || 'list'}'] : [];
          const ask = $('.ms-versions button, [data-add-held]');
          if (ask) { ask.click(); const d = $('dialog'); if (d.scrollWidth > d.clientWidth) seen.push('sheet ${at}'); d.close(); }
          return seen;`)));
      }
      await open(`/${lang}/personer/david`);
      await run(`sessionStorage.setItem('bible-writing', JSON.stringify({ slug: 'x', title: 'X', at: 0, marks: [',', '–'] }))`);
      await open(`/${lang}/personer/david?root=${encodeURIComponent(root)}`);
      const bar = await run<string[]>(`
        const bar = await until(() => $('.writing-bar'));
        const boxes = [...bar.children].map((c) => c.getBoundingClientRect());
        const cut = [...bar.children].filter((c) => c.scrollWidth > c.clientWidth + 1).length;
        const apart = boxes.every((b, i) => i === 0 || b.left >= boxes[i - 1].right);
        sessionStorage.clear();
        return [...(document.documentElement.scrollWidth > innerWidth ? ['bar'] : []), ...(cut ? ['cut'] : []), ...(apart ? [] : ['on top'])];`);
      expect([lang, width, ...wide, ...bar]).toEqual([lang, width]);
    }
  }
}, 120_000);
