// GUARD: how our pages stand in a search result (#502). Three things that nobody sees
// on the page itself: the sitemap that names it, its title, and its description.
//
// Needs the local database (DBngin :3326) with imported content.
import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { chapterHeadline, cutText, metaText } from '../src/lib/meta-text.ts';
import { LOCALES } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
beforeAll(async () => {
  await initBooks();
});

const unescape = (s: string) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
async function head(path: string) {
  const res = await app.request(path);
  const html = await res.text();
  return {
    status: res.status,
    title: unescape(/<title>([^<]*)/.exec(html)?.[1] ?? '').replace(' — FLOGVIT.bible', ''),
    description: unescape(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ''),
  };
}

describe('the sitemap', () => {
  const written = { nb: 'nb', nn: 'nn', en: 'en' } as Record<string, string>;
  for (const locale of LOCALES) {
    test(`${locale}: every theme, person and story that is written in the language, and no other`, async () => {
      const sql = getSql();
      const language = written[locale] ?? locale;
      const want = [
        ...((await sql`SELECT name AS id FROM themes WHERE language = ${language}`) as { id: string }[]).map((r) => `/temaer/${r.id}`),
        ...((await sql`SELECT name AS id FROM persons WHERE language = ${language}`) as { id: string }[]).map((r) => `/personer/${r.id}`),
        ...((await sql`SELECT slug AS id FROM stories WHERE language = ${language}`) as { id: string }[]).map((r) => `/historier/${r.id}`),
      ].sort();
      const xml = await (await app.request(`/sitemap-${locale}.xml`)).text();
      const got = [...xml.matchAll(new RegExp(`<loc>[^<]*/${locale}(/(?:temaer|personer|historier)/[^</]+)</loc>`, 'g'))].map((m) => decodeURI(m[1]!)).sort();
      expect(got).toEqual(want);
      if (written[locale]) expect(got.length).toBeGreaterThan(3000);
    });
  }

  test('an address it names answers', async () => {
    const xml = await (await app.request('/sitemap-nn.xml')).text();
    const all = [...xml.matchAll(/<loc>https:\/\/[^/]+(\/nn\/(?:temaer|personer|historier)\/[^</]+)<\/loc>/g)].map((m) => m[1]!);
    const some = all.filter((_, i) => i % Math.ceil(all.length / 40) === 0);
    for (const path of some) expect({ path, status: (await app.request(path)).status }).toEqual({ path, status: 200 });
  });
});

describe('titles and descriptions', () => {
  test('a chapter says what it is about, in the language of the reader', async () => {
    expect((await head('/nb/joh/3')).title).toStartWith('Johannes 3: Jesus og Nikodemus');
    expect((await head('/en/joh/3')).title).toMatch(/^John 3: .*Nicodemus/);
    // No story begins in Romans 8: the main theme stands there.
    expect((await head('/nb/rom/8')).title).toMatch(/^Romerne 8: \S.{20,}/);
    // The texts are in English there, so the title is only the name.
    expect((await head('/fr/joh/3')).title).toBe('Jean 3');
    expect((await head('/fr/joh/3')).description).not.toMatch(/\bthe\b/i);
  });

  test('a theme asks the question', async () => {
    expect((await head('/nb/temaer/sorg')).title).toBe('Sorg: hva sier Bibelen?');
    expect((await head('/en/temaer/sorg')).title).toEndWith(': what does the Bible say?');
    expect((await head('/de/temaer/sorg')).title).not.toContain('Bibel');
  });

  test('no description has markdown or codes, and none ends in the middle of a word', async () => {
    const paths = ['joh/3', '1mos/1', '1mos/2', 'mal/4', 'sal/1', 'sal/119', 'rom/8', 'temaer/sorg', 'temaer/frykt', 'personer/barabbas', 'personer/moses', 'historier/skapelsen-av-verden', 'tall/7'];
    for (const locale of ['nb', 'nn', 'en', 'de']) {
      for (const path of paths) {
        const { status, description } = await head(`/${locale}/${path}`);
        if (status === 404) continue;
        expect({ locale, path, description, bad: /\*|^#|\[\w+:|\{\{/.test(description) || description.length > 156 || (description.length > 100 && !/[.!?…»”"')]$/.test(description)) }).toMatchObject({ bad: false });
      }
    }
  });

  test('the parts', () => {
    expect(cutText('one two three', 9)).toBe('one two…');
    expect(cutText('one two', 7)).toBe('one two');
    expect(metaText('**Main:** He [vers:joh 3,1|came] by night')).not.toMatch(/\*|\[/);
    expect(chapterHeadline('Psalm 23', ['The LORD is my shepherd – Psalm 23'], null)).toBe('Psalm 23: The LORD is my shepherd');
    expect(chapterHeadline('1. Mosebok 7', ['Flommen i 1. Mosebok 7'], null)).toBe('1. Mosebok 7: Flommen');
    expect(chapterHeadline('Luke 15', ['A', 'B', 'x'.repeat(80)], 'theme')).toBe('Luke 15: A, B');
    expect(chapterHeadline('Romans 8', [], 'Life in the Spirit.')).toBe('Romans 8: Life in the Spirit');
    expect(chapterHeadline('Romans 8', [], null)).toBe('Romans 8');
  });
});
