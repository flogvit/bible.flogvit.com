// The reader's own pages (#351): my verses, the reading map, the reading plans and
// the manuscripts. The data goes the way it goes for a reader: synced to the
// server, shown by it, and shown again by user.js from the browser's own copy.

import { afterAll, afterEach, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { kontoUser, startMockKonto } from './mock-konto.ts';
import { testUserId } from './test-users.ts';
import { createApp } from '../src/app.ts';
import { getAllReadingPlansList, getReadingPlanById, getStudyAddresses, isSeries } from '../src/lib/bible.ts';
import { makeT } from '../src/lib/i18n.ts';
import type { PlanDay } from '../src/lib/shared-plan.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { nextUnread } from '../src/lib/reading-map.ts';
import { ensureSchema } from '../src/lib/schema.ts';
// @ts-expect-error — shared client module without types
import { collectMine, countMine, mineHtml } from '../public/js/mine.js';
// @ts-expect-error — shared client module without types
import { today } from '../public/js/reading-plan.js';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const t = makeT('nb');
const USER = testUserId(51);
const PLUS = { cookie: 'fv-session=plus', 'content-type': 'application/json' };

const FAVORITE = { bookId: 43, chapter: 3, verse: 16, addedAt: 3000 };
const NOTE = { id: 'n1', bookId: 45, chapter: 8, verse: 28, content: 'Compare <b>verse</b> 18.', createdAt: 1, updatedAt: 2000 };
const TOPICS = {
  topics: [{ id: 'a', name: 'Håp' }],
  verseTopics: [{ bookId: 43, chapter: 3, verse: 16, topicId: 'a' }],
  itemTopics: [
    { itemType: 'verse', itemId: '43-3-16', topicId: 'a' },
    { itemType: 'person', itemId: 'abraham', topicId: 'a' },
  ],
};
const LIST = { id: 'l1', name: 'Utenat', refs: ['joh-3-16', 'fil-4-6-7'], createdAt: 1, updatedAt: 1000 };
const PLAN = 'romerbrevet';

let mock: ReturnType<typeof Bun.serve>;
let app: ReturnType<typeof createApp>;
const html = async (path: string, headers: Record<string, string> = PLUS) => (await app.request(path, { headers })).text();
const sync = (changes: unknown[], lastSyncAt = 0) =>
  app.request('/api/sync', { method: 'POST', headers: PLUS, body: JSON.stringify({ deviceId: 'd', lastSyncAt, changes }) });

async function cleanup() {
  await getSql()`DELETE FROM sync_items WHERE user_id = ${USER}`;
  await getSql()`DELETE FROM sync_cursors WHERE user_id = ${USER}`;
}

beforeAll(async () => {
  mock = startMockKonto({ plus: () => kontoUser({ id: USER, plus: true, plusUntil: '2099-01-01T00:00:00.000Z' }) });
  app = createApp();
  await ensureSchema(getSql());
  await cleanup();
  const at = Date.now();
  const change = (dataType: string, itemId: string, data: unknown) => ({ dataType, itemId, data, updatedAt: at });
  const res = await sync([
    change('favorites', '43-3-16', FAVORITE),
    change('notes', 'n1', NOTE),
    change('topics', '_singleton', TOPICS),
    change('verseLists', 'l1', LIST),
    change('activePlan', '_singleton', PLAN),
    ...[1, 2, 3].map((ch) => change('readingProgress', `45-${ch}`, { firstAt: 1, lastAt: 1, count: 1, opens: 1 })),
  ]);
  expect(res.status).toBe(200);
});
afterAll(async () => {
  await cleanup();
  await closeSql();
  mock.stop(true);
});

describe('what is kept on a verse is put together', () => {
  const books = [['joh', 43, 'Johannes'], ['fil', 50, 'Filipperne'], ['rom', 45, 'Romerne']];
  const mine = collectMine({ favorites: [FAVORITE], notes: [NOTE], topics: TOPICS, verseLists: [LIST] }, books);

  test('a verse kept in four ways is one place, and the last changed is first', () => {
    expect(mine.places.map((p: { key: string }) => p.key)).toEqual(['43-3-16-16', '45-8-28-28', '50-4-6-7']);
    expect(countMine(mine)).toEqual({ all: 3, favorites: 1, notes: 1, topics: 1, lists: 2 });
  });
  test('something else marked with a topic is kept beside the verses', () => {
    expect(mine.items).toEqual([{ type: 'person', id: 'abraham', topicId: 'a' }]);
  });
  test('a topic the reader has made is there before anything is marked with it', () => {
    const own = collectMine({ favorites: [], notes: [], verseLists: [], topics: { topics: [{ id: 't1', name: 'Nåde' }], verseTopics: [], itemTopics: [] } }, []);
    const { html } = mineHtml(own, { show: 'topics' }, { t: (k: string) => k, books: [], href: (p: string) => p, texts: new Map(), marks: [',', '–'], itemNames: {} });
    expect(html).toContain('Nåde');
    expect(html).toContain('my.topicEmpty');
  });
  test('nothing kept is an empty list', () => {
    expect(countMine(collectMine({ topics: null }, books)).all).toBe(0);
  });
});

describe('the server shows the synced copy', () => {
  test('a note is shown with its verse, and leads to it', async () => {
    const page = await html('/nb/notater');
    expect(page).toContain('Romerne 8,28');
    expect(page).toContain('href="/nb/rom/8#v28"');
    expect(page).toMatch(/class="mv-text">[^<]{20,}</);
    expect(page).toContain('Compare &lt;b>verse&lt;/b> 18.');
    expect(page).not.toContain('45-8-28<');
    expect(page).not.toContain('Johannes 3,16');
  });
  test('the old addresses show the list with their own choice made', async () => {
    for (const [path, name] of [['mine-vers', 'Alle'], ['favoritter', 'Favoritter'], ['notater', 'Notater'], ['emner', 'Emner'], ['lister', 'Lister']]) {
      expect(await html(`/nb/${path}`)).toMatch(new RegExp(`href="/nb/${path}" aria-current="page"[^>]*>${name}`));
    }
  });
  test('a topic leads to what is marked with it, by its name', async () => {
    const page = await html('/nb/emner');
    expect(page).toContain('href="/nb/personer/abraham">Abraham<');
    expect(page).toContain('Johannes 3,16');
  });
  // The id of a plan is a string, and reading it as JSON stopped every sync.
  test('a reader who follows a plan can still sync', async () => {
    const res = await sync([]);
    expect(res.status).toBe(200);
    const { changes } = (await res.json()) as { changes: { dataType: string; data: unknown }[] };
    expect(changes.find((c) => c.dataType === 'activePlan')?.data).toBe(PLAN);
  });
  test('without an account every page says what it gives', async () => {
    for (const path of ['mine-vers', 'favoritter', 'notater', 'emner', 'lister', 'lesekart', 'manuskripter']) {
      const page = await html(`/nb/${path}`, {});
      expect(page).toMatch(/data-mine-out="(true)?"(?! hidden)/);
      expect(page).toMatch(/data-mine-in="(true)?" hidden/);
      expect(page).toContain('Logg inn');
    }
  });
});

describe('the reading map', () => {
  test('every chapter is a link', async () => {
    const page = await html('/nb/lesekart');
    expect(page.match(/data-chapter="\d+"/g)).toHaveLength(1189);
    expect(page).toMatch(/href="\/nb\/rom\/4" data-level="0" data-chapter="4"/);
  });
  test('it leads to the next unread chapter', async () => {
    expect(await html('/nb/lesekart')).toMatch(/class="rm-next" href="\/nb\/rom\/4"/);
  });
  test('without a plan begun, that is the one after the last read', () => {
    const read = (bookId: number, chapter: number, lastAt: number) => ({ bookId, chapter, firstAt: 1, lastAt, count: 1, opens: 1 });
    expect(nextUnread([read(43, 1, 5), read(43, 2, 9), read(1, 1, 7)], [])).toEqual({ bookId: 43, chapter: 3 });
    expect(nextUnread([read(39, 3, 5)], [])).toEqual({ bookId: 40, chapter: 1 });
    expect(nextUnread([], [])).toBeNull();
  });
});

describe('the reading plans', () => {
  test('every plan is in the list, with a page that shows its days', async () => {
    const list = await html('/nb/leseplan', {});
    const plans = await getAllReadingPlansList('nb');
    for (const p of plans) expect(list).toContain(`href="/nb/leseplan/${p.id}"`);
    const page = await html('/nb/leseplan/johannes-skrifter', {});
    expect(page.match(/data-day="/g)).toHaveLength(25);
    expect(page).toContain('href="/nb/joh/1">Johannes 1–2<');
  });
  test('a devotional series has its own shelf, a page for each day, and every day in the sitemap', async () => {
    const list = await html('/nb/leseplan', {});
    const [shelf, rest] = list.split(t('plan.short')) as [string, string];
    const addresses = new Map((await getStudyAddresses()).map((a) => [a.path, a.languages]));
    const series = (await getAllReadingPlansList('nb')).filter(isSeries);
    expect(series.length).toBeGreaterThan(0);
    for (const { id, days } of series) {
      expect(shelf).toContain(`href="/nb/leseplan/${id}"`);
      expect(rest).not.toContain(`href="/nb/leseplan/${id}"`);
      const page = await html(`/nb/leseplan/${id}`, {});
      const { readings } = (await getReadingPlanById(id, 'nb'))! as unknown as { readings: PlanDay[] };
      expect(readings).toHaveLength(days);
      for (const day of readings) {
        const path = `/leseplan/${id}/dag/${day.day}`;
        expect(page).toContain(`href="/nb${path}"`);
        expect(addresses.get(path)).toEqual(expect.arrayContaining(['nb', 'nn', 'en']));
        const text = await html(`/nb${path}`, {});
        for (const words of [...day.text!.split('\n\n'), day.prayer!]) expect(text).toContain(words.replaceAll("'", '&#39;'));
        expect(text).toContain('class="dt-passage"');
      }
      expect((await app.request(`/nb/leseplan/${id}/dag/${days + 1}`)).status).toBe(404);
    }
    expect((await app.request('/nb/leseplan/romerbrevet/dag/1')).status).toBe(404);
    expect(await html('/de/leseplan/nar-du-ikke-far-sove/dag/1', {})).toContain('<div lang="en"><p class="dt-text">The house is quiet');
  });
  test('a theme leads to the series about it', async () => {
    expect(await html('/nb/temaer/sovnloshet', {})).toContain('href="/nb/leseplan/nar-du-ikke-far-sove"');
    expect(await html('/nb/temaer/glede', {})).not.toContain('/nb/leseplan/nar');
  });
  test('a plan that is not there is 404', async () => {
    expect((await app.request('/nb/leseplan/nope')).status).toBe(404);
  });
});

/** The page in a browser that has `store` in it, with the app behind `fetch`. */
let bust = 0;
async function open(path: string, store: Record<string, unknown>) {
  const page = await html(path);
  GlobalRegistrator.register({ url: `https://bible.flogvit.com${path}` });
  document.documentElement.lang = 'nb';
  document.cookie = 'fv-auth=2';
  const strings = /data-strings="([^"]*)"/.exec(/<body[^>]*>/.exec(page)![0])![1]!;
  document.body.dataset.strings = strings.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
  document.body.innerHTML = /<main[\s\S]*<\/main>/.exec(page)![0];
  (window as unknown as { fvPlus: unknown }).fvPlus = { has: () => true, gate: () => true, cta: () => {} };
  localStorage.clear();
  for (const [key, value] of Object.entries(store)) localStorage.setItem(key, JSON.stringify(value));
  (globalThis as unknown as { fetch: unknown }).fetch = (url: string, init?: RequestInit) => app.request(url, init);
  await import(`../public/js/user.js?mine=${bust++}`);
  await settle();
}
const settle = async () => {
  for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 5));
};
/** An answer from the server takes as long as it takes on a busy machine. */
const $ = <T extends HTMLElement>(selector: string) => document.querySelector(selector) as T;
const stored = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null');
afterEach(async () => {
  if (GlobalRegistrator.isRegistered) await GlobalRegistrator.unregister();
});

