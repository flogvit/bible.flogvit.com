// Writes the content packs of the native apps (#406) from the database.
//
//   bun scripts/build-packs.ts --out <dir> [--only bible/osnb,study/nb]
//
// One SQLite file per part, gzipped, with the version in its name, and
// `index.json` last: whoever reads the list finds every file it names. A part
// that is there already is not written again. Old files are left, because an app
// can be in the middle of fetching one.

import { Database } from 'bun:sqlite';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { languageEdition, type BibleEditionLicense, type BibleEditionMeta, type VerseRef } from '../src/lib/bible.ts';
import { commentaryPoints, ownWordsLanguage, shapeCommentary } from '../src/lib/commentary.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { OWN_EDITIONS } from '../src/lib/editions.ts';
import { filmIndex, resetFilmIndex } from '../src/lib/films.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { contentLanguageChain } from '../src/lib/lang.ts';
import type { SearchWords } from '../src/lib/search-words.ts';
import { howAreYouKey } from '../src/lib/how-are-you-key.ts';
import { COMMON_ALIAS, NAMED_TABLES, namesElsewhere, personRows } from '../src/lib/study-lists.ts';
import { PACK_FORMAT, STUDY_TABLES, completeLanguages, studyLanguages, verseKey, type Pack, type PackIndex, type PackPart } from '../src/lib/packs.ts';
import { REFERENCE_SOURCE, withSourceReferences, type ReferenceKey } from '../src/lib/references.ts';
import { churchYearForPacks, dayBook } from '../src/lib/church-year.ts';
import dayCasts from '../src/lib/day-casts.json' with { type: 'json' };
import { lifePictures } from '../src/lib/life-pictures.ts';
import { LINK_KINDS, personLinksKey } from '../src/lib/person-links.ts';
import { canonicalSlug, resetSongIndex, songIndex, type SongTagKind } from '../src/lib/songs.ts';
import { searchFold } from '../src/lib/search-fold.ts';
import themeCasts from '../src/lib/theme-casts.json' with { type: 'json' };

type Value = string | number | null;
interface Table {
  name: string;
  /** Column definitions, as SQLite wants them. */
  columns: string[];
  rows: Value[][];
  index?: string;
  /** Full-text index over this column, by the first one. */
  search?: number;
}

const sha = (data: string | Uint8Array) => createHash('sha256').update(data).digest('hex');

/** The content's own version: the rows, not the bytes SQLite happens to write. */
function versionOf(tables: Table[]): string {
  const hash = createHash('sha256').update(`format ${PACK_FORMAT}\n`);
  for (const t of tables) {
    hash.update(JSON.stringify([t.name, t.columns, t.index, t.search]));
    for (const row of t.rows) hash.update(JSON.stringify(row));
  }
  return hash.digest('hex').slice(0, 12);
}

function sqliteFile(tables: Table[]): Uint8Array {
  const db = new Database(':memory:');
  db.run('PRAGMA page_size = 4096');
  db.run(`PRAGMA user_version = ${PACK_FORMAT}`);
  db.transaction(() => {
    for (const t of tables) {
      db.run(`CREATE TABLE ${t.name} (${t.columns.join(', ')})`);
      const insert = db.prepare(`INSERT INTO ${t.name} VALUES (${t.columns.map(() => '?').join(', ')})`);
      for (const row of t.rows) insert.run(...row);
      if (t.index) db.run(`CREATE INDEX ix_${t.name} ON ${t.name} (${t.index})`);
      if (t.search !== undefined) {
        db.run(`CREATE VIRTUAL TABLE ${t.name}_search USING fts5(text, content='', columnsize=0, tokenize="unicode61 remove_diacritics 0 categories 'L* M* N* Co'")`);
        const add = db.prepare(`INSERT INTO ${t.name}_search (rowid, text) VALUES (?, ?)`);
        for (const row of t.rows) add.run(row[0]!, searchFold(String(row[t.search] ?? '')));
        db.run(`INSERT INTO ${t.name}_search (${t.name}_search) VALUES ('optimize')`);
      }
    }
  })();
  db.run('VACUUM');
  const bytes = db.serialize();
  db.close();
  return bytes;
}

