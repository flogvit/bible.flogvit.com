// A locked tab is replaced, not waited out (#307).
//
// On a busy Home Mac a tab locked up: the renderer's main thread waited in a
// synchronous call to another Chrome process, every Chrome process stood at
// 0 CPU, and the local server had answered in under 100 ms. The SAME tab then
// timed out on every page for up to six minutes (`CDP-tidsavbrudd:
// Page.navigate`, «Siden ble aldri stabil»), so one lock made 1, 4, 9 or 29 red
// pages. A new tab in the same browser opened the same address in 386 ms.
//
// Here the lock is a page whose main thread is busy: from CDP's side it looks
// the same (no answer to `Runtime.evaluate`, no commit of the next navigation).
//
// A tab can lock after the navigation too (#371). There the lock is a synchronous
// request the server never answers, so the main thread waits at 0 CPU as it did on
// the Mac, and it comes when the test asks for it, never inside the navigation.

import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

const LOCK = '<script>const t = Date.now() + 60000; while (Date.now() < t) {}</script>';
/** Locks the tab when `lockUp` is called, when the window changes size, and on a jump within the page. */
const LOCK_LATER = `<script>
  function lockUp() { const x = new XMLHttpRequest(); x.open('GET', '/svarer-aldri', false); x.send(); }
  addEventListener('resize', lockUp);
  addEventListener('hashchange', () => { if (location.hash === '#laas') lockUp(); });
</script>`;
const page = (title: string, body = '', status = 200) =>
  new Response(`<!doctype html><html><head><title>${title}</title><script>loadedIn = innerWidth</script></head><body>${body}</body></html>`, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });

let lockedOnce = false;
/** How many times each address was asked for: two is a page that was loaded again. */
const loads = new Map<string, number>();
let server: ReturnType<typeof Bun.serve>;
const url = (p: string) => `${server.url.origin}${p}`;

beforeAll(() => {
  server = startServer({
    fetch(req) {
      const { pathname } = new URL(req.url);
      loads.set(pathname, (loads.get(pathname) ?? 0) + 1);
      if (pathname === '/svarer-aldri') {
        server.timeout(req, 0); // or Bun closes it after 10 s, and the tab is free again
        return new Promise<Response>(() => {});
      }
      // Can lock in the first tab only, or in every tab.
      if (pathname.startsWith('/laaser-foerste/')) return page('side', loads.get(pathname) === 1 ? LOCK_LATER : '');
      if (pathname.startsWith('/laaser-alltid/')) return page('side', LOCK_LATER);
      if (pathname.startsWith('/status/')) return page('side', '', Number(pathname.split('/').pop()));
      // Locks the first tab, and is refused in the next.
      if (pathname === '/laaser-saa-503') return loads.get(pathname) === 1 ? page('side', LOCK_LATER) : page('nei', '', 503);
      if (pathname === '/laas-en-gang') {
        if (lockedOnce) return page('vanlig');
        lockedOnce = true;
        return page('laast', LOCK);
      }
      if (pathname === '/laas-alltid') return page('laast', LOCK);
      return page('vanlig');
    },
  });
});

afterAll(() => {
  server?.stop(true);
});

test('a tab that locks up is replaced, and the page is measured in the new one with its settings', async () => {
  const chrome = await Chrome.launch();
  try {
    const tab = await chrome.open(url('/'));
    await tab.setViewport({ width: 333, height: 600, mobile: false });
    await tab.emulateFocus();

    await tab.navigate(url('/laas-en-gang'));

    expect(await tab.evaluate(() => document.title)).toBe('vanlig');
    // The same handle, a new tab: what the caller set up still holds there.
    expect(await tab.evaluate(() => window.innerWidth)).toBe(333);
    expect(await tab.evaluate(() => document.hasFocus())).toBe(true);
    await tab.close();
  } finally {
    await chrome.close();
  }
}, 90_000);

test('a page that locks every tab is red, and says it locked a new tab too', async () => {
  const chrome = await Chrome.launch();
  try {
    const tab = await chrome.open(url('/'));
    const err = await tab.navigate(url('/laas-alltid')).then(
      () => null,
      (e: Error) => e,
    );
    expect(err?.message).toMatch(/heller ikke i en ny fane/);
    expect(err?.message).not.toMatch(/Chrome er borte/);
    await tab.close();
  } finally {
    await chrome.close();
  }
}, 90_000);