describe('the browser shows its own copy', () => {
  const STORE = { 'bible-notes': [NOTE], 'bible-favorites': [FAVORITE], 'bible-topics': TOPICS, 'bible-verse-lists': [LIST] };

  test('a note is changed where it stands', async () => {
    await open('/nb/notater', STORE);
    expect($('.mv-card .mv-ref').textContent).toBe('Romerne 8,28');
    expect($('.mv-card .mv-text').textContent!.length).toBeGreaterThan(20);
    $('[data-mv-edit]').click();
    $<HTMLTextAreaElement>('.mv-note textarea').value = 'Read again';
    $('.mv-note-do .is-main').click();
    await settle();
    expect($('.mv-note-text').textContent).toBe('Read again');
    expect(stored('bible-notes')[0]).toMatchObject({ id: 'n1', content: 'Read again' });
    expect(stored('bible-notes')[0].updatedAt).toBeGreaterThan(NOTE.updatedAt);
  });

  test('the search finds the words of a verse, in all that is kept', async () => {
    await open('/nb/notater', STORE);
    const field = $<HTMLInputElement>('[data-mv-search] input');
    field.value = 'enbårne';
    field.dispatchEvent(new Event('input'));
    expect([...document.querySelectorAll('.mv-ref')].map((a) => a.textContent)).toEqual(['Johannes 3,16']);
  });

  test('a favourite taken away by mistake can be put back', async () => {
    await open('/nb/favoritter', STORE);
    $('[data-mv-favorite]').click();
    expect(stored('bible-favorites')).toEqual([]);
    $('[data-mv-favorite]').click();
    expect(stored('bible-favorites')).toMatchObject([{ bookId: 43, chapter: 3, verse: 16 }]);
  });

  test('the day of a plan is marked read, and the next one is shown', async () => {
    const yesterday = today(new Date(Date.now() - 86400000));
    await open('/nb/leseplan', {
      activeReadingPlan: PLAN,
      readingPlanProgress: { [PLAN]: { planId: PLAN, startDate: yesterday, completedDays: [1], pacing: 'openended' } },
    });
    expect($('[data-plan-today]').hidden).toBe(false);
    expect($('[data-plan-what]').textContent).toBe('Romerne 2');
    $('[data-plan-done]').click();
    await settle();
    expect(stored('readingPlanProgress')[PLAN].completedDays).toEqual([1, 2]);
    expect($('[data-plan-what]').textContent).toBe('Romerne 3');
  });

  test('a day of a series read on its own page starts the series, which goes on where one stopped', async () => {
    const SERIES = 'nar-du-ikke-far-sove';
    await open(`/nb/leseplan/${SERIES}/dag/1`, {});
    const button = $<HTMLButtonElement>('[data-day-done]');
    expect(button.hidden).toBe(false);
    button.click();
    expect(button.disabled).toBe(true);
    expect(stored('activeReadingPlan')).toBe(SERIES);
    expect(stored('readingPlanProgress')[SERIES]).toMatchObject({ completedDays: [1], pacing: 'openended' });
  });

  test('a series started twelve days ago shows the next day one has not read, and leads to its page', async () => {
    const SERIES = 'nar-du-ikke-far-sove';
    const startDate = today(new Date(Date.now() - 12 * 86400000));
    await open(`/nb/leseplan/${SERIES}`, { activeReadingPlan: SERIES, readingPlanProgress: { [SERIES]: { planId: SERIES, startDate, completedDays: [1], pacing: 'openended' } } });
    expect($('[data-plan-what]').textContent).toBe('Når tankene kverner');
    expect($<HTMLAnchorElement>('[data-plan-read]').getAttribute('href')).toBe(`/nb/leseplan/${SERIES}/dag/2`);
  });

  test('a book opens in the map, and a second press closes it', async () => {
    await open('/nb/lesekart', {});
    const book = $('[data-map-book="45"]');
    book.click();
    expect(document.getElementById('rm-45')!.classList.contains('is-open')).toBe(true);
    book.click();
    expect(document.querySelectorAll('.is-open')).toHaveLength(0);
  });
});
