// The language a reader has chosen is the one the site is in (#452).
//
// The owner: a reader had chosen Nynorsk on the FLOGVIT account and the edition
// osnn, and the chapters said «Hvem er med». `/nb/1mos/3` answered in Bokmål
// around the Nynorsk text, whatever was chosen.

import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { kontoUser, startMockKonto, type MockKontoPut } from './mock-konto.ts';
import { startServer } from './test-server.ts';
import { createApp } from '../src/app.ts';
import { getVerse, initBooks } from '../src/lib/bible.ts';
import { chosenLocale } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
beforeAll(initBooks);

const cookie = (prefs: object, session?: string) => `fv-prefs=${encodeURIComponent(JSON.stringify(prefs))}${session ? `; fv-session=${session}` : ''}`;
/** Where a visit ends: the address it is sent to, or 'here'. */
async function visit(path: string, prefs: object | null, session?: string, headers: Record<string, string> = {}) {
  const res = await app.request(path, { headers: { accept: 'text/html', 'accept-language': 'nb', ...(prefs && { cookie: cookie(prefs, session) }), ...headers } });
  return { to: res.status === 302 ? res.headers.get('location') : res.status === 200 ? 'here' : res.status, res };
}

test('the choice on this site goes before the one on the account, and an empty one follows the account', () => {
  expect(chosenLocale({ lang: 'nn' })).toBe('nn');
  expect(chosenLocale({ lang: 'nb', 'bible.lang': 'nn' })).toBe('nn');
  expect(chosenLocale({ lang: 'nn', 'bible.lang': '' })).toBe('nn');
  expect(chosenLocale({ theme: 'dark' })).toBeNull();
  expect(chosenLocale(null)).toBeNull();
});

describe('a reader who is not signed in', () => {
  test('is taken to the chosen language from any address, with what came after it', async () => {
    expect((await visit('/nb/1mos/3', { lang: 'nn', 'bible.edition': 'osnn' })).to).toBe('/nn/1mos/3');
    expect((await visit('/nb', { lang: 'nn' })).to).toBe('/nn');
    expect((await visit('/en/sok?q=gud', { lang: 'nb', 'bible.lang': 'de' })).to).toBe('/de/sok?q=gud');
    expect((await visit('/1mos/3', { lang: 'nb', 'bible.lang': 'sv' })).to).toBe('/sv/1mos/3');
    const { res } = await visit('/nb/1mos/3', { lang: 'nn' });
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });

  test('stays where the address says without a choice, and when it is the same', async () => {
    expect((await visit('/nb/1mos/3', null)).to).toBe('here');
    expect((await visit('/nb/1mos/3', { theme: 'dark' })).to).toBe('here');
    const { to, res } = await visit('/nn/1mos/3', { lang: 'nn' });
    expect(to).toBe('here');
    expect(await res.text()).toContain('Kven er med');
  });

  test('our own fetches, the frame beside the settings and the API are left alone', async () => {
    expect((await visit('/nb/1mos/3', { lang: 'nn' }, undefined, { accept: '*/*' })).to).toBe('here');
    expect((await visit('/nb/1mos/3', { lang: 'nn' }, undefined, { 'sec-fetch-dest': 'iframe' })).to).toBe('here');
    expect((await visit('/api/verses?ref=Joh+3,16', { lang: 'nn' })).to).toBe('here');
  });

  test('a page that is not in the chosen language is shown in the one it has', async () => {
    const { languageScopedPaths } = await import('../src/lib/sitemap-paths.ts');
    const [path] = [...(await languageScopedPaths())].find(([, langs]) => !langs.includes('de')) ?? [];
    if (!path) return;
    expect((await visit(`/nb${path}`, { lang: 'de' })).to).toBe('here');
  });
});

