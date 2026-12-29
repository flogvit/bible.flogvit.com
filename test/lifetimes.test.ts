// Who lived at the same time (docs/claude/samtidige.md). The years are written by hand
// in src/lib/lifetimes.ts; here they are held up against the numbers of Genesis, the
// people and the verses in the database, and the page in a real browser.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getVerses, initBooks } from '../src/lib/bible.ts';
import { ADAM, CHAIN, ERAS, LIFETIMES, lifetimeOf, livesIn, MEETINGS, shared } from '../src/lib/lifetimes.ts';
import { restOf, yearsIn } from '../src/lib/lifetimes-rest.ts';
import { personRows, restOfLives } from '../src/lib/study-lists.ts';
// @ts-expect-error — shared client module without types
import { span } from '../public/js/life-years.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
beforeAll(initBooks);

const app = createApp();
const PATH = '/tidslinje/samtidige';
const life = (id: string) => lifetimeOf(id)!;

describe('the years', () => {
  /** Age when the next one was born, and the whole life: Genesis 5, 7:6, 11:10-32, 12:4 with Acts 7:4, 21:5, 25:26. */
  const LINE: [id: string, father: number, age: number][] = [
    ['adam', 130, 930], ['set', 105, 912], ['enosj', 90, 905], ['kenan', 70, 910], ['mahalalel', 65, 895], ['jared', 162, 962], ['enok', 65, 365],
    ['metusalem', 187, 969], ['lamek-metusalems-sonn', 182, 777], ['noah', 502, 950], ['sem', 100, 600], ['arpaksjad', 35, 438], ['salaf', 30, 433],
    ['eber', 34, 464], ['peleg', 30, 239], ['reu', 32, 239], ['serug', 30, 230], ['nakor', 29, 148], ['tarah', 130, 205], ['abraham', 100, 175],
    ['isak', 60, 180], ['jakob-israel', 91, 147], ['josef-gt', 0, 110],
  ];
  test('from Adam to Joseph they are the sum of what Genesis says', () => {
    let year = ADAM;
    for (const [id, father, age] of LINE) {
      expect([id, life(id).from, life(id).to]).toEqual([id, year, year + age]);
      year += father;
    }
  });

  test('nobody is written twice, ends before they begin, or is outside every time', () => {
    expect(new Set(LIFETIMES.map(({ id }) => id)).size).toBe(LIFETIMES.length);
    const wrong = LIFETIMES.filter((l) => !Number.isInteger(l.from) || !Number.isInteger(l.to) || l.from > l.to || l.from === 0 || l.to === 0 || !l.known || !ERAS.some((era) => livesIn(era).includes(l)));
    expect(wrong).toEqual([]);
  });

  test('nobody lives for three years because we meet them for three', () => {
    // Those the Bible tells died young, or children of the time before Abraham aside.
    const short = LIFETIMES.filter((l) => l.met && span(l.from, l.to) < 20);
    expect(short.map(({ id }) => id)).toEqual([]);
    expect(LIFETIMES.filter((l) => l.met && (l.met[0] < l.from || l.met[1] > l.to))).toEqual([]);
  });

  test('there is no year 0', () => expect(span(-5, 30)).toBe(34));

  test('each in the chain lived at the same time as the next', () => {
    expect(CHAIN.slice(1).map((id, i) => shared(life(CHAIN[i]!), life(id)))).toEqual([243, 98, 50, 29]);
  });
});

describe('the meetings', () => {
  test('two who met lived at the same time, and are named once', () => {
    expect(MEETINGS.filter(({ a, b }) => !lifetimeOf(a) || !lifetimeOf(b) || shared(life(a), life(b)) === null)).toEqual([]);
    const pairs = MEETINGS.map(({ a, b }) => [a, b].sort().join(' '));
    expect(pairs.filter((pair, i) => pairs.indexOf(pair) !== i)).toEqual([]);
  });

  test('the verses are there', async () => {
    const missing: string[] = [];
    for (const { a, b, at: [book, chapter, from, to = from] } of MEETINGS) {
      const there = new Set((await getVerses(book, chapter, 'osnb')).map((v) => v.verse));
      for (let v = from; v <= to; v++) if (!there.has(v)) missing.push(`${a} ${b} ${book},${chapter},${v}`);
    }
    expect(missing).toEqual([]);
  });
});

