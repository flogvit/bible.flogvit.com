// A wave of searches takes nothing from the pages (#382). On 26 December some 150
// searches a minute, each a new one, held the places and the database
// connections, and 777 verse pages and chapters were refused.

import { afterAll, beforeAll, beforeEach, describe, expect, mock, setDefaultTimeout, test } from 'bun:test';
import { Hono } from 'hono';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { clearContentCache } from '../src/lib/content-cache.ts';
import * as db from '../src/lib/db.ts';
import { configurePageCache, PAGE_CACHE_DEFAULTS, renderInProgress, resetPageCache, withPageCache } from '../src/lib/page-cache.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
afterAll(resetPageCache);

// ---------- places ----------

/** Every page and search waits at a gate until the test opens it. */
function gated() {
  const gates = new Map<string, () => void>();
  const app = new Hono();
  app.use('*', withPageCache);
  app.get('*', async (c) => {
    const url = new URL(c.req.url);
    await new Promise<void>((resolve) => gates.set(url.pathname + url.search, resolve));
    return c.html(`<html><body>${url.search}</body></html>`);
  });
  const ask = (path: string, ip: string, headers: Record<string, string> = {}) =>
    Promise.resolve(app.request(path, { headers: { 'x-forwarded-for': ip, ...headers } }));
  /** Opens every gate until all are answered. */
  const finish = async (pending: Promise<Response>[]): Promise<number[]> => {
    let left = true;
    const all = Promise.all(pending).finally(() => (left = false));
    while (left) {
      for (const [path, open] of gates) if (gates.delete(path)) open();
      await Bun.sleep(1);
    }
    return (await all).map((res) => res.status);
  };
  return { ask, finish, begun: (path: string) => gates.has(path) };
}
const settle = () => Bun.sleep(5);
const COOKIE = { cookie: 'fv-prefs=%7B%7D' };
const { maxConcurrentRenders, maxConcurrentSearches, maxQueuedRenders } = PAGE_CACHE_DEFAULTS;

