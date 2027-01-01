// GUARD: the sitemap has a language axis (#77). An address is announced only in
// the languages that have it: the dates of the lectionary are Norwegian.
//
//   1. Every coming date is in the sitemaps of nb and nn, and in no other.
//   2. `xhtml:link`-klyngen bygges av den samme lista — ellers annonserer vi
//      seks tomme adresser i klyngen for å slippe å annonsere dem i `<loc>`,
//      som er #45 om igjen én etasje ned.
//   3. Alt som annonseres svarer 200.
//
// Invariant 2 og 3 kjenner ingen sti: de leser språkaksen ut av sitemapene
// selv, så neste innholdsslag uten alle åtte språk arver dem gratis.
//
// Krever lokal DB (DBngin :3326) med importert innhold.

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllReadingTexts, initBooks } from '../src/lib/bible.ts';
import { LOCALES, href, type Locale } from '../src/lib/i18n.ts';
import { languageScopedPaths, STATIC_PATHS } from '../src/lib/sitemap-paths.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();

const SITE = 'https://bible.flogvit.com';

/** `<url>`-blokkene i en locale-sitemap, slått opp på `<loc>`. */
async function sitemapBlocks(locale: Locale): Promise<Map<string, string>> {
  const xml = await (await app.request(`/sitemap-${locale}.xml`)).text();
  const blocks = new Map<string, string>();
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(m[1]!)?.[1];
    if (loc) blocks.set(loc, m[1]!);
  }
  return blocks;
}

let paths: string[] = [];
const blocks = new Map<Locale, Map<string, string>>();
const url = (locale: Locale, path: string) => SITE + href(locale, path);

beforeAll(async () => {
  await initBooks();
  for (const locale of LOCALES) blocks.set(locale, await sitemapBlocks(locale));
  paths = [...STATIC_PATHS, ...(await languageScopedPaths()).keys()];
});

/** Locale-ene stien faktisk er annonsert under, lest ut av sitemapene. */
const announcedIn = (path: string): Locale[] =>
  LOCALES.filter((l) => blocks.get(l)!.has(url(l, path)));

describe('sitemapen har en språkakse (#77)', () => {
  test('every coming date of the lectionary is in the sitemaps of the languages that have it, and in no other', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const dates = [...new Set((await getAllReadingTexts('nb')).map((r) => r.date))];
    const coming = dates.filter((d) => d >= today);
    expect(coming.length).toBeGreaterThan(20);
    for (const date of coming) expect({ date, in: announcedIn(`/lesetekster/${date}`) }).toEqual({ date, in: ['nb', 'nn'] });
    expect(dates.filter((d) => d < today && announcedIn(`/lesetekster/${d}`).length)).toEqual([]);
  });

  // Uten denne måler de to under ingenting: er hver sti annonsert under alle
  // åtte, er «klyngen = lista» og «LOCALES» det samme svaret.
  test('det finnes en sti med en språkakse', () => {
    const scopede = paths.filter((p) => announcedIn(p).length !== LOCALES.length);
    expect(scopede.length).toBeGreaterThan(0);
  });

  // KLYNGEN. `xhtml:link` er samme løfte som `<link rel="alternate">` i HTML-en
  // (#45): den skal aldri annonsere en adresse som ikke svarer. Bygges den av
  // `LOCALES` mens `<loc>` bygges av språkaksen, har vi flyttet feilen i stedet
  // for å fikse den.
  test('klyngen oppgir nøyaktig språkene stien er annonsert under', () => {
    const feil: string[] = [];
    for (const path of paths) {
      const annonsert = announcedIn(path);
      for (const locale of annonsert) {
        const block = blocks.get(locale)!.get(url(locale, path))!;
        const alts = [...block.matchAll(/hreflang="([^"]+)"\s+href="([^"]+)"/g)];
        const språk = alts.filter(([, l]) => l !== 'x-default').map(([, l]) => l);
        if (språk.join(',') !== annonsert.join(',')) {
          feil.push(`${locale}${path}: klynge [${språk}] mot annonsert [${annonsert}]`);
        }
        // x-default er adressen Google velger når ingen språkvariant passer —
        // den må ligge INNENFOR settet, ellers sender vi hver uplasserbar
        // leser til en side vi selv ikke regner som et svar.
        const fallback = alts.find(([, l]) => l === 'x-default')?.[2];
        if (!fallback || !annonsert.some((l) => fallback === url(l, path))) {
          feil.push(`${locale}${path}: x-default ${fallback} utenfor [${annonsert}]`);
        }
      }
    }
    expect(feil).toEqual([]);
  });

  // …og adressen skal svare. Sveipen i `sitemap-coverage.test.ts` går på nb og
  // en; her er det stiene med en språkakse, altså de eneste der settet kan
  // være galt uten at noen av de to ser det.
  // Delt i åtte: ordboka alene er over 2 000 sider, og hver del har sin egen tid.
  const DELER = 8;
  test.each(Array.from({ length: DELER }, (_, i) => i))('hver språk-scopet URL som annonseres svarer 200, del %i', async (del) => {
    const feil: { url: string; status: number }[] = [];
    for (const path of [...paths].filter((_, i) => i % DELER === del)) {
      const annonsert = announcedIn(path);
      if (annonsert.length === LOCALES.length) continue;
      for (const locale of annonsert) {
        const res = await app.request(href(locale, path));
        if (res.status !== 200) feil.push({ url: href(locale, path), status: res.status });
      }
    }
    expect(feil).toEqual([]);
  });
});
