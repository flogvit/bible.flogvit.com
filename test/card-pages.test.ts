// Help and about, What is new, AI assistants, Accessibility and Contribute as
// cards (#398): the text is all there, and an address opens the row it names.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { MCP_URL } from '../src/lib/mcp-info.ts';
import { side } from '../src/lib/tilgjengelighet.ts';
import { ERKLAERING } from '../src/lib/tilgjengelighet-erklaering.ts';
import { statementParts } from '../src/routes/pages/misc.tsx';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const words = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

beforeAll(initBooks);

describe('the accessibility statement', () => {
  for (const locale of LOCALES) {
    test(`every paragraph of the family's statement is on the page, in ${locale}`, async () => {
      const page = words(await html(`/${locale}/tilgjengelighet`));
      const paragraphs = [...side(locale, ERKLAERING).matchAll(/<(p|li)>(.*?)<\/\1>/gs)].map((m) => words(m[2]!));
      expect(paragraphs.length).toBeGreaterThan(6);
      expect(paragraphs.filter((p) => !page.includes(p))).toEqual([]);
    });
  }

  test('a statement with exceptions does not lose them, and one with other parts is refused', () => {
    const parts = statementParts(side('en', { ...ERKLAERING, status: 'delvis', brudd: [{ kriterium: '1.4.3', hva: { en: 'Grey on grey', nb: 'Grått på grått' } }] }));
    expect(parts.exceptions.html).toContain('Grey on grey');
    expect(parts.status.html).toContain('partially conformant');
    expect(() => statementParts('<article><h1>x</h1><p>y</p><h2>z</h2></article>')).toThrow('1 parts');
  });
});

test('the post about the covers shows eight of them', async () => {
  const page = await html('/en/changes');
  expect(page.match(/class="changes-covers"/g)).toHaveLength(1);
  expect(page.slice(page.indexOf('class="changes-covers"')).split('</div>')[0]!.match(/<svg/g)).toHaveLength(8);
});

describe('in the browser', () => {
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

  for (const [path, id] of [['/nb/om', 'offline'], ['/nb/mcp', 'chatgpt'], ['/nb/mcp', 'tools']] as const) {
    test(`${path}#${id} opens its row`, async () => {
      await page.navigate('about:blank');
      await page.navigate(`${server.url.origin}${path}#${id}`);
      expect(await page.evaluate((i: string) => [document.getElementById(i)!.closest('details')!.open, document.getElementById(i)!.getBoundingClientRect().top < innerHeight], id)).toEqual([true, true]);
    });
  }

  test('the address of the server is copied with one press, and the button says so', async () => {
    await page.navigate(`${server.url.origin}/nb/mcp`);
    const got = await page.evaluate(async () => {
      let copied = '';
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (s: string) => void (copied = s) } });
      const button = document.querySelector<HTMLButtonElement>('[data-mcp-copy]')!;
      button.click();
      await new Promise((r) => setTimeout(r, 50));
      return [button.hidden, copied, button.textContent];
    });
    expect(got).toEqual([false, MCP_URL, DICTIONARIES.nb['fl.copied']]);
  });
});
