// The packs of the native apps (#406): everything the site has is in one, the
// same content has the same version, and the search finds what the site finds.

import { Database } from 'bun:sqlite';
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPacks } from '../scripts/build-packs.ts';
import { CONTENT_TABLES } from '../src/lib/content-sources.ts';
import { NOT_IN_PACKS, OTHER_PACKS, STUDY_TABLES, studyLanguages, type PackIndex } from '../src/lib/packs.ts';
import { searchFold } from '../src/lib/search-fold.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import fixture from './search-fold.fixture.json';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

describe('which table goes where', () => {
  test('every content table is in a pack, or says why not', () => {
    const known = [...Object.keys(STUDY_TABLES), ...Object.keys(OTHER_PACKS), ...Object.keys(NOT_IN_PACKS)];
    expect(known.toSorted()).toEqual([...CONTENT_TABLES].sort());
  });

  test('a language gets its own material first, and stops at one that has everything', () => {
    const complete = new Set(['nb', 'en']);
    const some = new Set(['nb', 'en', 'es']);
    expect(studyLanguages(['nb', 'en'], complete, some)).toEqual(['nb']);
    expect(studyLanguages(['nn', 'nb', 'en'], complete, some)).toEqual(['nb']);
    expect(studyLanguages(['es', 'en'], complete, some)).toEqual(['es', 'en']);
    expect(studyLanguages(['de', 'en'], complete, some)).toEqual(['en']);
  });
});

describe('how a text is folded for the search', () => {
  for (const [text, folded] of fixture as [string, string][]) test(text, () => expect(searchFold(text)).toBe(folded));
});

describe('the files', () => {
  const out = mkdtempSync(join(tmpdir(), 'packs-'));
  const only = ['bible/osnb', 'study/nb', 'references/nb'];
  let index: PackIndex;
  beforeAll(async () => { index = await buildPacks(out, only); });
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  const open = async (id: string) => {
    const [part] = index.packs.find((p) => p.id === id)!.parts;
    const bytes = await Bun.file(join(out, part!.path)).bytes();
    expect(new Bun.CryptoHasher('sha256').update(bytes).digest('hex')).toBe(part!.sha256);
    const plain = Bun.gunzipSync(bytes);
    expect(plain.length).toBe(part!.size);
    return Database.deserialize(plain, true);
  };
  const find = (db: Database, words: string) =>
    db.query('SELECT rowid AS id FROM verse_search WHERE verse_search MATCH ? ORDER BY rowid').all(words).map((r) => (r as { id: number }).id);

  test('the edition says who its licence asks to be credited', () => {
    const { credits } = index.packs.find((p) => p.id === 'bible/osnb')!.about as { credits: { name: string; url: string; relation: string }[] };
    expect(credits.map((c) => [c.name, c.url, c.relation])).toEqual([
      ['SBLGNT', 'https://sblgnt.com', 'translated_from'],
      ['Leningrad Codex', 'https://www.tanach.us', 'translated_from'],
    ]);
  });

  test('the edition has its verses, and the search finds them', async () => {
    const db = await open('bible/osnb');
    const { n } = db.query('SELECT COUNT(*) AS n FROM verse').get() as { n: number };
    expect(n).toBeGreaterThan(31_000);
    expect(find(db, `"${searchFold('I begynnelsen skapte Gud')}"`)).toEqual([1001001]);
    // «ånd» is not «and», and the start of a word is enough.
    expect(find(db, `"${searchFold('Ånd')}"*`)).toContain(1001002);
    expect(find(db, '"and"*')).not.toContain(1001002);
  });

  test('study material and references are there', async () => {
    const study = await open('study/nb');
    for (const table of ['persons', 'stories', 'themes', 'timeline_events', 'chapter_summaries', 'reading_plans', 'reading_text_refs']) {
      expect([table, (study.query(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n > 0]).toEqual([table, true]);
    }
    expect(study.query('SELECT COUNT(*) AS n FROM reading_text_refs r LEFT JOIN reading_texts t ON t.id = r.reading_text_id WHERE t.id IS NULL').get()).toEqual({ n: 0 });
    // Who belongs together (#409).
    const link = (kind: string, key: string) => JSON.parse((study.query('SELECT value FROM person_links WHERE kind = ? AND key = ?').get(kind, key) as { value: string }).value);
    expect(link('chapters', '9-17').slice(0, 5)).toEqual(['david', 'saul', 'filisterne', 'isai', 'goliat']);
    expect(link('families', 'david').father).toBe('isai');
    expect(link('stories', 'david-og-goliat')).toContain('goliat');
    const days = (study.query("SELECT value FROM person_links WHERE kind = 'days'").all() as { value: string }[]).map((r) => JSON.parse(r.value) as { people: string[]; books: Record<string, number> });
    expect(days.length).toBeGreaterThan(30);
    expect(days.filter((d) => !d.people.length || !Object.keys(d.books).length)).toEqual([]);
    const references = await open('references/nb');
    expect(references.query('SELECT * FROM reference WHERE verse = 43003016').all().length).toBeGreaterThan(0);
  });

  test('the same content is the same version', async () => {
    expect(await buildPacks(out, only)).toEqual(index);
  });

  test('every language has an edition to suggest', () => {
    expect(index.languages.nb).toEqual({ edition: 'osnb', study: ['nb'] });
    expect(index.languages.en!.edition).toBe('osen');
    for (const { edition, study } of Object.values(index.languages)) expect([!!edition, study.length > 0]).toEqual([true, true]);
  });
});
