// A SCRIPT AND THE MODULES IT IMPORTS ARE OF THE SAME VERSION (#375, #380)
//
// The page names its scripts with `?v=<hash>`, but `import './dom.js'` in them
// has no version. The service worker answered it with the copy from the last
// visit, so on the first page after a deploy a new script could meet an old
// module. If the old one lacked an export, the script never started: no sync, no
// menu. The server saw nothing, so no error count could show it.
//
// The import map in the layout gives every imported module its version:
//   THE MAP      every page: all the modules its scripts reach, before the first
//                script or preload, each with the hash of its content.
//   THE SHELL    names the modules in `href` too: a service worker from before
//                the map stores only that.
//   IN CHROME    old copies in the worker's cache are not used, a page seen
//                before opens without network, and the shell is stored whole or
//                not at all.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { PAGES } from './pages.ts';
import { L } from './paths.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const JS_DIR = Bun.fileURLToPath(new URL('../public/js/', import.meta.url));
const source = (name: string) => readFileSync(JS_DIR + name, 'utf8');
const versionedUrl = (name: string) => `/js/${name}?v=${Bun.hash(source(name)).toString(16).slice(0, 8)}`;

/** The files in a script's own import lines, read as text: not the parser the layout uses. */
const importsOf = (name: string) =>
  [...source(name).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"]\.\/([^'"]+)['"]/g)]
    .map((m) => m[1]!)
    .filter((file) => existsSync(JS_DIR + file));

function reachedFrom(scripts: string[]): string[] {
  const reached = new Set<string>();
  const visit = (name: string) => {
    for (const file of importsOf(name)) {
      if (reached.has(file)) continue;
      reached.add(file);
      visit(file);
    }
  };
  scripts.forEach(visit);
  return [...reached].sort();
}

const moduleScripts = (html: string) =>
  [...html.matchAll(/<script type="module" src="\/js\/([^"?]+)/g)].map((m) => m[1]!);

const importMap = (html: string): Record<string, string> =>
  JSON.parse(/<script type="importmap">(.*?)<\/script>/s.exec(html)?.[1] ?? '{"imports":{}}').imports;

/** Every module some script imports: what a returning reader has old copies of. */
const IMPORTED = reachedFrom(readdirSync(JS_DIR).filter((f) => f.endsWith('.js')));

/** While set, a request for this file fails, as when the connection drops. */
let unavailable: string | null = null;

let server: ReturnType<typeof Bun.serve>;
let base = '';

beforeAll(async () => {
  await initBooks();
  const app = createApp();
  server = startServer({
    fetch: (req) =>
      unavailable && new URL(req.url).pathname === unavailable ? new Response(null, { status: 503 }) : app.fetch(req),
  });
  base = server.url.origin;
}, 60_000);

afterAll(async () => {
  server?.stop(true);
  await closeSql();
}, 30_000);

describe('THE MAP covers every module the scripts of the page reach', () => {
  // `/api/docs` draws its own <head>: a script there that starts to import is red here.
  for (const path of [...PAGES.map((p) => L(p.path)), '/en/offline-fallback', '/api/docs']) {
    test(path, async () => {
      const html = await (await fetch(base + path)).text();
      const scripts = moduleScripts(html);
      expect(scripts.length).toBeGreaterThan(0);
      const expected = Object.fromEntries(reachedFrom(scripts).map((name) => [`/js/${name}`, versionedUrl(name)]));
      expect(importMap(html)).toEqual(expected);
      if (reachedFrom(scripts).length === 0) return;
      // Some browsers take no map after the first module they have started on.
      const first = html.search(/<script type="module"|rel="modulepreload"/);
      expect(html.indexOf('<script type="importmap">')).toBeLessThan(first);
    });
  }
});

