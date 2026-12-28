// The page that sells the pass for the Bible alone (#414): it says a price only
// when konto sells the pass, and the button leads to Stripe as the reader.
import { afterAll, beforeAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { forgetForSale } from '../src/lib/pass.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { portalDir } from './portal-dir.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const before = process.env.ACCOUNT_API_URL;
let passes: object = {};
let answer: () => Response = () => new Response(null, { status: 500 });
let asked: { headers: Headers; body: Record<string, unknown> } | null = null;
let konto: ReturnType<typeof startServer>;

beforeAll(async () => {
  konto = startServer({
    async fetch(req) {
      const { pathname } = new URL(req.url);
      if (pathname === '/api/stripe/config') return Response.json({ checkout: { plus: { prices: { NOK: 9900, EUR: 999 } }, passes } });
      if (pathname === '/api/stripe/checkout') { asked = { headers: req.headers, body: (await req.json()) as Record<string, unknown> }; return answer(); }
      const who = req.headers.get('cookie')?.match(/fv-session=(\w+)/)?.[1];
      return Response.json({ csrf: 'right', user: { id: 1, email: 'a@flogvit.com', displayName: 'A', verified: true, plus: who === 'plus', passes: who === 'pass' ? { bible: '2027-12-28T00:00:00.000Z' } : {} } });
    },
  });
  process.env.ACCOUNT_API_URL = konto.url.origin;
  await initBooks();
});
afterAll(() => {
  konto.stop(true);
  forgetForSale();
  if (before === undefined) delete process.env.ACCOUNT_API_URL; else process.env.ACCOUNT_API_URL = before;
});
beforeEach(() => { passes = { bible: { prices: { NOK: 2000 } } }; asked = null; forgetForSale(); });

const cookie = (who: string) => ({ cookie: `fv-session=${who}` });
// Signed in, so that no answer comes from the cache of the page before.
const page = async (path = '/nb/abonnement', who = 'nothing') => { const res = await app.request(path, { headers: cookie(who) }); return { res, html: await res.text() }; };
const buy = (csrf: string, who = 'nothing') => app.request('/nb/abonnement', { method: 'POST', headers: { ...cookie(who), 'content-type': 'application/x-www-form-urlencoded' }, body: `csrf=${csrf}` });

describe('the offer', () => {
  test('the whole price with VAT, in all eight languages', async () => {
    expect((await page()).html.replace(/\s/g, ' ')).toContain('25 kr i året, med mva');
    for (const locale of LOCALES) expect((await page(`/${locale}/abonnement`)).html).toContain('method="post"');
  });
  test('no pass on the page until konto sells it', async () => {
    passes = { puzzles: { prices: { NOK: 2000 } } };
    const { html } = await page();
    expect(html).not.toContain('method="post"');
    expect(html).not.toContain('Bibel-passet');
    expect(html).toContain('FLOGVIT.plus');
  });
  test('who has the pass or plus is not sold anything', async () => {
    for (const [who, said] of [['pass', 'Du har Bibel-passet'], ['plus', 'Du har FLOGVIT.plus']] as const) {
      const { html } = await page('/nb/abonnement', who);
      expect(html).toContain(said);
      expect(html).not.toContain('mv-offer');
    }
  });
});

describe('the purchase', () => {
  test('goes to Stripe as the reader, for the Bible pass, and back to this page', async () => {
    answer = () => Response.json({ url: 'https://checkout.stripe.com/c/1' });
    const res = await buy('right');
    expect([res.status, res.headers.get('location')]).toEqual([303, 'https://checkout.stripe.com/c/1']);
    expect(asked!.body).toEqual({ item: 'pass:bible', lang: 'nb', return: expect.stringMatching(/^https:\/\/.*\/nb\/abonnement$/) });
    expect([asked!.headers.get('x-csrf'), asked!.headers.get('cookie')]).toEqual(['right', 'fv-session=nothing']);
  });
  test('a form without the right token never reaches konto', async () => {
    expect((await buy('wrong')).headers.get('location')).toBe('/nb/abonnement?feil=1');
    expect(asked).toBeNull();
  });
  test('says so when the checkout did not open, and nothing is wrong when the reader has it already', async () => {
    answer = () => new Response('no', { status: 502 });
    expect((await buy('right')).headers.get('location')).toBe('/nb/abonnement?feil=1');
    expect((await page('/nb/abonnement?feil=1')).html).toContain('Kassen åpnet seg ikke');
    answer = () => Response.json({ error: 'pass_active' }, { status: 409 });
    expect((await buy('right')).headers.get('location')).toBe('/nb/abonnement');
  });
  test('back from Stripe the page looks again until the pass is there, but not for ever', async () => {
    const first = await page('/nb/abonnement?kjop=pass&tjeneste=bible');
    expect(first.res.headers.get('refresh')).toBe('3; url=/nb/abonnement?kjop=pass&se=1');
    expect(first.html).toContain('Betalingen er mottatt');
    expect(first.html).not.toContain('method="post"');
    expect((await page('/nb/abonnement?kjop=pass&se=10')).res.headers.get('refresh')).toBeNull();
    expect((await page('/nb/abonnement?kjop=pass', 'pass')).res.headers.get('refresh')).toBeNull();
  });
});

test('src/lib/pris.mjs is the file of the portal', () => {
  const { stdout } = Bun.spawnSync(['git', 'show', 'origin/main:src/pris.mjs'], { cwd: portalDir()! });
  expect(readFileSync('src/lib/pris.mjs', 'utf8')).toBe(stdout.toString());
});