/** Writes a file so that nobody sees half of it. */
async function put(path: string, data: string | Uint8Array) {
  mkdirSync(dirname(path), { recursive: true });
  await Bun.write(`${path}.part`, data);
  renameSync(`${path}.part`, path);
}

async function writePart(out: string, id: string, tables: Table[], book?: number): Promise<PackPart> {
  const version = versionOf(tables);
  const path = `${id}${book ? `/${book}` : ''}-${version}.sqlite.gz`;
  const file = join(out, path);
  let packed: Uint8Array;
  if (existsSync(file)) packed = await Bun.file(file).bytes();
  else {
    packed = Bun.gzipSync(sqliteFile(tables) as Uint8Array<ArrayBuffer>, { level: 9 });
    await put(file, packed);
  }
  // The last four bytes of a gzip file are the size of what is in it.
  const size = new DataView(packed.buffer, packed.byteOffset + packed.length - 4, 4).getUint32(0, true);
  const counts = Object.fromEntries(tables.filter((t) => t.rows.length).map((t) => [t.name, t.rows.length]));
  return { ...(book ? { book } : {}), version, path, bytes: packed.length, size, sha256: sha(packed), counts };
}

const query = async <T>(sql: string, params: Value[] = []) => [...((await getSql().unsafe(sql, params)) as unknown as T[])];