describe('a signed-in reader', () => {
  const who = { id: 38, plus: false, email: 'admin@flogvit.com' };
  const puts: MockKontoPut[] = [];
  const before = process.env.ACCOUNT_API_URL;
  let konto: ReturnType<typeof startMockKonto>;
  beforeAll(() => {
    konto = startMockKonto(
      {
        nynorsk: () => kontoUser(who, 'tok', { lang: 'nn', theme: 'system', 'bible.edition': 'osnn', 'bible.lang': '' }),
        'german-here': () => kontoUser(who, 'tok', { lang: 'nn', 'bible.edition': '', 'bible.lang': 'de' }),
        nothing: () => kontoUser(who, 'tok', { theme: 'system' }),
      },
      undefined,
      puts,
    );
  });
  beforeEach(() => void (puts.length = 0));
  afterAll(() => {
    konto.stop(true);
    if (before === undefined) delete process.env.ACCOUNT_API_URL;
    else process.env.ACCOUNT_API_URL = before;
  });
  const prefsSet = (res: Response) => {
    const line = res.headers.getSetCookie().find((c) => c.startsWith('fv-prefs='));
    return line && JSON.parse(decodeURIComponent(line.split(';')[0]!.slice('fv-prefs='.length)));
  };

  test('the account decides, whatever this browser had', async () => {
    const { to, res } = await visit('/nb/1mos/3', { lang: 'nb' }, 'nynorsk');
    expect(to).toBe('/nn/1mos/3');
    expect(prefsSet(res)).toEqual({ lang: 'nn', 'bible.edition': 'osnn', 'bible.lang': '' });
    expect((await visit('/', { lang: 'nb' }, 'nynorsk')).to).toBe('/nn');
    expect((await visit('/nb/1mos/3', { lang: 'nn' }, 'german-here')).to).toBe('/de/1mos/3');
  });

  test('an account without a choice moves nobody, and the Bokmål konto used to write is taken out', async () => {
    const { to, res } = await visit('/fi/1mos/3', { lang: 'nb', theme: 'dark' }, 'nothing');
    expect(to).toBe('here');
    expect(prefsSet(res)).toEqual({ theme: 'dark' });
  });

  test('a language chosen here before signing in goes to the account', async () => {
    expect((await visit('/nb/1mos/3', { 'bible.lang': 'sv' }, 'nothing')).to).toBe('/sv/1mos/3');
    expect(puts.map((p) => p.body)).toEqual([{ prefs: { 'bible.lang': 'sv' } }]);
  });
});

describe('the settings, in a browser', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ fetch: app.fetch });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
    await page.setViewport({ width: 390, height: 844, mobile: true });
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);
  const at = () => page.evaluate(() => location.pathname);
  const prefs = () => page.evaluate(() => JSON.parse(decodeURIComponent(document.cookie.match(/fv-prefs=([^;]+)/)?.[1] ?? '%7B%7D')) as Record<string, string>);
  const chooseLanguage = async (value: string, to: string) => {
    await page.evaluate((v: string) => {
      const field = document.querySelector<HTMLSelectElement>('[data-site-language]')!;
      field.value = v;
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
    for (let i = 0; i < 100 && ((await at()) !== to || !(await page.evaluate(() => document.readyState === 'complete'))); i++) await Bun.sleep(50);
    expect(await at()).toBe(to);
  };

  test('a language takes the site and the text with it, the text can be chosen by itself, and the account can be followed again', async () => {
    await page.navigate(`${server.url.origin}/nb/om`);
    await page.evaluate((p: string) => void (document.cookie = `fv-prefs=${encodeURIComponent(p)}; path=/`), JSON.stringify({ lang: 'nb', 'bible.edition': 'osen' }));
    await page.navigate(`${server.url.origin}/nb/innstillinger`);
    expect(await page.evaluate(() => [...document.querySelector<HTMLSelectElement>('[data-site-language]')!.options].map((o) => o.text))).toEqual([
      'Følg FLOGVIT-kontoen', 'English', 'Norsk bokmål', 'Norsk nynorsk', 'Svenska', 'Français', 'Español', 'Suomi', 'Deutsch',
    ]);
    await chooseLanguage('nn', '/nn/innstillinger');
    expect(await prefs()).toEqual({ lang: 'nb', 'bible.edition': '', 'bible.lang': 'nn' });
    expect(await page.evaluate(() => document.querySelector<HTMLSelectElement>('[data-site-language]')!.value)).toBe('nn');

    await page.navigate(`${server.url.origin}/nb/1mos/1`);
    expect(await at()).toBe('/nn/1mos/1');
    expect(await page.evaluate(() => document.body.textContent!.replace(/\s+/g, ' '))).toContain((await getVerse(1, 1, 1, 'osnn'))!.text.slice(0, 20));

    await page.navigate(`${server.url.origin}/nn/innstillinger`);
    await page.evaluate(() => {
      const field = document.querySelector<HTMLSelectElement>('select[data-setting="bible"]')!;
      field.value = 'osen';
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(await prefs()).toEqual({ lang: 'nb', 'bible.edition': 'osen', 'bible.lang': 'nn' });

    await chooseLanguage('', '/nb/innstillinger');
    expect(await prefs()).toEqual({ lang: 'nb', 'bible.edition': '', 'bible.lang': '' });
  });
});
