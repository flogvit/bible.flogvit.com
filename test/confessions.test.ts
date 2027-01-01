// The confessions of the churches (#668): the pages, every way to them, and how they look on a phone.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { citedOn, getConfessions, SUBJECTS } from '../src/lib/confessions.ts';
import { CONFESSIONS_LOCALES, CONFESSIONS_PATH, SIDE_BY_SIDE_PATH, subjectPath } from '../src/lib/confessions-path.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { languageScopedPaths, studyPaths } from '../src/lib/sitemap-paths.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;
beforeAll(async () => {
  await initBooks();
  server = startServer({ idleTimeout: 60, fetch: app.fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);
afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const html = async (path: string) => {
  const res = await app.request(path);
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll("'", '&#39;').replaceAll('"', '&quot;');

describe('the pages', () => {
  test('every confession is in the list, and its page has every sentence, its verses and the original', async () => {
    for (const locale of CONFESSIONS_LOCALES) {
      const all = await getConfessions(locale);
      expect(all.length).toBeGreaterThanOrEqual(3);
      expect(all.map((c) => c.language)).toEqual(all.map(() => locale));
      const list = await html(`/${locale}${CONFESSIONS_PATH}`);
      for (const one of all) {
        expect(list).toContain(`href="/${locale}${CONFESSIONS_PATH}/${one.id}"`);
        const text = await html(`/${locale}${CONFESSIONS_PATH}/${one.id}`);
        const parts = one.sections.flatMap((s) => s.parts);
        expect(parts.filter((p) => !text.includes(escape(p.text)) || !text.includes(escape(p.original)))).toEqual([]);
        expect(text.split('class="dt-passage"').length - 1).toBeGreaterThanOrEqual(parts.filter((p) => p.verses.length).length);
        for (const said of parts.flatMap((p) => [p.heading ?? '', p.question ?? ''])) expect(text).toContain(escape(said));
      }
    }
    expect((await app.request(`/nb${CONFESSIONS_PATH}/finnes-ikke`)).status).toBe(404);
  });

  test('side by side: every sentence of the chosen is there, under its subject, and nothing of the others', async () => {
    const all = await getConfessions('nb');
    const [one, other, left] = all;
    const text = await html(`/nb${SIDE_BY_SIDE_PATH}?med=${one!.id},${other!.id}`);
    for (const { sections } of [one!, other!]) for (const p of sections.flatMap((s) => s.parts)) {
      const row = text.slice(text.indexOf(`id="${p.subject}"`)).split('</section>')[0];
      expect(row).toContain(escape(p.text));
    }
    expect(text).not.toContain(`${CONFESSIONS_PATH}/${left!.id}#`);
    expect(text).toContain('content="noindex,follow"');
    expect(await html(`/nb${SIDE_BY_SIDE_PATH}`)).not.toContain('noindex');
  });

  test('a catechism has its questions above the answers, its parts at the top, and its preface folded', async () => {
    const one = (await getConfessions('nb')).find((c) => c.id === 'luthers-lille-katekisme')!;
    const text = await html(`/nb${CONFESSIONS_PATH}/${one.id}`);
    expect(text).toMatch(/Det første budet<\/h3><p class="cf-text">Du skal ikke ha andre guder\.<\/p>/);
    expect(text).toMatch(/<p class="cf-question">Hva betyr det\?<\/p><p class="cf-text"(?: id="[^"]+")?>Vi skal frykte, elske og stole på Gud/);
    expect(text).toContain('<details class="fl-expand cf-preface" id="del-1">');
    one.sections.forEach((s, i) => { if (!s.preface) expect(text).toContain(`href="#del-${i + 1}">${s.title}</a>`); });
    expect(await html(`/nb${CONFESSIONS_PATH}/nikensk`)).not.toContain('data-contents');
  });

  test('every church has its own heading, and the reader chooses from all of them, four at a time', async () => {
    const all = await getConfessions('nb');
    const list = await html(`/nb${CONFESSIONS_PATH}`);
    expect(['Felles for mange kirker', 'Den katolske kirken', 'Den ortodokse kirken', 'Den lutherske kirken', 'De reformerte kirkene', 'De anglikanske kirkene', 'Metodistkirkene', 'Baptistmenighetene', 'Mennonittene', 'Pinsebevegelsen'].filter((h) => !list.includes(h))).toEqual([]);
    const text = await html(`/nb${SIDE_BY_SIDE_PATH}?med=${all.map((c) => c.id).join(',')}`);
    expect(text.split(/class="fl-chip"[^>]* aria-current="true"/).length - 1).toBe(4);
    expect(text.split('class="fl-chip is-full"').length - 1).toBe(all.length - 4);
    const first = await html(`/nb${SIDE_BY_SIDE_PATH}`);
    for (const c of all) expect(first).toContain(`>${escape(c.title)}</a>`);
  });

  test('a long answer side by side opens with what can be read at once, and folds the rest', async () => {
    const one = (await getConfessions('nb')).find((c) => c.id === 'den-augsburgske-bekjennelse')!;
    const row = (await html(`/nb${SIDE_BY_SIDE_PATH}?med=${one.id},nikensk`)).split('id="skikker"')[1]!.split('</section>')[0]!;
    const [open, folded] = row.split('<details class="cf-more">') as [string, string];
    const said = one.sections.flatMap((s) => s.parts).filter((p) => p.subject === 'skikker');
    expect(open).toContain(`<p>${escape(said[0]!.text)}</p>`);
    expect(folded).toContain(`<p>${escape(said.at(-1)!.text)}</p>`);
    expect(await html(`/nb${SIDE_BY_SIDE_PATH}?med=nikensk,apostolisk`)).not.toContain('cf-more');
  });

  test('the first subject side by side is one they all speak of', async () => {
    for (const c of await getConfessions('nb')) expect(c.sections.some((s) => s.parts.some((p) => p.subject === SUBJECTS[0]))).toBeTrue();
  });

  test('a language without them has the English text, and says so', async () => {
    const text = await html(`/de${CONFESSIONS_PATH}/nikensk`);
    expect(text).toContain('Der Text ist auf Englisch.');
    expect(text).toContain('<section class="dt-part" id="del-1" lang="en">');
  });
});

describe('beside the Bible (#675)', () => {
  const MATTHEW = 40;
  const row = (text: string, id: string) => text.split(`data-block-id="${id}"`)[1]?.split('</details>')[0];

  test('a verse has every confession that refers to it, and each link leads to a sentence that does', async () => {
    const cited = await citedOn(MATTHEW, 28, 'nb', 19);
    const expected = (await getConfessions('nb')).filter((c) => c.sections.some((s) => s.parts.some((p) => p.verses.some((v) => v.bookId === MATTHEW && v.chapter === 28 && (v.verses ?? [v.verse]).includes(19)))));
    expect(new Set(cited.map((c) => c.confession))).toEqual(new Set(expected.map((c) => c.id)));
    const text = row(await html('/nb/vers/matt-28-19'), 'confessions')!;
    for (const c of expected) expect(text).toContain(`>${escape(c.title)}</h4>`);
    const links = [...text.matchAll(/href="([^"#]+)#([^"]+)"/g)];
    expect(links.length).toBeGreaterThanOrEqual(expected.length);
    for (const [, path, id] of links) {
      const own = (await html(path!)).split(`id="${id}"`);
      expect(`${path}#${id}: ${own.length - 1}`).toBe(`${path}#${id}: 1`);
      expect(own[1]!.split('<div class="cf-part')[0]).toContain('Matt');
    }
  });

  test('a chapter has them too, one without any has no row, and neither has a language they are not written in', async () => {
    const cited = await citedOn(MATTHEW, 28, 'nb');
    const text = row(await html('/nb/matt/28'), 'bekjennelser')!;
    for (const c of cited) expect(text).toContain(`${CONFESSIONS_PATH}/${c.confession}#`);
    const used = new Set((await getConfessions('nb')).flatMap((c) => c.sections.flatMap((s) => s.parts.flatMap((p) => p.verses.filter((v) => v.bookId === 1).map((v) => v.chapter)))));
    const none = Array.from({ length: 50 }, (_, i) => i + 1).find((n) => !used.has(n))!;
    expect(row(await html(`/nb/1mos/${none}`), 'bekjennelser')).toBeUndefined();
    expect(row(await html('/de/matt/28'), 'bekjennelser')).toBeUndefined();
    expect(row(await html('/de/vers/matt-28-19'), 'confessions')).toBeUndefined();
  });

  test('a theme leads to what they say about it, and one they do not speak of does not', async () => {
    expect(await html('/nb/temaer/dapen')).toContain(`href="/nb${subjectPath('dapen')}"`);
    expect(await html('/nb/temaer/sinne')).not.toContain(CONFESSIONS_PATH + '/om/');
  });
});

describe('one subject (#676)', () => {
  test('every subject has every sentence of every confession about it, and nothing of another', async () => {
    const all = await getConfessions('nb');
    const list = await html(`/nb${CONFESSIONS_PATH}`);
    for (const subject of SUBJECTS) {
      const text = await html(`/nb${subjectPath(subject)}`);
      expect(list).toContain(`href="/nb${subjectPath(subject)}"`);
      for (const c of all) {
        const own = c.sections.flatMap((s) => s.parts).filter((p) => p.subject === subject);
        const section = text.split(`<section class="dt-part cf-cell" id="${c.id}">`)[1]?.split('</section>')[0];
        expect(`${subject} ${c.id} ${section !== undefined}`).toBe(`${subject} ${c.id} ${own.length > 0}`);
        expect(own.filter((p) => !section!.includes(escape(p.text)))).toEqual([]);
      }
    }
    expect((await app.request(`/nb${CONFESSIONS_PATH}/om/finnes-ikke`)).status).toBe(404);
  });
});

describe('the ways to them', () => {
  test('the menu, the front page and the quick search lead there in every language that has them, and in no other', async () => {
    for (const locale of LOCALES) {
      const links = (await html(`/${locale}`)).split(`href="/${locale}${CONFESSIONS_PATH}"`).length - 1;
      expect(`${locale}: ${links}`).toBe(`${locale}: ${CONFESSIONS_LOCALES.includes(locale) ? 3 : 0}`);
    }
    expect(await Bun.file('public/js/cmdk.js').text()).toContain(`to: '${CONFESSIONS_PATH}', group: 'menu.lookUp', langs: ['${CONFESSIONS_LOCALES.join("', '")}']`);
  });

  test('the sitemaps have each of them in the languages it is written in', async () => {
    const scoped = new Map([...(await languageScopedPaths()), ...(await studyPaths())]);
    for (const path of [CONFESSIONS_PATH, SIDE_BY_SIDE_PATH, subjectPath('dapen'), ...(await getConfessions('nb')).map((c) => `${CONFESSIONS_PATH}/${c.id}`)]) {
      expect(`${path} ${[...(scoped.get(path) ?? [])].sort()}`).toBe(`${path} ${[...CONFESSIONS_LOCALES].sort()}`);
    }
  });

  test.each([['trosbekjennelsen', 'apostolisk'], ['apostolisk trosbekjennelse', 'apostolisk'], ['nikensk', 'nikensk'], ['credo', 'apostolisk'], ['Athanasius', 'athanasiansk'], ['katekismen', 'luthers-lille-katekisme'], ['Luthers lille katekisme', 'luthers-lille-katekisme']])('a search for «%s» finds it', async (q, id) => {
    expect(await html(`/nb/sok?q=${encodeURIComponent(q)}`)).toContain(`href="/nb${CONFESSIONS_PATH}/${id}"`);
    expect(await html(`/api/search/top?lang=nb&q=${encodeURIComponent(q)}`)).toContain(`"url":"${CONFESSIONS_PATH}/${id}"`);
  });

  test.each(['gud', 'troen', 'fader', 'den'])('a search for «%s» does not', async (q) => {
    expect(await html(`/api/search/top?lang=nb&q=${q}`)).not.toContain(CONFESSIONS_PATH);
  });
});

describe('on a phone, with large text', () => {
  test.each([[320, 16], [320, 24], [390, 16], [390, 24]])('%i px wide with %i px text: nothing is wider than the screen', async (width, size) => {
    for (const path of [CONFESSIONS_PATH, subjectPath('dapen'), `${CONFESSIONS_PATH}/nikensk`, `${CONFESSIONS_PATH}/luthers-lille-katekisme`, SIDE_BY_SIDE_PATH, `${SIDE_BY_SIDE_PATH}?med=apostolisk,luthers-lille-katekisme`]) {
      await page.setViewport({ width, height: 844 });
      await page.navigate(`${server.url.origin}/nb${path}`);
      await page.evaluate((px) => { document.documentElement.style.fontSize = `${px}px`; }, size);
      await Bun.sleep(200);
      const wide = await page.measure(() => [
        document.documentElement.scrollWidth > innerWidth ? 'the page' : '',
        ...[...document.querySelectorAll<HTMLElement>('.cf-part, .cf-text, .cf-west, .cf-cell, .cf-cell p, .cf-heading, .cf-question, .cf-under, .cf-choose h2, .cf-row > h2, .cf-compare a, .dt-aside p')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 1).map((e) => e.className || e.tagName),
      ].filter(Boolean));
      expect({ path, wide }).toEqual({ path, wide: [] });
    }
  });

  test.each([[320, 16], [320, 24], [390, 16]])('%i px wide with %i px text: every confession to choose among is on the screen', async (width, size) => {
    await page.setViewport({ width, height: 844 });
    await page.navigate(`${server.url.origin}/nb${SIDE_BY_SIDE_PATH}`);
    await page.evaluate((px) => { document.documentElement.style.fontSize = `${px}px`; }, size);
    await Bun.sleep(200);
    const outside = await page.measure(() => [...document.querySelectorAll('.cf-choose .fl-chip')].filter((e) => { const box = e.getBoundingClientRect(); return box.left < 0 || box.right > innerWidth || box.width === 0; }).map((e) => e.textContent));
    expect(outside).toEqual([]);
  });

  test('side by side is one column on a phone, and one for each on a wide screen', async () => {
    const columns = async (width: number) => {
      await page.setViewport({ width, height: 844, mobile: width < 600 });
      await page.navigate(`${server.url.origin}/nb${SIDE_BY_SIDE_PATH}`);
      return page.measure(() => new Set([...document.querySelector('.cf-cells')!.children].map((e) => e.getBoundingClientRect().left)).size);
    };
    expect(await columns(390)).toBe(1);
    expect(await columns(1280)).toBe(3);
  });
});