/** JSON as it is stored, without the spaces it was written with; other text as it is. */
function compact(value: unknown): Value {
  if (typeof value !== 'string') return value === undefined ? null : typeof value === 'bigint' ? Number(value) : (value as Value);
  if (!/^\s*[[{]/.test(value)) return value;
  try {
    return JSON.stringify(JSON.parse(value));
  } catch {
    return value;
  }
}

const column = (name: string) => (/^(number|year|days|book_id|chapter|verse|sort_order|.*_(book_id|chapter|start|end))$/.test(name) ? `${name} INTEGER` : `${name}`);

async function editionPacks(out: string, wanted: (id: string) => boolean): Promise<Pack[]> {
  const editions = await query<Record<string, string | null>>(`
    SELECT id, name_native, name_en, abbreviation, lang_iso639_1, script, direction, philosophy, testament, license_name, license_spdx, license
    FROM bible_editions ORDER BY id`);
  const packs: Pack[] = [];
  for (const e of editions) {
    const id = `bible/${e.id}`;
    if (!wanted(id)) continue;
    const verses = await query<{ book_id: number; chapter: number; verse: number; text: string; versions: string | null; footnotes: string | null; strongs: string | null }>(
      `SELECT book_id, chapter, verse, text, versions, footnotes, strongs FROM verses FORCE INDEX (idx_verses_bible) WHERE bible = ?`, [e.id!]);
    if (!verses.length) continue;
    const rows = verses
      .map((v): Value[] => [verseKey(v.book_id, v.chapter, v.verse), v.text, compact(v.versions), compact(v.footnotes), compact(v.strongs)])
      .sort((a, b) => Number(a[0]) - Number(b[0]));
    const part = await writePart(out, id, [
      { name: 'verse', columns: ['id INTEGER PRIMARY KEY', 'text TEXT NOT NULL', 'versions', 'footnotes', 'strongs'], rows, search: 1 },
    ]);
    // Who the licence asks to be credited: the apps name them where the translation is fetched.
    const { credits } = JSON.parse(e.license || '{}') as BibleEditionLicense;
    packs.push({
      id, kind: 'bible', language: e.lang_iso639_1 ?? 'und', title: e.name_native!, parts: [part],
      about: {
        nameEn: e.name_en, abbreviation: e.abbreviation, script: e.script, direction: e.direction, source: e.philosophy === 'source_text',
        testament: e.testament, license: e.license_name, licenseId: e.license_spdx, credits: credits?.length ? credits : null,
      },
    });
  }
  return packs;
}

/**
 * Who belongs together (#409): the family, who is in a chapter, a story, an
 * event, a theme and a church day. The pictures themselves are in the app.
 */
async function personLinks(tables: Table[]): Promise<Table> {
  const table: Table = { name: 'person_links', columns: ['kind', 'key', 'value'], rows: [], index: 'kind, key' };
  const rowsOf = (name: string) => tables.find((t) => t.name === name)!.rows;
  if (!rowsOf('persons').length) return table;
  const add = (kind: string, of: Record<string, unknown>) => {
    for (const key of Object.keys(of).sort()) table.rows.push([kind, key, JSON.stringify(of[key])]);
  };
  for (const kind of LINK_KINDS) {
    const [row] = await query<{ value: string }>('SELECT value FROM db_meta WHERE `key` = ?', [personLinksKey(kind)]);
    if (!row) throw new Error(`${personLinksKey(kind)} is not in the base: bun scripts/init-db.ts`);
    add(kind, JSON.parse(row.value));
  }
  add('themes', themeCasts);
  // The words for a role are another in every language; who has it is not (#542).
  const roles: Record<string, string[]> = {};
  for (const person of await personRows()) for (const role of person.roles) (roles[role] ??= []).push(person.id);
  add('roles', roles);
  // The colour behind a day follows the season, so it can differ from year to year.
  add('days', Object.fromEntries(rowsOf('days').map(([id, , content]) => {
    const day = JSON.parse(String(content)) as { dates?: Record<string, string> };
    const books = Object.values(day.dates ?? {}).map((date) => [date, dayBook({ date, day } as unknown as Parameters<typeof dayBook>[0])]);
    return [id, { people: (dayCasts as Record<string, string[]>)[String(id)] ?? [], books: Object.fromEntries(books) }];
  })));
  return table;
}

/** The picture of each event in a life (#547), by its place in `keyEvents`. No row where the site has none either. */
async function lifePictureTable(tables: Table[]): Promise<Table> {
  const rows: Value[][] = [];
  for (const [id, content] of tables.find((t) => t.name === 'persons')!.rows) {
    const { keyEvents = [] } = JSON.parse(String(content)) as { keyEvents?: { verses: VerseRef[] }[] };
    (await lifePictures(String(id), keyEvents)).forEach((picture, event) => {
      if (picture) rows.push([id!, event, `${picture.kind}/${picture.id}`]);
    });
  }
  return { name: 'life_pictures', columns: ['person', 'event INTEGER', 'picture'], rows, index: 'person' };
}

/** What a thing is called beside its title: `own` in the language of the pack, `elsewhere` in the others, because a name is found in every language (#463). */
async function alsoCalled(tables: Table[], language: string): Promise<Table> {
  const rows: Value[][] = [];
  const people = tables.find((t) => t.name === 'persons')!.rows;
  const aliases = new Map(people.map(([id, content]) => [id, ((JSON.parse(String(content)) as { aliases?: string[] }).aliases ?? []).filter((name) => !COMMON_ALIAS.test(name))]));
  for (const kind of NAMED_TABLES) {
    const namesOf = await namesElsewhere(kind, language);
    for (const [id] of tables.find((t) => t.name === kind)!.rows) {
      const elsewhere = namesOf(id as string | number).toSorted();
      const own = (kind === 'persons' ? aliases.get(id) : undefined) ?? [];
      if (own.length || elsewhere.length) rows.push([kind, String(id), JSON.stringify(own), JSON.stringify(elsewhere)]);
    }
  }
  return { name: 'also_called', columns: ['kind', 'id', 'own', 'elsewhere'], rows, index: 'kind' };
}

/** The dates as the lectionary has them, the liturgical colour of each day, and which day of the year a reading is. */
async function churchYear(tables: Table[], language: string) {
  const rowsOf = (name: string) => tables.find((t) => t.name === name)!.rows;
  const { days, dayOf } = await churchYearForPacks(language);
  const content = STUDY_TABLES.days!.columns.indexOf('content');
  for (const row of rowsOf('days')) {
    const { dates, colour } = days.get(String(row[0]))!;
    row[content] = JSON.stringify({ ...JSON.parse(String(row[content])), dates: Object.fromEntries(dates.map((date) => [date.slice(0, 4), date])), colour });
  }
  const name = STUDY_TABLES.reading_texts!.columns.indexOf('name');
  const rows = rowsOf('reading_texts').flatMap((row): Value[][] => {
    const day = dayOf(String(row[name]));
    return day ? [[row[0]!, day]] : [];
  });
  tables.push({ name: 'reading_days', columns: ['reading_text_id INTEGER PRIMARY KEY', 'day'], rows });
}

/** What an app's page about each edition says, for all of them: a reader wants to know before fetching one. The notes are in every language that has them. */
export async function editionFacts(): Promise<Table> {
  const editions = await query<Record<string, string | number | null>>('SELECT * FROM bible_editions ORDER BY id');
  const names = new Map(editions.map((e) => [e.id, e.name_native]));
  const rows = editions.map((e): Value[] => {
    const meta = JSON.parse(String(e.meta || '{}')) as BibleEditionMeta;
    const licence = JSON.parse(String(e.license || 'null')) as BibleEditionLicense | null;
    const from = meta.derived_from?.translation;
    const facts = {
      name: e.name_native, nameEn: e.name_en, isOurs: (OWN_EDITIONS as readonly string[]).includes(String(e.id)) || undefined, abbreviation: e.abbreviation, language: e.lang_iso639_1 || e.lang_iso639_3, script: e.script, rightToLeft: e.direction === 'rtl' || undefined,
      philosophy: e.philosophy, tradition: e.tradition, body: e.body, publisher: meta.publisher, translators: meta.translators, published: e.year_published, revised: meta.year?.revised,
      method: meta.work?.method, from: meta.work?.source_languages, ot: meta.textual_basis?.ot, nt: meta.textual_basis?.nt,
      basedOn: from && { id: from, name: names.get(from) ?? from, isRevision: meta.derived_from!.relation === 'revision_of' }, homepage: meta.links?.homepage,
      testament: e.testament, books: e.books, chapters: e.chapters, verses: e.verses, deuterocanonical: meta.coverage?.deuterocanonical ?? false, strongs: meta.features?.strongs || undefined,
      notes: (meta.legacy ?? []).flatMap(({ text }) => (text ? [typeof text === 'string' ? { en: text } : Object.fromEntries(LOCALES.flatMap((l) => (text[l] ? [[l, text[l]]] : [])))] : [])),
      // Our own note where there are credits; else the publisher's notice, which stands.
      license: licence && {
        name: licence.license, spdx: licence.spdx, attribution: licence.attribution_required ?? false, noncommercial: licence.noncommercial ?? false,
        credits: licence.credits?.length ? licence.credits : undefined, statement: licence.credits?.length ? undefined : licence.statement,
      },
      sources: meta.provenance && { method: meta.provenance.method, updated: meta.provenance.generated, urls: (meta.provenance.sources ?? []).flatMap((s) => (s.url ? [s.url] : [])) },
    };
    return [String(e.id), JSON.stringify(facts, (_, v) => v ?? undefined)];
  });
  return { name: 'editions', columns: ['id TEXT PRIMARY KEY', 'content'], rows };
}

/** The page «How are you?», in the languages that have it (#532). A row for
 *  each sky and answer: their order is the page's, and a JSON object loses it in the apps. */
async function howAreYou(language: string): Promise<Table[]> {
  const [row] = await query<{ value: string }>('SELECT value FROM db_meta WHERE `key` = ?', [howAreYouKey(language)]);
  if (!row) return [];
  const { words, talk, skies, answers, ...rest } = JSON.parse(row.value) as Record<'words' | 'talk' | 'skies' | 'answers', Record<string, unknown>>;
  if (Object.keys(rest).length) throw new Error(`${howAreYouKey(language)} has something the apps do not get: ${Object.keys(rest)}`);
  const each = (kind: string, all: Record<string, unknown>) => Object.entries(all).map(([key, value]) => [kind, key, JSON.stringify(value)]);
  return [{ name: 'how_are_you', columns: ['kind', 'key', 'value'], rows: [['words', '', JSON.stringify(words)], ['talk', '', JSON.stringify(talk)], ...each('sky', skies), ...each('answer', answers)] }];
}

async function studyPack(out: string, language: string): Promise<Pack | null> {
  const tables: Table[] = [];
  for (const [name, { columns, order, index }] of Object.entries(STUDY_TABLES)) {
    const rows = await query<Record<string, unknown>>(`SELECT ${columns.map((c) => `\`${c}\``).join(', ')} FROM ${name} WHERE language = ? ORDER BY ${order}`, [language]);
    tables.push({ name, columns: columns.map(column), rows: rows.map((r) => columns.map((c) => compact(r[c]))), index });
  }
  // The database's own row numbers change with every import, so the readings of a day are numbered here.
  const texts = tables.find((t) => t.name === 'reading_texts')!;
  const number = new Map(texts.rows.map((r, i) => [r[0], i + 1]));
  const fields = ['title', 'display_ref', 'book_id', 'chapter', 'verse_start', 'verse_end', 'part_start', 'part_end', 'sort_order', 'slot_index', 'option_index', 'part_index'];
  const refs = await query<Record<string, Value>>(`
    SELECT r.reading_text_id, ${fields.map((f) => `r.${f}`).join(', ')} FROM reading_text_refs r
    JOIN reading_texts t ON t.id = r.reading_text_id WHERE t.language = ?
    ORDER BY t.date, t.id, r.sort_order, r.slot_index, r.option_index, r.part_index, r.id`, [language]);
  tables.push({ name: 'reading_text_refs', columns: ['reading_text_id INTEGER', ...fields.map(column)], rows: refs.map((r) => [number.get(r.reading_text_id!)!, ...fields.map((f) => r[f] ?? null)]), index: 'reading_text_id' });
  for (const row of texts.rows) row[0] = number.get(row[0]!)!;
  if (!tables.some((t) => t.rows.length)) return null;
  await churchYear(tables, language);
  tables.push(await editionFacts());
  tables.push(await personLinks(tables));
  tables.push(await lifePictureTable(tables));
  tables.push(await alsoCalled(tables, language));
  tables.push(...(await howAreYou(language)));
  return { id: `study/${language}`, kind: 'study', language, parts: [await writePart(out, `study/${language}`, tables)] };
}

async function referencePack(out: string, language: string): Promise<Pack | null> {
  const read = (from: string) => query<ReferenceKey & { to_verse_end: number; description: string | null }>(`
    SELECT from_book_id, from_chapter, from_verse, to_book_id, to_chapter, to_verse_start, to_verse_end, description
    FROM references_ WHERE language = ? ORDER BY from_book_id, from_chapter, from_verse, id`, [from]);
  const own = await read(language);
  if (!own.length) return null;
  // The app reads the references of a verse in the order they lie here.
  const refs = language === REFERENCE_SOURCE ? own : withSourceReferences(own, await read(REFERENCE_SOURCE));
  const rows = refs.map((r): Value[] => [verseKey(r.from_book_id, r.from_chapter, r.from_verse), verseKey(r.to_book_id, r.to_chapter, r.to_verse_start), r.to_verse_end, r.description]);
  const part = await writePart(out, `references/${language}`, [
    { name: 'reference', columns: ['verse INTEGER', 'target INTEGER', 'verse_end INTEGER', 'description'], rows, index: 'verse' },
  ]);
  return { id: `references/${language}`, kind: 'references', language, parts: [part] };
}

const COMMENTARY_COLUMNS = ['source_chapter', 'section_no', 'source_from', 'source_to', 'osnb_chapter_from', 'osnb_verse_from', 'osnb_chapter_to', 'osnb_verse_to', 'paragraphs', 'models'] as const;
type CommentaryColumns = Record<(typeof COMMENTARY_COLUMNS)[number], unknown>;

/** One book of a commentary as the reader sees it on the site: without the quoted verses, the introductions apart, a numbered point a paragraph. */
export function commentaryRows(rows: CommentaryColumns[], source: CommentaryColumns[]): Value[][] {
  const list = (v: unknown) => (typeof v === 'string' ? JSON.parse(v) : v ?? null) as string[] | null;
  const key = (r: CommentaryColumns) => `${r.source_chapter}:${r.section_no}`;
  const original = new Map(source.map((r) => [key(r), list(r.paragraphs)]));
  const raw = rows.map((r) => ({
    sourceChapter: Number(r.source_chapter), sectionNo: Number(r.section_no),
    from: { chapter: Number(r.osnb_chapter_from), verse: Number(r.osnb_verse_from) }, to: { chapter: Number(r.osnb_chapter_to), verse: Number(r.osnb_verse_to) },
    paragraphs: list(r.paragraphs) ?? [], sourceParagraphs: rows === source ? null : original.get(key(r)) ?? null, models: list(r.models),
  }));
  const verses = new Map(rows.map((r) => [key(r), [Number(r.source_from), Number(r.source_to)]]));
  const { bookIntro, sections } = shapeCommentary(raw);
  return [bookIntro, ...sections].flatMap((s) => {
    if (!s) return [];
    const [from, to] = s.from.verse === 0 ? [0, 0] : verses.get(`${s.sourceChapter}:${s.sectionNo}`)!;
    return [[s.sourceChapter, s.sectionNo, from!, to!, s.from.chapter, s.from.verse, s.to.chapter, s.to.verse, JSON.stringify(s.paragraphs.flatMap(commentaryPoints)), s.models?.length ? JSON.stringify(s.models) : null]];
  });
}

async function commentaryPacks(out: string, wanted: (id: string) => boolean): Promise<Pack[]> {
  const packs: Pack[] = [];
  const works = await query<Record<string, string>>('SELECT id, title, author, written, source_language, license, url FROM commentary_works ORDER BY id');
  for (const w of works) {
    const books = await query<{ language: string; book_id: number }>('SELECT DISTINCT language, book_id FROM commentary_sections WHERE work = ? ORDER BY language, book_id', [w.id!]);
    const ownWords = ownWordsLanguage(w.source_language!);
    const inOwnWords = new Set(books.filter((b) => b.language === ownWords).map((b) => b.book_id));
    for (const [language, own] of Map.groupBy(books, (b) => b.language)) {
      if (language === ownWords) continue; // the apps have one text a language: today's words (#530)
      const id = `commentary/${w.id}/${language}`;
      if (!wanted(id)) continue;
      const parts: PackPart[] = [];
      for (const { book_id } of own) {
        const sections = (l: string) => query<CommentaryColumns>(
          `SELECT ${COMMENTARY_COLUMNS.join(', ')} FROM commentary_sections WHERE work = ? AND book_id = ? AND language = ? ORDER BY source_chapter, section_no`, [w.id!, book_id, l]);
        const rows = await sections(language);
        const source = inOwnWords.has(book_id) ? await sections(ownWords) : language === w.source_language ? rows : await sections(w.source_language!);
        parts.push(await writePart(out, id, [
          { name: 'section', columns: COMMENTARY_COLUMNS.map((c) => (/^(paragraphs|models)$/.test(c) ? c : `${c} INTEGER`)), rows: commentaryRows(rows, source), index: 'osnb_chapter_from, osnb_chapter_to' },
        ], book_id));
      }
      packs.push({ id, kind: 'commentary', language, title: w.title, about: { work: w.id, author: w.author, written: w.written, sourceLanguage: w.source_language, license: w.license, url: w.url }, parts });
    }
  }
  return packs;
}

/** `sblgnt-nb` and `tanach-nb` are the two halves of one pack: the words of the original, explained in Norwegian. */
async function wordPacks(out: string, wanted: (id: string) => boolean): Promise<Pack[]> {
  const sources = await query<{ bible: string }>('SELECT DISTINCT bible FROM word4word ORDER BY bible');
  const packs: Pack[] = [];
  for (const [language, own] of Map.groupBy(sources, (s) => s.bible.slice(s.bible.lastIndexOf('-') + 1))) {
    const id = `words/${language}`;
    if (!wanted(id)) continue;
    const parts: PackPart[] = [];
    for (let book = 1; book <= 66; book++) {
      const rows = await query<Record<string, Value>>(`
        SELECT chapter, verse, word_index, word, original, pronunciation, explanation FROM word4word
        WHERE book_id = ? AND bible IN (${own.map(() => '?').join(', ')}) ORDER BY chapter, verse, word_index, bible`, [book, ...own.map((s) => s.bible)]);
      if (!rows.length) continue;
      parts.push(await writePart(out, id, [{
        name: 'word', columns: ['verse INTEGER', 'word_index INTEGER', 'word', 'original', 'pronunciation', 'explanation'], index: 'verse',
        // The original is the word itself nearly everywhere: written only where it differs.
        rows: rows.map((r) => [verseKey(book, Number(r.chapter), Number(r.verse)), r.word_index!, r.word!, r.original === r.word ? null : r.original!, r.pronunciation!, r.explanation!]),
      }], book));
    }
    packs.push({ id, kind: 'words', language, parts });
  }
  return packs;
}

async function searchPacks(out: string, wanted: (id: string) => boolean): Promise<Pack[]> {
  const rows = await query<{ key: string; value: string }>("SELECT `key`, value FROM db_meta WHERE `key` LIKE 'search\\_words/%' ORDER BY `key`");
  const packs: Pack[] = [];
  const all = rows.map(({ key, value }) => ({ language: key.slice(key.indexOf('/') + 1), words: JSON.parse(value) as SearchWords }));
  for (const { language, words } of all) {
    if (!wanted(`search/${language}`)) continue;
    // `also`: what the passage is called in the other languages (#465).
    const passages = words.passages.map((p) => {
      const same = all.flatMap(({ words: { passages: other } }) => (other === words.passages ? [] : other.filter((o) => o.book === p.book && o.chapter === p.chapter && o.from === p.from && o.to === p.to)));
      return { ...p, also: [...new Set(same.flatMap((o) => o.names))].filter((n) => !p.names.includes(n)).sort() };
    });
    packs.push({ id: `search/${language}`, kind: 'search', language, parts: [await writePart(out, `search/${language}`, [{ name: 'words', columns: ['json'], rows: [[JSON.stringify({ ...words, passages })]] }])] });
  }
  return packs;
}

/**
 * The songs of FLOGVIT.music (#188) and the films and games (#402), as the site
 * shows them: only what a row needs. The files themselves are played from the net.
 */
async function mediaPack(out: string): Promise<Pack> {
  // A page gives up on an index quickly, because it can do without; a build cannot.
  const read = async <T>(get: () => Promise<T | null>, reset: () => Promise<void>) => {
    for (let i = 0; i < 4; i++) {
      const index = await get();
      if (index) return index;
      await reset();
    }
    return null;
  };
  const [music, video] = [await read(songIndex, resetSongIndex), await read(filmIndex, resetFilmIndex)];
  // A list without them would take the songs and films from every reader.
  if (!music?.songs.length || !video?.films.length) throw new Error(`The ${music?.songs.length ? 'films' : 'songs'} could not be read from media.flogvit.com: nothing is written`);
  const places: Value[][] = [];
  const tags: Value[][] = [];
  const songs = music.songs.map((s, i): Value[] => {
    const id = i + 1;
    for (const p of s.references) places.push([p.bookId, p.chapter, p.verseStart ?? null, p.verseEnd ?? p.verseStart ?? null, id]);
    for (const [kind, own] of Object.entries(s.tags)) {
      for (const slug of new Set(own.map((n) => canonicalSlug(kind as SongTagKind, n.slug)))) tags.push([kind, slug, id]);
    }
    return [id, `${s.collection}/${s.id}`, s.title, JSON.stringify(s.style), s.music?.duration ?? null, s.audio];
  });
  const spans: Value[][] = [];
  const films = video.films.map((f, i): Value[] => {
    for (const s of f.spans) spans.push([f.bookId, verseKey(f.bookId, s.startChapter, s.startVerse), verseKey(f.bookId, s.endChapter, s.endVerse), i + 1]);
    return [i + 1, f.id, JSON.stringify(f.languages)];
  });
  const part = await writePart(out, 'media/all', [
    { name: 'song', columns: ['id INTEGER PRIMARY KEY', 'page', 'title', 'style', 'duration', 'audio'], rows: songs },
    { name: 'song_place', columns: ['book_id INTEGER', 'chapter INTEGER', 'verse_start INTEGER', 'verse_end INTEGER', 'song INTEGER'], rows: places, index: 'book_id, chapter' },
    { name: 'song_tag', columns: ['kind', 'slug', 'song INTEGER'], rows: tags, index: 'kind, slug' },
    { name: 'film', columns: ['id INTEGER PRIMARY KEY', 'page', 'languages'], rows: films },
    { name: 'film_span', columns: ['book_id INTEGER', 'verse_from INTEGER', 'verse_to INTEGER', 'film INTEGER'], rows: spans, index: 'book_id' },
  ]);
  return { id: 'media/all', kind: 'media', language: 'mul', parts: [part] };
}

export async function buildPacks(out: string, only?: string[]): Promise<PackIndex> {
  const wanted = (id: string) => !only || only.includes(id);
  for (const table of ['works', 'work_verse_refs']) {
    const [row] = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
    if (Number(row!.n)) throw new Error(`${table} has rows now, and no pack holds them: put it in src/lib/packs.ts`);
  }
  const has = async (table: string) => new Set((await query<{ language: string }>(`SELECT DISTINCT language FROM ${table}`)).map((r) => r.language));
  const tables = await Promise.all(Object.keys(STUDY_TABLES).map(has));
  const complete = completeLanguages(tables);
  const some = new Set(tables.flatMap((languages) => [...languages]));

  const packs = await editionPacks(out, wanted);
  for (const language of [...some].sort()) {
    const study = wanted(`study/${language}`) && (await studyPack(out, language));
    if (study) packs.push(study);
    const references = wanted(`references/${language}`) && (await referencePack(out, language));
    if (references) packs.push(references);
  }
  packs.push(...(await commentaryPacks(out, wanted)), ...(await wordPacks(out, wanted)), ...(await searchPacks(out, wanted)));
  if (wanted('media/all')) packs.push(await mediaPack(out));

  const languages: PackIndex['languages'] = {};
  for (const locale of LOCALES) languages[locale] = { edition: await languageEdition(locale), study: studyLanguages(contentLanguageChain(locale), complete, some) };
  const index: PackIndex = { format: PACK_FORMAT, languages, packs };
  await put(join(out, 'index.json'), JSON.stringify(index));
  return index;
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { out: { type: 'string' }, only: { type: 'string' } } });
  if (!values.out) {
    console.error('Usage: bun scripts/build-packs.ts --out <dir> [--only <pack>,<pack>]');
    process.exit(2);
  }
  const { packs } = await buildPacks(values.out, values.only?.split(','));
  const mb = (n: number) => `${(n / 1e6).toFixed(1)} MB`;
  for (const [kind, own] of Map.groupBy(packs, (p) => p.kind)) {
    console.log(`${kind}: ${own.length} packs, ${mb(own.flatMap((p) => p.parts).reduce((sum, part) => sum + part.bytes, 0))}`);
  }
  await closeSql();
}