test('a browser that dies during a navigation is «Chrome er borte», not a new tab (#275)', async () => {
  const chrome = await Chrome.launch();
  try {
    const tab = await chrome.open(url('/'));
    const navigation = tab.navigate(url('/laas-alltid')).then(
      () => null,
      (e: Error) => e,
    );
    await Bun.sleep(1000);
    process.kill(chrome.pid, 'SIGKILL');
    const err = await navigation;
    expect(err?.message).toMatch(/Chrome er borte/);
    expect(err?.message).not.toMatch(/ny fane/);
  } finally {
    await chrome.close();
  }
}, 90_000);

// Without this the test goes on in Chrome's own error page and fails on something
// else there (#331).
test('a page that never loaded is red with the reason, not measured as if it had', async () => {
  const chrome = await Chrome.launch();
  // Below the ports the system gives out (49152 and up): a port that was just
  // let go can be another test run's before Chrome asks for it.
  const address = 'http://localhost:47123/';
  try {
    const tab = await chrome.open(url('/'));
    await expect(tab.navigate(address)).rejects.toThrow(/ERR_CONNECTION_REFUSED/);
    await tab.navigate(url('/'));
    expect(await tab.evaluate(() => document.title)).toBe('vanlig');
    await tab.close();
  } finally {
    await chrome.close();
  }
}, 90_000);

