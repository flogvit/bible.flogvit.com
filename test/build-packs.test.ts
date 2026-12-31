// The packs of the native apps (#406): everything the site has is in one, the
// same content has the same version, and the search finds what the site finds.

import { Database } from 'bun:sqlite';
import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPacks, commentaryRows } from '../scripts/build-packs.ts';
import { CONTENT_TABLES } from '../src/lib/content-sources.ts';
import { NOT_IN_PACKS, OTHER_PACKS, STUDY_TABLES, completeLanguages, studyLanguages, type PackIndex } from '../src/lib/packs.ts';
import { resetFilmIndex } from '../src/lib/films.ts';
import { howAreYouTexts } from '../src/lib/how-are-you.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { lifePictures } from '../src/lib/life-pictures.ts';
import { PERSON_ID_ALIASES } from '../src/lib/person-id-aliases.ts';
import { scenePicture, type SceneKind } from '../src/lib/story-pictures.ts';
import { NAMED_TABLES } from '../src/lib/study-lists.ts';
import { searchFold } from '../src/lib/search-fold.ts';
import { resetSongIndex } from '../src/lib/songs.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';
import fixture from './search-fold.fixture.json';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const MUSIC = {
  songs: [
    {
      id: 'so-loved', collection: 'bible', title: 'So Loved', style: ['ballad'], lyrics: 'not in the pack', music: { duration: '3:21' }, files: { mp3: 'bible/so-loved.mp3' },
      references: [{ bookId: 43, chapter: 3, verseStart: 16, verseEnd: 17 }, { bookId: 43, chapter: 1, verseStart: 14 }],
      tags: { themes: [{ slug: 'nade' }], persons: ['jesus', ...Object.entries(PERSON_ID_ALIASES)[0]!].map((slug) => ({ slug })) },
    },
    { id: 'shepherd', collection: 'bible', title: 'Shepherd', files: { mp3: 'bible/shepherd.mp3' }, references: [{ bookId: 19, chapter: 23 }], tags: {} },
  ],
};
const VIDEO = {
  films: [{ id: 'skapelsen', book: 1, languages: { nb: { title: 'Skapelsen', ref: '1 Mosebok 1,1–2,3', seconds: 350.7, poster: 'skapelsen/nb.jpg', game: 'skapelsen/nb-game.json' } } }],
};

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

  test('a language that is translated halfway keeps English beside it', () => {
    const stories = new Set(['nb', 'en', 'es']), timeline = new Set(['nb', 'en']), readingTexts = new Set(['nb']);
    expect(completeLanguages([stories, timeline, readingTexts])).toEqual(new Set(['nb', 'en']));
    expect(completeLanguages([stories, readingTexts])).toEqual(new Set(['nb', 'en', 'es']));
  });
});

describe('how a text is folded for the search', () => {
  for (const [text, folded] of fixture as [string, string][]) test(text, () => expect(searchFold(text)).toBe(folded));
});

describe('a commentary, as the site shows it', () => {
  const row = (source_chapter: number, section_no: number, verses: [number, number], paragraphs: string[]) => ({
    source_chapter, section_no, source_from: verses[0], source_to: verses[1], osnb_chapter_from: source_chapter, osnb_verse_from: verses[0], osnb_chapter_to: source_chapter, osnb_verse_to: verses[1],
    paragraphs: JSON.stringify(paragraphs), models: null,
  });
  test('without the quoted verses, the introductions apart, and a numbered point a paragraph', () => {
    const rows = [
      row(1, 1, [1, 2], ['<h>Ruth</h>', 'About the book.', 'About the chapter.', '<h>Moab</h>', '<sup>1</sup> Now it came to pass.', 'Here is, 1. A famine. 2. A journey.']),
      row(1, 2, [3, 5], ['<sup>3</sup> And Elimelech died.', 'He died.']),
    ];
    const out = commentaryRows(rows, rows).map((r) => [r[0], r[1], r[4], r[5], r[7], JSON.parse(String(r[8]))]);
    expect(out).toEqual([
      [0, 0, 1, 0, 0, ['<h>Ruth</h>', 'About the book.']],
      [1, 1, 1, 0, 0, ['About the chapter.']],
      [1, 1, 1, 1, 2, ['<h>Moab</h>', 'Here is,', '1. A famine.', '2. A journey.']],
      [1, 2, 1, 3, 5, ['He died.']],
    ]);
  });
});

