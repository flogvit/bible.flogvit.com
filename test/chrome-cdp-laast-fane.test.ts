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

import { afterAll, beforeAll, expect, test } from 'bun:test';
import { Chrome } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

const LOCK = '<script>const t = Date.now() + 60000; while (Date.now() < t) {}</script>';
const page = (title: string, body = '') =>
  new Response(`<!doctype html><html><head><title>${title}</title></head><body>${body}</body></html>`, {
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });

let lockedOnce = false;
let server: ReturnType<typeof Bun.serve>;
const url = (p: string) => `${server.url.origin}${p}`;

beforeAll(() => {
  server = startServer({
    fetch(req) {
      const { pathname } = new URL(req.url);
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