describe('a tab that locks after the navigation (#371)', () => {
  const NARROW = { width: 333, height: 600, mobile: false };
  const WIDER = { ...NARROW, width: 444 };

  /** What the page says about itself. Where the page can lock, asking locks the tab. */
  const ask = () => {
    (window as unknown as { lockUp?: () => void }).lockUp?.();
    return { title: document.title, width: window.innerWidth, focus: document.hasFocus() };
  };

  const failure = (call: Promise<unknown>) =>
    call.then(
      () => 'nothing failed',
      (e: Error) => e.message,
    );

  /** Each case has its own browser and address, and nearly all its time is waiting, so they wait together. */
  const inBrowser = (name: string, body: (tab: Page, chrome: Chrome) => Promise<void>) =>
    test.concurrent(
      name,
      async () => {
        const chrome = await Chrome.launch();
        try {
          await body(await chrome.open(url('/')), chrome);
        } finally {
          await chrome.close();
        }
      },
      90_000,
    );

  inBrowser('a measurement comes from a new tab, set up as the locked one was', async (tab) => {
    await tab.setViewport(NARROW);
    await tab.emulateFocus();
    await tab.navigate(url('/laaser-foerste/maaling'));
    expect(await tab.measure(ask)).toEqual({ title: 'side', width: 333, focus: true });
    expect(loads.get('/laaser-foerste/maaling')).toBe(2);
  });

  inBrowser('setViewport goes on in a new tab, where the page is loaded in the width it was first loaded in', async (tab) => {
    await tab.setViewport(NARROW);
    await tab.navigate(url('/laaser-foerste/bredde'));
    await tab.setViewport(WIDER);
    expect(loads.get('/laaser-foerste/bredde')).toBe(2);
    const seen = await tab.measure(() => [(window as unknown as { loadedIn: number }).loadedIn, window.innerWidth]);
    expect(seen).toEqual([333, 444]);
  });

  inBrowser('a page the test has clicked in is red with its own message, and only that test', async (tab) => {
    await tab.navigate(url('/laaser-foerste/klikk'));
    await tab.mouseClick(5, 5);
    const message = await failure(tab.setViewport(NARROW));
    expect(message).toMatch(/locked up in setViewport\(\) on \S+\/laaser-foerste\/klikk.*mouseClick\(\)/);
    expect(message).not.toMatch(/ny fane|CDP-tidsavbrudd/);
    // Not in a fresh page, and at once: the tab has already had its time.
    const t0 = Date.now();
    expect(await failure(tab.measure(ask))).toBe(message);
    expect(await failure(tab.evaluate(ask))).toBe(message);
    expect(await failure(tab.mouseClick(5, 5))).toBe(message);
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(loads.get('/laaser-foerste/klikk')).toBe(1);
    // The next test often sets the viewport before it navigates.
    await tab.setViewport(WIDER);
    await tab.navigate(url('/'));
    expect(await tab.measure(ask)).toMatchObject({ title: 'vanlig', width: 444 });
  });

  inBrowser('evaluate() may have changed the page, so it is never run again', async (tab) => {
    await tab.navigate(url('/laaser-foerste/evaluate'));
    expect(await failure(tab.evaluate(ask))).toMatch(/locked up in evaluate\(\)/);
    expect(loads.get('/laaser-foerste/evaluate')).toBe(1);
  });

  inBrowser('a jump within the page keeps what the test did to it', async (tab) => {
    await tab.navigate(url('/laaser-foerste/hopp'));
    await tab.evaluate(() => void (document.title = 'endret'));
    await tab.navigate(url('/laaser-foerste/hopp#ned'));
    expect(await tab.measure(() => document.title)).toBe('endret');
    expect(await failure(tab.measure(ask))).toMatch(/locked up in measure\(\).*evaluate\(\)/);
    expect(loads.get('/laaser-foerste/hopp')).toBe(1);
  });

  inBrowser('a jump that locks a page the test has changed is red, not a fresh page', async (tab) => {
    await tab.navigate(url('/laaser-foerste/hopp-laas'));
    await tab.evaluate(() => void (document.title = 'endret'));
    expect(await failure(tab.navigate(url('/laaser-foerste/hopp-laas#laas')))).toMatch(/locked up in navigate\(\).*evaluate\(\)/);
    expect(loads.get('/laaser-foerste/hopp-laas')).toBe(1);
  });

  inBrowser('a measurement that locks the new tab too is red and says so', async (tab) => {
    await tab.navigate(url('/laaser-alltid/maaling'));
    expect(await failure(tab.measure(ask))).toMatch(/heller ikke i en ny fane/);
    expect(loads.get('/laaser-alltid/maaling')).toBe(2);
  });

  inBrowser('a measurement that never ends in a tab that answers is not a locked tab', async (tab) => {
    await tab.navigate(url('/uten-laas'));
    expect(await failure(tab.measure(() => new Promise<never>(() => {})))).toMatch(/CDP-tidsavbrudd.*the tab answers/);
    expect(loads.get('/uten-laas')).toBe(1);
  });

  inBrowser('a measurement that throws is red as it is, and the page counts as changed', async (tab) => {
    await tab.navigate(url('/laaser-foerste/kast'));
    const broken = () => {
      document.title = 'halvveis';
      throw new Error('halvveis');
    };
    expect(await failure(tab.measure(broken))).toMatch(/Feil i sidekonteksten: Error: halvveis/);
    expect(await failure(tab.measure(ask))).toMatch(/locked up in measure\(\).*threw/);
    expect(loads.get('/laaser-foerste/kast')).toBe(1);
  });

  inBrowser('a browser that dies during a measurement is «Chrome er borte», not a new tab (#275)', async (tab, chrome) => {
    await tab.navigate(url('/laaser-alltid/doed'));
    const measured = failure(tab.measure(ask));
    await Bun.sleep(500);
    process.kill(chrome.pid, 'SIGKILL');
    expect(await measured).toMatch(/Chrome er borte/);
    expect(await failure(tab.setViewport(NARROW))).toMatch(/Chrome er borte/);
  });

  inBrowser('a page with another status than the one asked for is red at once, in the same tab (#82)', async (tab) => {
    expect(await failure(tab.navigate(url('/status/503'), 200))).toMatch(/\/status\/503 answered 503, expected 200$/);
    expect(loads.get('/status/503')).toBe(1);
    // The tab is as good as it was, and a jump keeps the status of the page it is in.
    await tab.navigate(url('/status/404'), 404);
    await tab.navigate(url('/status/404#ned'), 404);
    expect(loads.get('/status/404')).toBe(1);
    // Without a status any answer will do, also after a navigation that asked for one.
    await tab.navigate(url('/status/500'));
  });

  inBrowser('a page that is refused when it is loaded again in a new tab is red with that (#82)', async (tab) => {
    await tab.navigate(url('/laaser-saa-503'), 200);
    expect(await failure(tab.measure(ask))).toMatch(/\/laaser-saa-503 answered 503, expected 200$/);
    expect(loads.get('/laaser-saa-503')).toBe(2);
  });
});
