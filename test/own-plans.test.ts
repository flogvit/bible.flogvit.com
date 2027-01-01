// A reading plan of the reader's own (#569): made from books or day by day, followed like one
// of ours, and changed while it is followed without losing what is read.

import { afterAll, afterEach, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
// @ts-expect-error — shared client module without types
import { addDays, chaptersOf, divide, placeRuns } from '../public/js/own-plans.js';
// @ts-expect-error — shared client module without types
import { completionPercentage, currentDay, today, todaysReading } from '../public/js/reading-plan.js';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const chapters = (n: number) => Array.from({ length: n }, (_, i) => ({ bookId: 1, chapter: i + 1 }));

describe('dividing', () => {
  test('every chapter once and in order, as evenly as it goes, and no empty day', () => {
    for (const [n, days] of [[28, 30], [260, 90], [1189, 365], [50, 7], [1, 1]] as const) {
      const parts = divide(chapters(n), { days }) as unknown[][];
      expect(parts.flat()).toEqual(chapters(n));
      expect(parts.length).toBe(Math.min(n, days));
      const sizes = parts.map((p) => p.length);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
      expect(Math.min(...sizes)).toBeGreaterThan(0);
    }
  });
  test('so many a day, with what is left on the last', () => {
    expect((divide(chapters(10), { perDay: 4 }) as unknown[][]).map((p) => p.length)).toEqual([4, 4, 2]);
  });
  test('nothing chosen, or a number that is none, gives no days', () => {
    expect([divide([], { days: 30 }), divide(chapters(3), { days: 0 }), divide(chapters(3), { days: NaN }), divide(chapters(3), { perDay: 0 })]).toEqual([[], [], [], []]);
  });
  test('the books come in the order of the Bible', () => {
    expect(chaptersOf([65, 57], [{ id: 57, chapters: 1 }, { id: 65, chapters: 1 }])).toEqual([{ bookId: 57, chapter: 1 }, { bookId: 65, chapter: 1 }]);
  });
  test('chapters that follow on are one place, a passage is its own', () => {
    expect(placeRuns([{ bookId: 43, chapter: 1 }, { bookId: 43, chapter: 2 }, { bookId: 43, chapter: 3, start: 16, end: 17 }, { bookId: 43, chapter: 4 }]))
      .toMatchObject([{ chapter: 1, to: 2 }, { chapter: 3, start: 16 }, { chapter: 4, to: 4 }]);
  });
});

describe('the day of a plan is the one the reader has', () => {
  // bun test runs in UTC, where there is nothing to see.
  const before = process.env.TZ;
  afterEach(() => void (process.env.TZ = before ?? 'UTC'));
  test.each(['Europe/Oslo', 'America/New_York'])('begun just after midnight or just before, it is at its first day (%s)', (zone) => {
    process.env.TZ = zone;
    for (const now of [new Date(2027, 0, 2, 0, 10), new Date(2027, 0, 2, 23, 50), new Date(2027, 6, 2, 1, 50)]) expect(currentDay(today(now), now)).toBe(1);
  });
  test('the days go on through the night the clocks are changed', () => {
    process.env.TZ = 'Europe/Oslo';
    expect(currentDay('2027-03-27', new Date(2027, 2, 29, 12))).toBe(3);
    expect(currentDay('2027-10-30', new Date(2027, 10, 1, 12))).toBe(3);
  });
});

describe('a plan that is changed while it is followed', () => {
  const progress = { startDate: today(), completedDays: [1, 2] };
  test('a day that is read stays read when it is moved, and a new day never takes its name', () => {
    const [a, b, c] = addDays([], [[], [], []]);
    const changed = { readings: addDays([c, a, b], [[]]) };
    expect(changed.readings.map((r: { day: number }) => r.day)).toEqual([3, 1, 2, 4]);
    expect(todaysReading(changed, progress)).toMatchObject({ day: 3, nr: 1 });
    expect(completionPercentage(changed, progress)).toBe(50);
  });
  test('a day that is taken out counts for nothing', () => {
    expect(completionPercentage({ readings: [{ day: 2 }, { day: 3 }] }, progress)).toBe(50);
  });
});

test('what is synced is also in the file with everything the reader has kept, and needs a subscription', async () => {
  const [sync, settings, plus] = await Promise.all(['sync', 'settings', 'plus'].map((f) => Bun.file(`public/js/${f}.js`).text()));
  const keys = [...sync!.slice(sync!.indexOf('const MAP = {'), sync!.indexOf('const TYPE_TO_KEY')).matchAll(/^  '([^']+)': \{ type:/gm)].map((m) => m[1]!);
  expect(keys).toContain('bible-reading-plans');
  expect(keys.filter((k) => !settings!.includes(`'${k}'`))).toEqual([]);
  // Settings are free.
  expect(keys.filter((k) => !plus!.includes(`'${k}'`))).toEqual(['bible-settings']);
});

describe('on the pages', () => {
  let server: ReturnType<typeof startServer>;
  let chrome: Chrome;
  let page: Page;
  const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
  const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
  // The server takes the mark of plus away from one it does not know, so the test's server does not say so.
  const PLUS = `document.cookie = 'fv-auth=2; path=/';`;
  const UNTIL = `const until = async (f) => { for (let i = 0; i < 100; i++) { const v = f(); if (v) return v; await new Promise((r) => setTimeout(r, 50)); } throw new Error('never: ' + f); };`;
  type Plan = { id: string; name: string; days: number; readings: { day: number; chapters: object[]; text?: string }[] };
  const plans = () => run<Plan[]>(`return JSON.parse(localStorage.getItem('bible-reading-plans') ?? '[]');`);

  beforeAll(async () => {
    await initBooks();
    const app = withRootSize(createApp().fetch);
    server = startServer({
      async fetch(req) {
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
    await closeSql();
  }, 30_000);

  test('without a subscription nothing is kept, and the page says so', async () => {
    await go('/nb/leseplan/ny');
    expect(await run<boolean>(`document.querySelector('[data-mine-in]').hidden = false; document.querySelector('[data-pe-add]').click();
      return Boolean(document.querySelector('.plus-cta')) && localStorage.getItem('bible-reading-plans') === null;`)).toBe(true);
  });

  test('books become days, and a day can hold verses and a text', async () => {
    await go('/nb/leseplan/ny');
    await run(`${PLUS} ${UNTIL}
      document.querySelector('[data-mine-in]').hidden = false;
      const name = document.querySelector('[data-pe-name]'); name.value = 'Sorg'; name.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('[data-pe-book="43"]').click();
      const n = document.querySelector('[data-pe-number]'); n.value = '7'; n.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('[data-pe-divide]').click();
      document.querySelector('[data-pe-add]').click();
      const place = () => document.querySelector('.pe-place input');
      place().value = 'Sal 23; Joh 11,1-44; Rom 8-9'; place().form.requestSubmit();
      await until(() => document.querySelectorAll('[data-places] .pe-chip').length === 3);
      const text = document.querySelector('[data-text]'); text.value = '**Han** gråt med dem.\\n\\n[ref:Joh 11,35]'; text.dispatchEvent(new Event('input', { bubbles: true }));
      await until(() => document.querySelector('[data-pe-saved]').textContent);`);
    const [plan] = await plans();
    expect(plan).toMatchObject({ name: 'Sorg', days: 8 });
    expect(plan!.readings.slice(0, 7).flatMap((r) => r.chapters)).toEqual(Array.from({ length: 21 }, (_, i) => ({ bookId: 43, chapter: i + 1 })));
    expect(plan!.readings[7]).toMatchObject({
      day: 8,
      chapters: [{ bookId: 19, chapter: 23 }, { bookId: 43, chapter: 11, start: 1, end: 44 }, { bookId: 45, chapter: 8 }, { bookId: 45, chapter: 9 }],
      text: expect.stringContaining('gråt'),
    });
    expect(await run<string>('return location.pathname')).toBe(`/nb/leseplan/egen/${plan!.id}/rediger`);
  });

  test('a place that does not exist is said, and nothing is put in', async () => {
    expect(await run<string>(`${PLUS} ${UNTIL}
      const input = document.querySelector('.pe-place input'); input.value = 'Joh 20-40'; input.form.requestSubmit();
      return until(() => document.querySelector('[data-answer]').textContent);`)).toContain('Joh 20-40');
    expect((await plans())[0]!.readings[7]!.chapters).toHaveLength(4);
  });

  test('it is followed like one of ours, on its page, on the list and on the front page', async () => {
    const [plan] = await plans();
    await go(`/nb/leseplan/egen/${plan!.id}`);
    const seen = await run<string[]>(`${PLUS} ${UNTIL}
      await until(() => !document.querySelector('[data-plan-start]').hidden);
      document.querySelector('[data-plan-start] button').click();
      await until(() => !document.querySelector('[data-plan-today]').hidden);
      const what = () => document.querySelector('[data-plan-day]').textContent + ': ' + document.querySelector('[data-plan-what]').textContent;
      const first = what(); document.querySelector('[data-plan-done]').click();
      await until(() => what() !== first);
      return [first, what(), document.querySelector('.pl-days li:last-child a:nth-child(2)').getAttribute('href'), String(document.querySelectorAll('.pl-days .is-read').length)];`);
    expect(seen).toEqual(['Dag 1/8: Johannes 1–3', 'Dag 2/8: Johannes 4–6', '/nb/joh/11#v1-44', '1']);
    await go('/nb/leseplan');
    expect(await run<string>(`${UNTIL} await until(() => !document.querySelector('[data-plan-today]').hidden);
      return document.querySelector('[data-own-plans] .fl-row-name').textContent + '|' + document.querySelector('[data-plan-all]').getAttribute('href');`)).toBe(`Sorg|/nb/leseplan/egen/${plan!.id}`);
    await go('/nb');
    expect(await run<string>(`${UNTIL} return until(() => !document.getElementById('home-plan').hidden && document.getElementById('home-plan').textContent);`)).toContain('Sorg');
  });

  test('taking out a day that is not read leaves the read one read, and the text of a day is shown with it', async () => {
    const [plan] = await plans();
    await run(`${PLUS} const all = JSON.parse(localStorage.getItem('bible-reading-plans')); all[0].readings = [all[0].readings[7], all[0].readings[0]]; localStorage.setItem('bible-reading-plans', JSON.stringify(all));`);
    await go(`/nb/leseplan/egen/${plan!.id}`);
    expect(await run<unknown[]>(`${UNTIL} await until(() => !document.querySelector('[data-plan-today]').hidden);
      await until(() => document.querySelector('[data-plan-text] blockquote .mv-text').textContent);
      return [document.querySelector('[data-plan-day]').textContent, document.querySelector('[data-plan-text] strong').textContent, document.querySelector('.pl-days li:last-child').classList.contains('is-read')];`))
      .toEqual(['Dag 1/2', 'Han', true]);
  });

  test('it is deleted after one more press, and is then not followed', async () => {
    await run(`${PLUS} document.querySelector('[data-own-delete]').click();`);
    expect(await plans()).toHaveLength(1);
    await run(`document.querySelector('[data-own-delete-sure]').click();`);
    expect(await run<unknown[]>(`return [localStorage.getItem('bible-reading-plans'), localStorage.getItem('activeReadingPlan')];`)).toEqual(['[]', null]);
  });
});