describe('the files', () => {
  const out = mkdtempSync(join(tmpdir(), 'packs-'));
  const only = ['bible/osnb', 'study/nb', 'study/nn', 'search/nb', 'references/nb', 'media/all'];
  let index: PackIndex;
  // The suite is off the network (test/preload.ts), so the two public indexes are served here.
  const server = startServer({ fetch: (request) => Response.json(new URL(request.url).pathname.startsWith('/music') ? MUSIC : VIDEO) });
  const before = { MUSIC_INDEX_URL: process.env.MUSIC_INDEX_URL, VIDEO_INDEX_URL: process.env.VIDEO_INDEX_URL };
  const forget = () => Promise.all([resetSongIndex(), resetFilmIndex()]);
  beforeAll(async () => {
    process.env.MUSIC_INDEX_URL = new URL('/music/index.json', server.url).href;
    process.env.VIDEO_INDEX_URL = new URL('/video/index.json', server.url).href;
    await forget();
    index = await buildPacks(out, only);
  });
  afterAll(async () => {
    for (const [name, value] of Object.entries(before)) if (value === undefined) delete process.env[name]; else process.env[name] = value;
    await forget();
    await server.stop(true);
    rmSync(out, { recursive: true, force: true });
  });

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
    // Who has a role is the same in every language, whatever the word for it is there (#542).
    expect(link('roles', 'konge')).toContain('david');
    expect(link('roles', 'gruppe')).toContain('filisterne');
    const days = (study.query("SELECT value FROM person_links WHERE kind = 'days'").all() as { value: string }[]).map((r) => JSON.parse(r.value) as { people: string[]; books: Record<string, number> });
    expect(days.length).toBeGreaterThan(30);
    expect(days.filter((d) => !d.people.length || !Object.keys(d.books).length)).toEqual([]);
    // Which day of the church year a reading is, and the colour of the day.
    const colours = (study.query('SELECT content FROM days').all() as { content: string }[]).map((r) => JSON.parse(r.content).colour as string | undefined);
    expect(colours.filter(Boolean).length).toBeGreaterThan(20);
    const read = (study.query('SELECT day, COUNT(*) AS n FROM reading_days d JOIN reading_texts t ON t.id = d.reading_text_id GROUP BY day').all() as { day: string; n: number }[]);
    const ids = new Set((study.query('SELECT id FROM days').all() as { id: string }[]).map((r) => r.id));
    expect(read.length).toBeGreaterThan(20);
    expect(read.filter((r) => !ids.has(r.day))).toEqual([]);
    const references = await open('references/nb');
    expect(references.query('SELECT * FROM reference WHERE verse = 43003016').all().length).toBeGreaterThan(0);
  });

  test('what everything is called in the other languages is there', async () => {
    const study = await open('study/nb');
    const named = (kind: string, name: string) => (study.query('SELECT a.id FROM also_called a, json_each(a.elsewhere) n WHERE a.kind = ? AND n.value = ?').all(kind, name) as { id: string }[]).map((r) => r.id);
    expect(named('persons', 'john the baptist')).toEqual(['johannes-doperen']);
    expect(named('themes', 'forgiveness')).toEqual(['tilgivelse']);
    expect(named('persons', 'the king')).toEqual([]);
    const own = (id: string) => JSON.parse((study.query("SELECT own FROM also_called WHERE kind = 'persons' AND id = ?").get(id) as { own: string }).own) as string[];
    expect(own('peter')).toContain('Kefas');
    expect(own('david').map((n) => n.toLowerCase())).not.toContain('kongen');
    const kinds = study.query('SELECT DISTINCT kind FROM also_called ORDER BY kind').values().flat();
    expect(kinds).toEqual([...NAMED_TABLES].sort());
    const words = JSON.parse(((await open('search/nb')).query('SELECT json FROM words').get() as { json: string }).json) as { passages: { book: number; chapter: number; also: string[] }[] };
    expect(words.passages.find((p) => p.also.includes('The prodigal son'))).toMatchObject({ book: 42, chapter: 15 });
  });

  test('there is a page about every edition, also those not fetched', async () => {
    const rows = (await open('study/nb')).query('SELECT id, content FROM editions').all() as { id: string; content: string }[];
    const editions = new Map(rows.map((r) => [r.id, JSON.parse(r.content)]));
    expect([...editions.values()].filter((e) => !e.name || !e.language || !e.verses || !e.sources)).toEqual([]);
    const osnb = editions.get('osnb');
    expect([osnb.method, osnb.from, osnb.nt, osnb.license.credits.length, osnb.license.statement]).toEqual([['ai_assisted'], ['hbo', 'grc'], ['sblgnt'], 2, undefined]);
    expect(Object.keys(osnb.notes[0]).sort()).toEqual([...LOCALES].sort());
    expect(editions.get('kjv').license.statement).toContain('Public Domain');
  });

  test('each event in a life has the picture it has on the site (#547)', async () => {
    for (const language of ['nb', 'nn']) {
      const db = await open(`study/${language}`);
      const rows = new Map(Map.groupBy(db.query('SELECT person, event, picture FROM life_pictures').values() as [string, number, string][], ([person]) => person));
      expect(rows.size).toBeGreaterThan(1000);
      for (const id of ['moses', 'jesus', 'rut']) {
        const { keyEvents } = JSON.parse((db.query('SELECT content FROM persons WHERE name = ?').values(id) as [[string]])[0]![0]);
        const site = await lifePictures(id, keyEvents);
        expect(rows.get(id)!.map(([, event, picture]) => [event, picture])).toEqual(site.flatMap((p, i) => (p ? [[i, `${p.kind}/${p.id}`]] : [])));
      }
      const unknown = [...rows.values()].flat().filter(([, , picture]) => { const [kind, id] = picture.split('/') as [SceneKind, string]; return !scenePicture(kind, id); });
      expect(unknown).toEqual([]);
    }
  });

  test('«How are you?» is there word for word, and only in the languages that have it (#532)', async () => {
    const rows = (await open('study/nb')).query('SELECT kind, key, value FROM how_are_you ORDER BY rowid').values() as string[][];
    const { words, talk, skies, answers } = (await howAreYouTexts('nb'))!;
    // As lists, because the order is part of it.
    expect(rows.map(([kind, key, value]) => [kind, key, JSON.parse(value!)])).toEqual([
      ['words', '', words], ['talk', '', talk],
      ...Object.entries(skies).map(([id, sky]) => ['sky', id, sky]),
      ...Object.entries(answers).map(([id, answer]) => ['answer', id, answer]),
    ]);
    const other = await open('study/nn');
    expect(other.query("SELECT name FROM sqlite_master WHERE name = 'how_are_you'").all()).toEqual([]);
  });

  test('songs and films: where they belong, and only what a row needs', async () => {
    const db = await open('media/all');
    const all = (sql: string) => db.query(sql).values() as unknown[][];
    expect(all('SELECT * FROM song')).toEqual([
      [1, 'bible/so-loved', 'So Loved', '["ballad"]', '3:21', new URL('/music/bible/so-loved.mp3', server.url).href],
      [2, 'bible/shepherd', 'Shepherd', '[]', null, new URL('/music/bible/shepherd.mp3', server.url).href],
    ]);
    // Without verses it is the whole chapter, and one verse is from itself to itself.
    expect(all('SELECT * FROM song_place')).toEqual([[43, 3, 16, 17, 1], [43, 1, 14, 14, 1], [19, 23, null, null, 2]]);
    // An old address is written as the one bibel has today, once.
    const [old, today] = Object.entries(PERSON_ID_ALIASES)[0]!;
    expect(MUSIC.songs[0]!.tags.persons!.map((p) => p.slug)).toEqual(['jesus', old, today]);
    expect(all('SELECT * FROM song_tag')).toEqual([['themes', 'nade', 1], ['persons', 'jesus', 1], ['persons', today, 1]]);
    expect(all('SELECT id, page FROM film')).toEqual([[1, 'skapelsen']]);
    expect(JSON.parse(all('SELECT languages FROM film')[0]![0] as string)).toEqual({
      nb: { title: 'Skapelsen', ref: '1 Mosebok 1,1–2,3', minutes: 6, poster: new URL('/video/skapelsen/nb.jpg', server.url).href, game: true },
    });
    expect(all('SELECT * FROM film_span')).toEqual([[1, 1001001, 1002003, 1]]);
  });

  test('without the two indexes the build stops, and the list stands', async () => {
    const url = process.env.MUSIC_INDEX_URL;
    try {
      process.env.MUSIC_INDEX_URL = '';
      await expect(buildPacks(out, ['media/all'])).rejects.toThrow('songs could not be read');
      expect(await Bun.file(join(out, 'index.json')).json()).toEqual(index);
    } finally {
      process.env.MUSIC_INDEX_URL = url;
    }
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
