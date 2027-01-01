// The front page for one who has been away for weeks (#572), and the time they have (#573).

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let server: ReturnType<typeof startServer>;
let chrome: Chrome;
let page: Page;
const run = <T>(body: string) => page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, body) as Promise<T>;
const go = (path: string) => page.navigate(`${server.url.origin}${path}`);
const UNTIL = `const until = async (f) => { for (let i = 0; i < 100; i++) { const v = f(); if (v) return v; await new Promise((r) => setTimeout(r, 50)); } throw new Error('never: ' + f); };`;
const daysAgo = (n: number) => Date.now() - n * 86400_000;
const stopped = (days: number) => ({ bookSlug: 'joh', bookName: 'Johannes', chapter: 4, verse: 10, updatedAt: daysAgo(days) });

/** The front page of a reader with this in the browser. */
async function home(kept: Record<string, unknown>, lang = 'nb') {
  await go('/nb/om');
  await run(`localStorage.clear(); document.cookie = 'fv-auth=2; path=/'; for (const [k, v] of Object.entries(${JSON.stringify(kept)})) localStorage.setItem(k, JSON.stringify(v));`);
  await go(`/${lang}`);
  await run(`${UNTIL} await until(() => !document.getElementById('home-time').hidden);`);
}
const welcomed = () => run<boolean>(`return !document.getElementById('home-back').hidden;`);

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

test('after thirty days: where they were, what it was about, and ways on', async () => {
  await home({ 'bible-reading-position': stopped(30) });
  const seen = await run<string[]>(`${UNTIL} const back = document.getElementById('home-back');
    await until(() => back.querySelector('.home-back-what').textContent && back.querySelector('.home-back-short'));
    return [back.textContent, new URL(back.querySelector('.is-main').href).pathname + new URL(back.querySelector('.is-main').href).hash, back.querySelector('.home-back-what').textContent, String(document.getElementById('home-continue').hidden)];`);
  expect(seen[0]).toContain('Sist var du i Johannes 4.');
  expect(seen[1]).toBe('/nb/joh/4#v10');
  expect(seen[2]).not.toContain('**');
  expect(seen[3]).toBe('true');
});

test('it is closed with one press, and stays closed until they have read and been away again', async () => {
  await run(`document.querySelector('.home-back-close').click();`);
  expect(await welcomed()).toBe(false);
  await go('/nb');
  expect(await welcomed()).toBe(false);
});

test('not for one who read yesterday, here or in a chapter that is marked as read, nor one we know nothing about', async () => {
  for (const kept of [
    { 'bible-reading-position': stopped(1) },
    { 'bible-reading-position': stopped(30), 'bible-reading-progress': { '1-1': { count: 1, opens: 1, firstAt: daysAgo(2), lastAt: daysAgo(2) } } },
    { 'bible-reading-position': stopped(30), 'bible-settings': { showContinueReading: false } },
    { 'bible-reading-position': stopped(30), 'bible-settings': { readTracking: 'manual' } },
    {},
  ]) {
    await home(kept);
    expect({ kept, welcomed: await welcomed() }).toEqual({ kept, welcomed: false });
  }
});

test('it goes when the sync says that they have read on another device', async () => {
  await home({ 'bible-reading-position': stopped(30) });
  expect(await welcomed()).toBe(true);
  await run(`localStorage.setItem('bible-reading-position', ${JSON.stringify(JSON.stringify(stopped(1)))}); document.dispatchEvent(new CustomEvent('bibel:sync-rebuilt'));`);
  expect(await welcomed()).toBe(false);
});

test('a plan goes on from the first day that is not read, and that day is then today', async () => {
  const startDate = new Date(daysAgo(32)).toISOString().slice(0, 10);
  await home({
    'bible-reading-position': stopped(30),
    activeReadingPlan: 'romerbrevet',
    readingPlanProgress: { romerbrevet: { planId: 'romerbrevet', startDate, completedDays: [1, 2], pacing: 'scheduled' } },
  });
  const [text, href] = await run<string[]>(`${UNTIL} const a = await until(() => document.querySelector('.home-back-ways a:nth-child(2)'));
    a.addEventListener('click', (e) => e.preventDefault()); a.click(); return [a.textContent, a.getAttribute('href')];`);
  expect(text).toBe('Fortsett «Romerbrevet», dag 3');
  expect(href).toBe('/nb/rom/3');
  await go('/nb/leseplan');
  expect(await run<string>(`${UNTIL} await until(() => !document.querySelector('[data-plan-today]').hidden); return document.querySelector('[data-plan-day]').textContent;`)).toStartWith('Dag 3/16');
});

const choose = (minutes: number) => run<string>(`${UNTIL} document.querySelector('[data-minutes="${minutes}"]').click();
  const a = await until(() => document.querySelector('.home-time-link')); return a.getAttribute('href') + ' ' + a.textContent;`);

test('five minutes: on from the verse, or from the next chapter when it is read; or today in the plan', async () => {
  await home({ 'bible-reading-position': stopped(1) });
  expect(await choose(5)).toStartWith('/nb/joh/4#v10-');
  await home({ 'bible-reading-position': stopped(1), 'bible-reading-progress': { '43-4': { count: 1, opens: 1, firstAt: daysAgo(1), lastAt: daysAgo(1) } } });
  expect(await choose(5)).toStartWith('/nb/joh/5');
  // The day it is for the page: the tests run in UTC, and Chrome where the machine is.
  const startDate = await run<string>(`return new Date().toLocaleDateString('sv-SE');`);
  await home({
    'bible-reading-position': stopped(1),
    activeReadingPlan: 'romerbrevet',
    readingPlanProgress: { romerbrevet: { planId: 'romerbrevet', startDate, completedDays: [], pacing: 'scheduled' } },
  });
  expect(await choose(5)).toStartWith('/nb/rom/1 Romerne 1');
});

test('without anything kept it works too, and gives something else when asked', async () => {
  await home({}, 'en');
  const first = await choose(10);
  expect(first).toStartWith('/en/');
  expect(await run<string>(`${UNTIL} const before = document.querySelector('.home-time-link').textContent; document.querySelector('.home-time-other').click();
    return until(() => document.querySelector('.home-time-link').textContent !== before && document.querySelector('.home-time-link').textContent);`)).toBeTruthy();
});
