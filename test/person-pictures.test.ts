// The pictures of the people (#409): everybody has one, it is put together from
// parts that are in the file, and who belongs together is worked out from the
// people as they are now.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getSql } from '../src/lib/db.ts';
import { getAllPersonsData, initBooks } from '../src/lib/bible.ts';
import { recipe } from '../src/lib/person-pictures.ts';
import pictures from '../src/lib/person-pictures.json' with { type: 'json' };
import themeCasts from '../src/lib/theme-casts.json' with { type: 'json' };
import dayCasts from '../src/lib/day-casts.json' with { type: 'json' };
import { LINK_KINDS, personLinks, personLinksKey, syncPersonLinks, type LinkedPerson, type PersonLinks } from '../src/lib/person-links.ts';
import { dayBook } from '../src/lib/church-year.ts';
import { chapterCast, familyOf, faceName, KNOWN_STORIES, STORY_PARTS, storyRows } from '../src/lib/study-lists.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { StoryPicture } from '../src/views/story.tsx';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
let ids: Set<string>;
let links: PersonLinks;

beforeAll(async () => {
  await initBooks();
  ids = new Set((await getAllPersonsData('nb')).map((p) => p.id));
  const rows = await Promise.all(LINK_KINDS.map(async (kind) => {
    const [row] = (await getSql()`SELECT value FROM db_meta WHERE \`key\` = ${personLinksKey(kind)}`) as { value: string }[];
    return [kind, JSON.parse(row!.value)] as const;
  }));
  links = Object.fromEntries(rows) as unknown as PersonLinks;
}, 60_000);