test('THE SHELL names every module with its version, where an older service worker looks', async () => {
  const html = await (await fetch(`${base}/nb/offline-fallback`)).text();
  // The expression public/sw.js has had since #136.
  const stored = [...html.matchAll(/(?:src|href)="(\/(?!\/)[^"]+?\.(?:js|css|svg|json)(?:\?[^"]*)?)"/g)].map((m) => m[1]!);
  const needed = reachedFrom(moduleScripts(html)).map(versionedUrl);
  expect(needed).toContain(versionedUrl('offline-db.js'));
  expect(needed.filter((url) => !stored.includes(url))).toEqual([]);
});

describe('IN CHROME', () => {
  let chrome: Chrome;

  beforeAll(async () => {
    chrome = await Chrome.launch();
  }, 60_000);

  afterAll(async () => {
    await chrome?.close();
  }, 30_000);

  /** A returning reader: the service worker answers for the page. */
  async function returning(path: string): Promise<Page> {
    const page = await chrome.open(base + path);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      while (!navigator.serviceWorker.controller) await new Promise((r) => setTimeout(r, 50));
    });
    return page;
  }

  /** The page's scripts that did not start, each with why. A module that has run is not run again. */
  const notStarted = (page: Page) =>
    page.evaluate(async () => {
      const failed: string[] = [];
      for (const s of document.querySelectorAll<HTMLScriptElement>('script[type="module"]')) {
        await import(s.src).catch((err: Error) => failed.push(`${new URL(s.src).pathname}: ${err.message}`));
      }
      return failed;
    });

  test('no script meets the modules of the last visit', async () => {
    const page = await returning('/nb/om');
    await page.evaluate(async (names: string[]) => {
      const cache = await caches.open('bibel-static-v1');
      for (const name of names) {
        // As from before anything the new scripts need was written.
        await cache.put(`/js/${name}`, new Response('export {};', { headers: { 'content-type': 'text/javascript' } }));
      }
    }, IMPORTED);
    for (const path of ['/nb/matt/1', '/nb/innstillinger', '/nb/om']) {
      await page.navigate(base + path);
      expect(`${path}: ${(await notStarted(page)).join('; ')}`).toBe(`${path}: `);
    }
    await page.close();
  });

  test('a module that is also a script of the page is fetched under one address, so it runs once', async () => {
    const page = await returning('/nb/om');
    await page.navigate(`${base}/nb/matt/1`);
    expect(await notStarted(page)).toEqual([]);
    const fetched = await page.evaluate(() =>
      performance.getEntriesByType('resource').map((e) => new URL(e.name)).filter((u) => u.pathname === '/js/tagging.js').map((u) => u.pathname + u.search),
    );
    expect([...new Set(fetched)]).toEqual([versionedUrl('tagging.js')]);
    await page.close();
  });

  test('the shell is stored whole or not at all', async () => {
    const page = await returning('/nb/om');
    const store = () =>
      page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            const { port1, port2 } = new MessageChannel();
            port1.onmessage = (e) => resolve(e.data.ok);
            navigator.serviceWorker.controller!.postMessage({ type: 'CACHE_OFFLINE_SHELL', lang: 'nb' }, [port2]);
          }),
      );
    const storedAt = () =>
      page.evaluate(async () => {
        const cache = await caches.open('bibel-static-v1');
        return (await cache.match('/nb/offline-fallback'))?.headers.get('x-bibel-cached-at') ?? null;
      });
    expect(await store()).toBe(true);
    const before = await storedAt();
    expect(before).not.toBeNull();

    unavailable = '/js/offline-db.js';
    try {
      // The browser forgets its own copy too: the file is new in this release.
      await page.evaluate(async (url: string) => {
        await fetch(url, { cache: 'reload', headers: { 'x-bibel-offline': '1' } });
      }, versionedUrl('offline-db.js'));
      expect(await store()).toBe(false);
      expect(await storedAt()).toBe(before);
    } finally {
      unavailable = null;
    }
    await page.close();
  });

  // Last: it stops the server.
  test('a page seen before starts all its scripts without network', async () => {
    const page = await returning('/nb/om');
    await page.navigate(`${base}/nb/innstillinger`);
    expect(await notStarted(page)).toEqual([]);
    // The worker stores the shell in the background.
    await page.evaluate(async () => {
      while (!(await caches.match('/nb/offline-fallback'))) await new Promise((r) => setTimeout(r, 50));
    });
    server.stop(true);
    await page.navigate(`${base}/nb/innstillinger`);
    expect(await notStarted(page)).toEqual([]);
    // user.js fetches it only when the reader asks for it; the shell has stored it.
    const late = await page.evaluate(() => import('/js/offline-db.js' as string).then((m) => typeof m.getUserBibles));
    expect(late).toBe('function');
    await page.close();
  });
});