describe('a search has places of its own', () => {
  beforeEach(resetPageCache);

  test('the searches fill their places and their queue: verse pages and chapters begin at once', async () => {
    const { ask, finish, begun } = gated();
    const searches = Array.from({ length: 40 }, (_, i) => ask(`/de/sok?q=ord${i}`, `10.0.0.${i}`));
    await settle();
    const pages = ['/de/joh/3/16', '/de/joh/3?bible=luther_1912', '/de/statistikk'];
    const asked = pages.map((path, i) => ask(path, `10.0.1.${i}`));
    await settle();
    expect(pages.filter(begun)).toEqual(pages);
    const statuses = await finish([...asked, ...searches]);
    expect(statuses.slice(0, 3)).toEqual([200, 200, 200]);
    expect(statuses.slice(3).filter((s) => s === 503).length).toBe(40 - maxConcurrentSearches - maxQueuedRenders);
  });

  test('and the pages take none of the searches\' places', async () => {
    const { ask, finish, begun } = gated();
    const pages = Array.from({ length: 40 }, (_, i) => ask(`/de/joh/3?bible=b${i}`, `10.0.0.${i}`));
    await settle();
    const search = ask('/sok?q=Liebe', '10.0.1.1');
    await settle();
    expect(begun('/sok?q=Liebe')).toBe(true);
    const statuses = await finish([search, ...pages]);
    expect(statuses[0]).toBe(200);
    expect(statuses).toContain(503);
  });

  test('no more searches than their places at a time, and one leaves the pages a connection', () => {
    expect(maxConcurrentSearches).toBe(2);
    expect(maxConcurrentRenders).toBe(6);
  });

  test('a reader\'s search takes the place of a stranger\'s in a full queue, and gets the next one free', async () => {
    const { ask, finish, begun } = gated();
    const strangers = Array.from({ length: 40 }, (_, i) => ask(`/de/sok?q=ord${i}`, `10.0.0.${i}`));
    await settle();
    const reader = ask('/de/sok?q=Liebe', '84.208.1.1', COOKIE);
    await settle();
    expect(begun('/de/sok?q=Liebe')).toBe(false); // it waits: both places are taken
    expect((await finish([reader, ...strangers]))[0]).toBe(200);
  });

  test('one address does not fill the queue of the searches, and its searches do not count as pages', async () => {
    const { ask, finish, begun } = gated();
    const greedy = Array.from({ length: 10 }, (_, i) => ask(`/de/sok?q=ord${i}`, '10.0.0.1'));
    const itsPage = ask('/de/joh/3/16', '10.0.0.1');
    const other = ask('/de/sok?q=Liebe', '10.0.0.2');
    await settle();
    expect(begun('/de/joh/3/16')).toBe(true);
    const statuses = await finish([itsPage, other, ...greedy]);
    expect(statuses.slice(0, 2)).toEqual([200, 200]);
    expect(statuses.slice(2).filter((s) => s === 429).length).toBe(10 - PAGE_CACHE_DEFAULTS.maxRendersPerSender);
  });

  test('the pages one address may have made over time are counted together', async () => {
    configurePageCache({ senderBurst: 2, senderPerSecond: 0.001 });
    const { ask, finish } = gated();
    expect(await finish([ask('/de/sok?q=a1', '10.0.0.1')])).toEqual([200]);
    expect(await finish([ask('/de/joh/1/1', '10.0.0.1')])).toEqual([200]);
    expect(await finish([ask('/de/sok?q=a2', '10.0.0.1')])).toEqual([429]);
  });

  test('the same search twice is made once, and is answered from the cache when the places are full', async () => {
    const { ask, finish, begun } = gated();
    expect(await finish([ask('/de/sok?q=Liebe', '10.0.0.1'), ask('/de/sok?q=Liebe', '10.0.0.2')])).toEqual([200, 200]);
    const wave = Array.from({ length: 20 }, (_, i) => ask(`/de/sok?q=ord${i}`, `10.0.1.${i}`));
    await settle();
    const again = await ask('/de/sok?q=Liebe', '10.0.0.3');
    expect(again.headers.get('x-cache')).toBe('hit');
    expect(begun('/de/sok?q=Liebe')).toBe(false);
    await finish(wave);
  });

  // Through the real app: a route that answers before the page cache is never seen by it.
  test.each(['/styles.css', '/css/search.css', '/js/search.js?v=1', '/versjon.json'])('an address that has fetched %s is a reader', async (file) => {
    expect((await createApp().request(file, { headers: { 'x-forwarded-for': '84.208.1.1' } })).status).toBe(200);
    const { ask, finish, begun } = gated();
    const strangers = Array.from({ length: 40 }, (_, i) => ask(`/de/joh/3?bible=b${i}`, `10.0.0.${i}`));
    await settle();
    const reader = ask('/de/joh/3/16', '84.208.1.1');
    await settle();
    expect(begun('/de/joh/3/16')).toBe(true);
    await finish([reader, ...strangers]);
  });

  test('someone signed in searches outside the places', async () => {
    const { ask, finish, begun } = gated();
    const wave = Array.from({ length: 20 }, (_, i) => ask(`/de/sok?q=ord${i}`, `10.0.1.${i}`));
    await settle();
    const signedIn = ask('/de/sok?q=Liebe', '10.0.0.1', { cookie: 'fv-session=abc' });
    await settle();
    expect(begun('/de/sok?q=Liebe')).toBe(true);
    await finish([signedIn, ...wave]);
  });

  test('the filler of the chapters waits for a page, not for a search', async () => {
    const { ask, finish } = gated();
    const search = ask('/de/sok?q=Liebe', '10.0.0.1');
    await settle();
    expect(renderInProgress()).toBe(false);
    const page = ask('/de/joh/3/16', '10.0.0.1');
    await settle();
    expect(renderInProgress()).toBe(true);
    await finish([search, page]);
    expect(renderInProgress()).toBe(false);
  });
});

// ---------- what a search asks the database ----------

/** The questions asked, and the most that were out at the same time. */
const asked: string[] = [];
/** The pool each question went to. */
const pools: unknown[] = [];
let out = 0;
let most = 0;

const original = { ...db };
beforeAll(async () => {
  await initBooks();
  const note = (text: string, answer: unknown) => {
    if (!/^\s*SELECT/i.test(text)) return answer; // a list for IN (…), not a question
    asked.push(text);
    pools.push(original.getSql());
    most = Math.max(most, ++out);
    return Promise.resolve(answer).finally(() => out--);
  };
  const watched = () => {
    const sql = original.getSql();
    return new Proxy(sql, {
      apply: (target, self, args) => note(String(args[0]?.raw ?? ''), Reflect.apply(target as never, self, args)),
      get: (target, key) =>
        key === 'unsafe' ? (text: string, params?: unknown[]) => note(text, target.unsafe(text, params as never)) : Reflect.get(target, key),
    });
  };
  mock.module('../src/lib/db.ts', () => ({ ...original, getSql: watched }));
  await original.keepConnectionForSearches(true);
});
afterAll(async () => {
  mock.module('../src/lib/db.ts', () => original);
  await original.keepConnectionForSearches(false);
});