describe('the pictures', () => {
  test('every person has one. A new person gets theirs with: bun scripts/person-pictures.ts <persons.json>', () => {
    expect([...ids].filter((id) => !recipe(id))).toEqual([]);
  });

  test('every part and every colour they ask for is there', async () => {
    const parts = new Set([...(await Bun.file('public/img/people.svg').text()).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]!));
    const css = await Bun.file('public/css/people.css').text();
    const missing = new Set<string>();
    for (const id of Object.keys(pictures)) {
      const r = recipe(id)!;
      const figure = r.back.some((p) => p.startsWith('body-')) ? ['head'] : [];
      for (const part of [...r.back, ...figure, ...r.head, ...r.front]) if (!parts.has(part)) missing.add(part);
      for (const look of r.look.split(' ').filter(Boolean)) if (!css.includes(`.${look} {`)) missing.add(look);
    }
    expect([...missing]).toEqual([]);
  });

  test('no two people look the same, but for the names of the devil', () => {
    const like = Map.groupBy(Object.entries(pictures), ([, line]) => line.slice(0, line.lastIndexOf(';')));
    const same = [...like.values()].filter((people) => people.length > 1 && !/whole-serpent/.test(people[0]![1]));
    expect(same.map((people) => people.map(([id]) => id))).toEqual([]);
  });

  test('the people chosen for the themes and the days are among the people', () => {
    expect([themeCasts, dayCasts].flatMap((c) => Object.values(c).flat()).filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe('who belongs together', () => {
  test('nobody in it is unknown, and nobody is their own family', () => {
    const { families, chapters, stories, events } = links;
    const named = [
      ...Object.keys(families),
      ...Object.values(families).flatMap((f) => [f.father, f.mother, ...(f.partners ?? []).flatMap(([p, c]) => [p, ...c]), ...(f.children ?? []), ...(f.siblings ?? [])]),
      ...Object.values(chapters).flat(), ...Object.values(stories).flat(), ...Object.keys(events), ...Object.values(events).flat(),
    ].filter((id) => id !== undefined && id !== null);
    expect(named.filter((id) => !ids.has(id))).toEqual([]);
    expect(Object.entries(families).filter(([id, f]) => JSON.stringify(f).includes(`"${id}"`)).map(([id]) => id)).toEqual([]);
  });

  test('the base has what the people of today give: nothing is written again', async () => {
    expect(await syncPersonLinks(getSql())).toEqual([]);
  });

  test('the family is read both ways', async () => {
    const people: LinkedPerson[] = [
      { id: 'david', name: 'David', family: { spouse: 'mikal', children: [] } },
      { id: 'haggit', name: 'Haggit' },
      { id: 'mikal', name: 'Mikal' },
      { id: 'adonja', name: 'Adonja', family: { father: 'david', mother: 'haggit' } },
      { id: 'nefeg', name: 'Nefeg', family: { father: 'david', mother: 'nobody-knows' } },
    ];
    const { families } = personLinks(people, []);
    expect(families.david).toEqual({ partners: [['haggit', ['adonja']], ['mikal', []]], children: ['nefeg'] });
    expect(families.adonja).toEqual({ father: 'david', mother: 'haggit', siblings: ['nefeg'] });
    // The real David names three children himself.
    const real = await familyOf('david');
    expect([...(real.partners ?? []).flatMap(([, c]) => c), ...(real.children ?? [])].length).toBeGreaterThan(12);
  });

  test('an event has the other person it names, also when the verses do not name them', () => {
    const at = (verseId: number) => [{ bookId: 9, chapterId: 17, verseId }];
    const { events } = personLinks([
      { id: 'david', name: 'David', references: at(45), keyEvents: [
        { title: 'Seier over Goliat', description: '', verses: [{ bookId: 9, chapter: 17, verses: [45] }] },
        { title: 'Jerusalem', description: 'David bygde', verses: [{ bookId: 10, chapter: 5, verses: [6] }] },
      ] },
      { id: 'goliat', name: 'Goliat (kjempen)', references: at(4) },
    ], []);
    expect(events).toEqual({ david: ['goliat', null] });
  });

  test('the name under a face is without what tells people of the same name apart', () => {
    expect(faceName('Simeon (Leas sønn)')).toBe('Simeon');
    expect(faceName('Jotam (Jerubbaals (Gideons) yngste sønn som overlevde)')).toBe('Jotam');
  });
});

describe('on the pages', () => {
  test('the chapter shows who is in it, in every language, and a chapter without people shows nothing', async () => {
    expect((await chapterCast(9, 17)).slice(0, 5)).toEqual(['david', 'saul', 'filisterne', 'isai', 'goliat']);
    for (const locale of LOCALES) {
      const page = await html(`/${locale}/1sam/17`);
      const who = page.split('data-who')[1]?.split('</section>')[0] ?? '';
      expect(who, locale).toContain(`href="/${locale}/personer/goliat"`);
      expect(who.match(/class="who-card/g)?.length, locale).toBe(who.match(/class="face"/g)?.length);
    }
    expect(await html('/nb/ordsp/4')).not.toContain('data-who');
  });

  test('the page of a person says which verse the drawing is from, and shows the family and the others in the life', async () => {
    const page = await html('/nb/personer/david');
    expect(page).toContain('<a href="/nb/1sam/16#v23">På tegningen: 1 Sam 16,23</a>');
    for (const id of ['isai', 'batseba', 'salomo', 'absalom']) expect(page).toContain(`class="face" href="/nb/personer/${id}"`);
    expect(page).toContain('<span class="sr-only">Far: </span>');
  });

  // The stories that have one of their own: test/story-pictures.test.ts.
  test('a story that is newer than the pictures shows who is in it, and one without people the cover of its book', () => {
    expect(String(StoryPicture({ slug: 'not-drawn-yet', ids: ['debora', 'barak'], book: 7 }))).toMatch(/(?:class="person [^>]*>.*){2}/s);
    for (const ids of [[], ['nobody-we-know']]) expect(String(StoryPicture({ slug: 'not-drawn-yet', ids, book: 7 }))).toContain('#cover-7"');
  });

  test('the known stories are there, first on the page, in the languages that have the stories', async () => {
    const stories = new Set((await storyRows()).map((s) => s.slug));
    expect(KNOWN_STORIES.filter((slug) => !stories.has(slug))).toEqual([]);
    const page = await html('/nb/historier');
    // The parts of the Bible come after them. The band has the way to those that can be watched.
    for (const slug of KNOWN_STORIES) expect(page.indexOf(`/historier/${slug}"`), slug).toBeLessThan(page.indexOf(`/historier/kategori/${STORY_PARTS[0]!.key}`));
  });

  test('every theme and every day of the year has its people', async () => {
    const themes = [...(await html('/nb/temaer')).matchAll(/<a href="\/nb\/temaer\/[^"]+">.*?<\/a>/gs)].map((m) => m[0]);
    expect(themes.length).toBeGreaterThan(30);
    expect(themes.filter((a) => !a.includes('person-wide'))).toEqual([]);
    const days = [...(await html('/nb/dager?utvalg=hoytid')).matchAll(/<a class="fl-row fl-link-row cy-row" href="\/nb\/dager\/[^"]+">.*?<\/a>/gs)].map((m) => m[0]);
    expect(days.length).toBeGreaterThan(30);
    expect(days.filter((a) => !a.includes('person-day')).map((a) => /href="([^"]+)"/.exec(a)![1])).toEqual([]);
  });

  test('a church day has its colour, and a Jewish festival that of its book', () => {
    const day = (id: string, category: string, colour?: string) => ({ date: '2027-03-26', day: { id, category, colour } }) as unknown as Parameters<typeof dayBook>[0];
    expect(dayBook(day('langfredag', 'easter', 'black'))).toBe(66);
    expect(dayBook(day('purim', 'jewish'))).toBe(17);
  });

  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ idleTimeout: 60, fetch: withRootSize(app.fetch) });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);
  const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;

  test('a press on a face shows who it is, another press closes it, and only one is open', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate(`${server.url.origin}/nb/1sam/17`);
    const seen = await run<string[][]>(`
      const faces = [...document.querySelectorAll('.who-row .face')];
      const open = () => [...document.querySelectorAll('.who-card:not([hidden]) .who-name')].map((n) => n.textContent);
      const seen = [open()];
      for (const i of [0, 4, 4]) { faces[i].click(); seen.push(open()); }
      return [...seen, [location.pathname]];`);
    expect(seen).toEqual([[], ['David'], ['Goliat'], [], ['/nb/1sam/17']]);
  });

  test('the words in the band and the names under the faces are inside the page, on a small phone with large text', async () => {
    const out: string[] = [];
    for (const path of ['/nb/personer', '/nb/personer/johannes-doperen', '/en/personer/nebukadnesar', '/de/personer/david', '/nb/1sam/17', '/nb/temaer', '/fi/historier', '/nb/dager']) {
      for (const [width, scale] of [[320, 1], [320, 1.5], [390, 1], [390, 1.5]] as const) {
        await page.setViewport({ width, height: 844 });
        await page.navigate(`${server.url.origin}${path}?root=${scale * 16}px`);
        out.push(...(await run<string[]>(`
          await new Promise((r) => setTimeout(r, 50));
          const wrong = [];
          if (document.documentElement.scrollWidth > innerWidth) wrong.push('the page is wider than the screen');
          for (const el of document.querySelectorAll('.band h1, .band p, .face > span:last-child, .person-tiles b')) {
            if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') wrong.push('cut: ' + el.textContent);
          }
          const from = document.querySelector('.person-from'), above = document.querySelector('.band-in > p:not(.person-from)');
          if (from && above && above.getBoundingClientRect().bottom > from.getBoundingClientRect().top + 1) wrong.push('the verse lies over the words');
          return wrong.map((w) => '${path} ${width} px ${scale}: ' + w);`)));
      }
    }
    expect(out).toEqual([]);
  });
});
