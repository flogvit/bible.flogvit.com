// The edition named in the address of a chapter is the reader's choice from then on (#634):
// `/nb/1mos/1?bible=Bibel2026` showed the text, but the menu had no name for it, and the next
// page that did not carry the address was in the edition of the language again.
//
// Requires the local DB (DBngin :3326) with imported content.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getBibleEditions, normalizeBibleId } from '../src/lib/bible.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();

test('an id from outside is read whatever its case, and a reader\'s own is left alone', () => {
  expect(normalizeBibleId('Bibel2026')).toBe('bibel2026');
  expect(normalizeBibleId('OSNB2')).toBe('osnb');
  expect(normalizeBibleId('user:Ab-C')).toBe('user:Ab-C');
  expect(normalizeBibleId(undefined)).toBeUndefined();
});

test('no edition has a capital letter in its id, or its address would lead nowhere', async () => {
  for (const { id } of await getBibleEditions()) expect(id).toBe(id.toLowerCase());
});

describe('in the browser', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let tab: Page;
  const go = (path: string) => tab.navigate(`${server.url.origin}${path}`);
  const name = () => tab.evaluate(() => document.querySelector('[data-edition-name]')!.textContent!.trim());
  const marked = () =>
    tab.evaluate(() => document.querySelector<HTMLElement>('[data-edition]:has([aria-current])')?.dataset.edition);
  const chosen = () =>
    tab.evaluate(() => {
      const m = document.cookie.match(/fv-prefs=([^;]+)/);
      return m ? JSON.parse(decodeURIComponent(m[1]!))['bible.edition'] : undefined;
    });
  const until = async (read: () => Promise<unknown>, want: unknown) => {
    let got: unknown;
    for (let i = 0; i < 80; i++) {
      got = await read().catch(() => undefined);
      if (got === want) break;
      await Bun.sleep(100);
    }
    expect(got).toBe(want);
  };
  const search = () => tab.evaluate(() => location.search);

  beforeAll(async () => {
    server = startServer({ fetch: app.fetch });
    chrome = await Chrome.launch();
    tab = await chrome.open('about:blank');
  }, 60_000);
  beforeEach(async () => {
    await go('/robots.txt');
    await tab.evaluate(() => {
      document.cookie = 'fv-prefs=;path=/;max-age=0';
      localStorage.clear();
      sessionStorage.clear();
    });
  });
  afterAll(async () => {
    await tab?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);

  test('a link names the edition, and every chapter after it is in that edition', async () => {
    await go('/nb/1mos/1?bible=Bibel2026');
    expect(await name()).toBe('Bibel2026');
    expect(await marked()).toBe('bibel2026');
    await until(chosen, 'bibel2026');
    await go('/nb/joh/3');
    expect(await name()).toBe('Bibel2026');
  });

  test('the standard edition, chosen in the menu, is a choice too', async () => {
    await go('/nb/1mos/1?bible=bibel2026');
    await until(chosen, 'bibel2026');
    await tab.evaluate(() => document.querySelector<HTMLElement>('[data-edition="osnb"] button')!.click());
    await until(search, '?bible=osnb');
    await until(chosen, 'osnb');
    await go('/nb/joh/3');
    expect(await marked()).toBe('osnb');
  });

  test('going back to the link, or loading it again, does not undo a later choice', async () => {
    await go('/nb/1mos/1?bible=bibel2026');
    await until(chosen, 'bibel2026');
    await go('/nb/1mos/1?bible=osnn');
    await until(chosen, 'osnn');
    await tab.evaluate(() => history.back());
    await until(search, '?bible=bibel2026');
    await until(marked, 'bibel2026');
    await Bun.sleep(300);
    expect(await chosen()).toBe('osnn');
    await tab.evaluate(() => location.reload());
    await Bun.sleep(700);
    await until(marked, 'bibel2026');
    expect(await chosen()).toBe('osnn');
  });

  test('an edition we do not have is no choice', async () => {
    await go('/nb/1mos/1?bible=nosuch');
    await Bun.sleep(300);
    expect(await chosen()).toBeUndefined();
  });
});