describe('what a search asks the database', () => {
  const app = createApp();
  const search = async (path: string) => {
    asked.length = 0;
    pools.length = 0;
    most = 0;
    // As signed in: always made, never from the page cache.
    const res = await app.request(path, { headers: { cookie: 'fv-session=none' } });
    expect(res.status).toBe(200);
    return res.text();
  };
  const ofTheEdition = () => asked.filter((text) => text.includes('idx_verses_bible')).length;
  beforeEach(clearContentCache);

  test.each([
    ['/de/sok?q=Liebe'], ['/de/sok?q=Gerechtigkeit%20Gottes'], ['/en/sok?q=agape'], ['/nb/sok?q=xqzzy'],
    ['/nb/sok?q=nikodemus'], ['/nb/sok?q=%D7%A9%D7%9C%D7%95%D7%9D'],
  ])('%s has one question out at a time', async (path) => {
    await search(path);
    expect(asked.length).toBeGreaterThan(5);
    expect(most).toBe(1);
  });

  // Bun hands the questions out to the connections in turn, busy or not: of the many
  // a page asks at once, some stood behind a search's while other connections were free.
  test('no question of a page stands behind one of a search, and the connections are no more than before', async () => {
    const ids = new Set<number>();
    const ask = async () => ids.add(Number(((await original.getSql()`SELECT CONNECTION_ID() AS id`) as { id: number }[])[0]!.id));
    let searched = false;
    const search = original.onSearchConnection(async () => {
      await ask();
      await original.getSql()`SELECT SLEEP(1)`;
      searched = true;
    });
    await Bun.sleep(100);
    for (let i = 0; i < 3; i++) await Promise.all(Array.from({ length: 24 }, ask));
    expect(searched).toBe(false);
    await search;
    expect(ids.size).toBeLessThanOrEqual(Number(process.env.DB_POOL_MAX || 5));
  });

  test('the lookups of a search go to its own connection', async () => {
    await search('/nb/sok?q=kj%C3%A6rlighet');
    const pages = original.getSql();
    const heavy = asked.flatMap((text, i) => (/idx_verses_bible|commentary_sections|FROM persons/.test(text) ? [pools[i]] : []));
    expect(heavy.length).toBeGreaterThan(2);
    expect(heavy.filter((pool) => pool === pages)).toEqual([]);
  });

  test('the quick search too', async () => {
    await search('/api/search/top?q=nikodemus&lang=nb');
    expect(asked.length).toBeGreaterThan(1);
    expect(most).toBe(1);
  });

  test('the edition is read once, also when only the words by themselves are found', async () => {
    await search('/nb/sok?q=kj%C3%A6rlighet');
    expect(ofTheEdition()).toBe(1);
    await search('/nb/sok?q=tro%20h%C3%A5p');
    expect(ofTheEdition()).toBe(1);
  });

  test('the next page, a testament and a kind read neither the edition nor the commentaries again', async () => {
    const first = await search('/nb/sok?q=kj%C3%A6rlighet');
    expect(asked.some((text) => text.includes('commentary_sections'))).toBe(true);
    for (const more of ['side=2', 'del=nt', 'bok=joh', 'slag=commentary']) {
      const next = await search(`/nb/sok?q=kj%C3%A6rlighet&${more}`);
      expect(next).not.toBe(first);
      expect({ more, asked: asked.filter((text) => /idx_verses_bible|commentary_sections|FROM persons/.test(text)) }).toEqual({ more, asked: [] });
    }
    // In another language it is another search: the titles are not the same.
    await search('/en/sok?q=kj%C3%A6rlighet&bible=osnb');
    expect(ofTheEdition()).toBe(1);
  });

  test('new content is searched anew', async () => {
    await search('/nb/sok?q=kj%C3%A6rlighet');
    clearContentCache();
    await search('/nb/sok?q=kj%C3%A6rlighet');
    expect(ofTheEdition()).toBe(1);
  });
});