describe('the page', () => {
  test('has everyone, and no two with the same name', async () => {
    const html = await (await app.request(`/nb${PATH}`)).text();
    const { people } = JSON.parse(/<script type="application\/json" data-lives[^>]*>([\s\S]*?)<\/script>/.exec(html)![1]!) as { people: Record<string, { name: string }> };
    expect(LIFETIMES.filter(({ id }) => !people[id]).map(({ id }) => id)).toEqual([]);
    const names = Object.values(people).map(({ name }) => name);
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  test('from one time there is a way back to the whole Bible, first among the times', async () => {
    const html = await (await app.request(`/nb${PATH}/david`)).text();
    expect(/<nav class="lt-eras"[^>]*>\s*<a [^>]*href="([^"]+)"[^>]*>([^<]+)/.exec(html)!.slice(1)).toEqual([`/nb${PATH}`, 'Hele Bibelen']);
  });

  test('a person who is on it leads there, and one who is not does not', async () => {
    const page = async (id: string) => (await app.request(`/nb/personer/${id}`)).text();
    expect(await page('sem')).toContain(`/nb${PATH}#sem`);
    expect(await page('gabriel')).not.toContain(PATH);
  });
});

describe('the rest of the people', () => {
  test('the years on their own page are read', () => {
    expect(yearsIn('ca. 1050–1010 f.Kr.')).toEqual([-1050, -1010]);
    expect(yearsIn('ca. 1000 f.Kr.')).toEqual([-1020, -980]);
    expect(yearsIn('ca. 500-tallet f.Kr.')).toEqual([-599, -500]);
    expect(yearsIn('ca. 600–500-tallet f.Kr.')).toEqual([-699, -500]);
    expect(yearsIn('6. århundre f.Kr.')).toEqual([-599, -500]);
    expect(yearsIn('1. århundre e.Kr.')).toEqual([1, 100]);
    expect(yearsIn('ca. 51 f.Kr. - 21 e.Kr.')).toEqual([-51, 21]);
    expect(yearsIn('død 727 f.Kr.')).toEqual([-767, -727]);
    expect(yearsIn('ca. 1530–1407 f.Kr. (døde 123 år gammel)')).toEqual([-1530, -1407]);
    for (const nothing of ['?', 'Før syndfloden', 'levde 137 år', undefined]) expect(yearsIn(nothing)).toBeNull();
  });

  test('a child is a generation after the parent, also when the page says another year', () => {
    const { lives, undated } = restOf([
      { id: 'a', era: 'patriarchs', father: 'ismael', lifespan: 'ca. 1700 f.Kr.' },
      { id: 'b', era: 'patriarchs', father: 'a' },
      { id: 'c', era: 'return' },
    ]);
    expect(lives.map(({ id, from }) => [id, from])).toEqual([['a', life('ismael').from + 30], ['b', life('ismael').from + 60]]);
    expect(undated).toEqual([{ id: 'c', era: 'exile' }]);
  });

  test('everyone we have a page for is on the page of a time, and nobody else', async () => {
    const all = (await personRows()).filter((p) => !p.kind).map((p) => p.id);
    const found = new Set<string>();
    for (const era of ERAS) {
      const html = await (await app.request(`/nb${PATH}/${era.id}`)).text();
      for (const [, id] of html.matchAll(/<li[^>]*>\s*<a href="\/nb\/personer\/([^"]+)"/g)) found.add(id!);
    }
    expect(all.length).toBeGreaterThan(1800);
    expect(all.filter((id) => !found.has(id))).toEqual([]);
    expect([...found].filter((id) => !all.includes(id))).toEqual([]);
  });

  test('their years are whole, and in a time', async () => {
    const { lives } = await restOfLives();
    expect(lives.filter((l) => !Number.isInteger(l.from) || !Number.isInteger(l.to) || l.from > l.to || l.from === 0 || l.to === 0 || !ERAS.some((era) => livesIn(era, lives).includes(l)))).toEqual([]);
  });
});

describe('in the browser', () => {
  let chrome: Chrome;
  let page: Page;
  let server: ReturnType<typeof startServer>;
  beforeAll(async () => {
    server = startServer({ fetch: (req) => app.fetch(req) });
    chrome = await Chrome.launch();
    page = await chrome.open(new URL(`/nb${PATH}`, server.url).href);
    await page.setViewport({ width: 390, height: 800 });
  });
  afterAll(async () => { await chrome?.close(); server?.stop(true); });

  test('the slider lights up those who live', async () => {
    const alive = await page.evaluate((year: number) => {
      const era = document.querySelector('#tid-abraham')!;
      const slider = era.querySelector('input')!;
      slider.value = String(year);
      slider.dispatchEvent(new Event('input'));
      return [...era.querySelectorAll<HTMLElement>('.is-alive')].map((row) => row.dataset.life);
    }, life('isak').from);
    expect(alive).toContain('sem');
    expect(alive).toContain('eber');
    expect(alive).not.toContain('noah');
    expect(alive).not.toContain('jakob-israel');
  });

  test('a name opens the card, and the address is of that person', async () => {
    const card = await page.evaluate(() => {
      document.querySelector<HTMLElement>('#tid-jeremiah [data-life="jeremia"] > a')!.click();
      const dialog = document.querySelector<HTMLDialogElement>('.lt-card')!;
      return { open: dialog.open, hash: location.hash, met: dialog.querySelector('[data-met]')!.textContent };
    });
    expect(card).toMatchObject({ open: true, hash: '#jeremia' });
    expect(card.met).toContain('Baruk');
  });
});
