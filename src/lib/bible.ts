// Portert fra bibel (better-sqlite3) til Bun.sql mot MySQL.
// Alle DB-funksjoner er async; bok-metadata caches ved oppstart via initBooks()
// slik at bok-oppslag (getAllBooks/getBookById/...) forblir synkrone — de brukes
// synkront av reference-parser.ts.

import { getSql } from './db.ts';
import {
  BASE_CONTENT_LANGUAGE,
  DEFAULT_CONTENT_LANGUAGE,
  contentLanguageChain,
  currentContentLanguage,
} from './lang.ts';
import { REFERENCE_SOURCE, withSourceReferences, type ReferenceKey } from './references.ts';
import { bookAbbrByShort, bookNameByShort } from './books-data.ts';

import { toUrlSlug } from './url-utils.ts';
import { bookMentionTest, personChapterCandidates } from './blob-forfilter.ts';
import { currentChosenEdition } from './edition-choice.ts';
import { IMPORTED_BIBLES, NATIVE_NAMES, OWN_EDITIONS } from './editions.ts';
import type { StrongsWord } from './strongs.ts';
import { everyWordIn, wordIn } from './word-match.ts';
import { godInText } from './god-in-text.ts';

// --- Språk-scopet uthenting ---
//
// Alt derivert innhold ligger i basen med en `language`-kolonne (se schema.ts).
// Enhver spørring mot en slik tabell MÅ filtrere på språk — uten filter ville
// den plukket en tilfeldig rad blant språkene for samme nøkkel.
//
// Getterne tar derfor `lang` med gulvet som default, slik at kallere som ikke
// bryr seg om språk oppfører seg som før.

export { DEFAULT_CONTENT_LANGUAGE };

/**
 * Kjører en spørring for hvert språk i fallback-kjeden og returnerer det FØRSTE
 * som gir treff (lang.ts: forespurt → engelsk → norsk).
 *
 * Fallbacken er per SPØRRING, ikke per rad: mangler et innholdsslag språket helt,
 * får leseren hele settet på fallback-språket framfor en tom side. Innhold
 * genereres per type per språk, så delvis dekning inne i én type er forbigående.
 * For `lang = nb` er kjeden ett ledd, altså én spørring — som før.
 */
export async function inLanguage<T>(lang: string, run: (language: string) => Promise<T[]>): Promise<T[]> {
  const chain = contentLanguageChain(lang);
  for (const language of chain) {
    const rows = await run(language);
    if (rows.length > 0) return rows;
  }
  return [];
}

export interface Book {
  id: number;
  name: string;
  name_no: string;
  short_name: string;
  testament: string;
  chapters: number;
}

export type VersionType = 'error' | 'suggestion' | 'theological' | 'grammar';
export type VersionSeverity = 'critical' | 'major' | 'minor';

export interface VerseVersion {
  text: string;
  explanation: string;
  type?: VersionType;
  severity?: VersionSeverity;
}

export interface VerseFootnote {
  text: string;
  source?: string;
  /** The language of the note, where it is not the edition's own (#587). */
  lang?: string;
}

export interface Verse {
  id: number;
  book_id: number;
  chapter: number;
  verse: number;
  text: string;
  bible: string;
  versions?: VerseVersion[];
  footnotes?: VerseFootnote[];
  /** Strong's numbers per word (#202), for the editions that carry them. */
  strongs?: StrongsWord[];
}

export interface Word4Word {
  word_index: number;
  word: string;
  original: string | null;
  pronunciation: string | null;
  explanation: string | null;
}

export interface Reference {
  to_book_id: number;
  to_chapter: number;
  to_verse_start: number;
  to_verse_end: number;
  description: string | null;
  book_short_name?: string;
}

type ReferenceRow = Reference & ReferenceKey & { language: string };

// --- Bok-metadata (synkron cache) ---

let booksCache: Book[] | null = null;
let laster: Promise<void> | null = null;

/** Laster bok-metadata inn i minnet. Må kjøres ved oppstart før bok-oppslag. */
export async function initBooks(): Promise<void> {
  const sql = getSql();
  booksCache = await sql`SELECT * FROM books ORDER BY id` as Book[];
}

/**
 * Sørger for at bok-metadataen ER der, og prøver PÅ NYTT om oppstarten bommet
 * (#109).
 *
 * `initBooks()` kjøres én gang fra `index.ts`. Traff den et DB-avbrudd — og
 * instansen ligger på en delt node uten SLA, så det er forventet drift — sto
 * containeren igjen med tom cache for ALLTID: `requireBooks()` kaster
 * «initBooks() er ikke kjørt», som ikke er en forbindelsesfeil, så hver
 * personside, hver historieside, `/statistikk` og hele `/api/books` svarte
 * naken 500 i det uendelige mens basen forlengst var frisk igjen. Ingen 503,
 * ingen `Retry-After`, ingen loggrad etter den ene ved oppstart — bare en
 * container som måtte restartes av et menneske som skjønte hvorfor.
 *
 * Kalles fra middlewaren i `app.ts`, altså inne i forespørselens retry-budsjett
 * (#107): en blipp rides av, og et avbrudd forbi budsjettet blir 503 (#108).
 * Er cachen fylt, koster den ingenting — og alle som venter deler ÉN lasting,
 * så en tom cache ikke blir 6 samtidige spørringer i det øyeblikket basen så
 * vidt er tilbake.
 */
export function ensureBooks(): Promise<void> {
  if (booksCache) return Promise.resolve();
  if (!laster) {
    laster = initBooks().finally(() => {
      // Nulles uansett utfall: en lasting som feilet skal kunne prøves igjen av
      // neste forespørsel, ellers er permanensen bare flyttet hit.
      laster = null;
    });
  }
  return laster;
}

function requireBooks(): Book[] {
  if (!booksCache) throw new Error('initBooks() er ikke kjørt');
  return booksCache;
}

/**
 * Get URL slug for a book (ASCII-safe version of short_name)
 */
export function getBookUrlSlug(book: Book): string {
  return toUrlSlug(book.short_name);
}

export function getBookById(id: number): Book | undefined {
  return requireBooks().find(b => b.id === id);
}

export function getAllBooks(): Book[] {
  return requireBooks();
}

interface VerseRow {
  id: number;
  book_id: number;
  chapter: number;
  verse: number;
  text: string;
  bible: string;
  versions: string | null;
  footnotes: string | null;
  strongs: string | null;
}

// --- Gamle bibel-/mapping-ID-er ------------------------------------------
//
// `osnb2`/`osnn1` ble omdøpt til `osnb`/`osnn` i free-bible (2026-07-26). Basen
// migreres (se schema.ts), men de gamle ID-ene lever videre UTENFOR basen: i
// lagrede innstillinger (localStorage + synkede `settings`), i bokmerker og i
// delte lenker med `?bible=`/`?mapping=`. Derfor normaliseres alt som kommer
// utenfra — ellers får leseren tom tekst for en ID som ikke finnes lenger.
const LEGACY_BIBLE_IDS: Record<string, string> = { osnb2: 'osnb', osnn1: 'osnn' };

export function normalizeBibleId(id: string): string;
export function normalizeBibleId(id: string | undefined): string | undefined;
export function normalizeBibleId(id?: string): string | undefined {
  // `?bible=Bibel2026` is how people write it: the database finds the text either way, the
  // list of editions does not (#634). A reader's own edition (`user:<id>`) is left as it is.
  const ours = id === undefined || id.startsWith('user:') ? id : id.toLowerCase();
  return ours === undefined ? undefined : (LEGACY_BIBLE_IDS[ours] ?? ours);
}

/**
 * One chapter of one edition. The hint is there because MySQL otherwise intersects
 * two of the other indexes and reads every verse of the edition, 31 147 rows for
 * the 23 of Psalm 94 (#332): `uq_verses` leads straight to them.
 */
export const CHAPTER_VERSES_SQL =
  'SELECT /*+ INDEX(verses uq_verses) */ * FROM verses WHERE book_id = ? AND chapter = ? AND bible = ? ORDER BY verse';

/**
 * Versene i et kapittel. Utgaven er valgfri: uten den følger den språket
 * (#26) framfor et hardkodet `'osnb'`, som var grunnen til at
 * evangelieparallellene og profetiene siterte norsk tekst på engelske sider.
 * Kallere som SKAL ha en bestemt utgave (KVN-pivoten i verse-mapper) sender
 * den eksplisitt og er uendret.
 */
export async function getVerses(bookId: number, chapter: number, bible?: string): Promise<Verse[]> {
  bible = bible ?? (await defaultBibleForLanguage());
  const rows = (await getSql().unsafe(CHAPTER_VERSES_SQL, [bookId, chapter, bible])) as VerseRow[];

  return rows.map(row => ({
    ...row,
    versions: row.versions ? JSON.parse(row.versions) : undefined,
    footnotes: row.footnotes ? JSON.parse(row.footnotes) : undefined,
    strongs: row.strongs ? JSON.parse(row.strongs) : undefined,
  }));
}

export async function getOriginalVerses(bookId: number, chapter: number): Promise<Verse[]> {
  return (await getSql().unsafe(CHAPTER_VERSES_SQL, [bookId, chapter, originalBibleId(bookId)])) as Verse[];
}

export function getOriginalLanguage(bookId: number): 'hebrew' | 'greek' {
  return bookId <= 39 ? 'hebrew' : 'greek';
}

/** Grunnteksten boka står i: GT (1–39) i tanach (hebraisk), NT i sblgnt (gresk). */
export function originalBibleId(bookId: number): 'tanach' | 'sblgnt' {
  return getOriginalLanguage(bookId) === 'hebrew' ? 'tanach' : 'sblgnt';
}

export interface VerseRef {
  bookId: number;
  chapter: number;
  verse?: number;
  verses?: number[];
}

export interface VerseWithOriginal {
  verse: Verse;
  originalText: string | null;
  originalLanguage: 'hebrew' | 'greek';
  bookShortName: string;
}

export interface FavoriteVerse {
  bookId: number;
  chapter: number;
  verse: number;
  bookShortName: string;
  text: string;
}

/** Verstekstene til en liste favoritter, i samme rekkefølge. Et vers som ikke finnes, faller ut. */
export async function getFavoriteVerses(
  favs: readonly { bookId: number; chapter: number; verse: number }[],
): Promise<FavoriteVerse[]> {
  const sql = getSql();
  const rows = await Promise.all(
    favs.map(async ({ bookId, chapter, verse }) => {
      const [v] = (await sql`
        SELECT v.text, b.short_name FROM verses v
        JOIN books b ON v.book_id = b.id
        WHERE v.book_id = ${bookId} AND v.chapter = ${chapter}
          AND v.verse = ${verse} AND v.bible = 'osnb'
      `) as { text: string; short_name: string }[];
      return v ? { bookId, chapter, verse, bookShortName: v.short_name, text: v.text } : null;
    }),
  );
  return rows.filter((v): v is FavoriteVerse => v !== null);
}

export async function getVerse(bookId: number, chapter: number, verseNum: number, bible = 'osnb'): Promise<Verse | undefined> {
  const sql = getSql();
  const [row] = await sql`
    SELECT * FROM verses WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verseNum} AND bible = ${bible}
  ` as VerseRow[];

  if (!row) return undefined;

  return {
    ...row,
    versions: row.versions ? JSON.parse(row.versions) : undefined,
    footnotes: row.footnotes ? JSON.parse(row.footnotes) : undefined,
    strongs: row.strongs ? JSON.parse(row.strongs) : undefined,
  };
}

export async function getOriginalVerse(bookId: number, chapter: number, verseNum: number): Promise<Verse | undefined> {
  const sql = getSql();
  const bible = originalBibleId(bookId);
  const [row] = await sql`
    SELECT * FROM verses WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verseNum} AND bible = ${bible}
  ` as Verse[];
  return row;
}

export async function getVersesWithOriginal(refs: VerseRef[], bible?: string): Promise<VerseWithOriginal[]> {
  bible = bible ?? (await defaultBibleForLanguage());
  const results: VerseWithOriginal[] = [];

  for (const ref of refs) {
    const book = getBookById(ref.bookId);
    if (!book) continue;

    const verseNums = ref.verses || (ref.verse ? [ref.verse] : []);

    for (const verseNum of verseNums) {
      const verse = await getVerse(ref.bookId, ref.chapter, verseNum, bible);
      if (!verse) continue;

      const originalVerse = await getOriginalVerse(ref.bookId, ref.chapter, verseNum);

      results.push({
        verse,
        originalText: originalVerse?.text || null,
        originalLanguage: getOriginalLanguage(ref.bookId),
        bookShortName: book.short_name
      });
    }
  }

  return results;
}

export async function getWord4Word(bookId: number, chapter: number, verse: number, bible = 'osnb'): Promise<Word4Word[]> {
  const sql = getSql();
  return await sql`
    SELECT word_index, word, original, pronunciation, explanation FROM word4word
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verse} AND bible = ${bible} ORDER BY word_index
  ` as Word4Word[];
}

export async function getOriginalWord4Word(bookId: number, chapter: number, verse: number, lang = 'nb'): Promise<Word4Word[]> {
  // Grunnteksten med språket: tanach-nb, tanach-nn, sblgnt-nb, sblgnt-nn.
  const bible = `${originalBibleId(bookId)}-${lang}`;
  return getWord4Word(bookId, chapter, verse, bible);
}

/** Grupperer rader per vers, med radrekkefølgen fra spørringen bevart. */
function groupByVerse<T>(rows: T[], verseOf: (row: T) => number): Map<number, T[]> {
  const out = new Map<number, T[]>();
  for (const row of rows) {
    const verse = verseOf(row);
    const list = out.get(verse);
    if (list) list.push(row);
    else out.set(verse, [row]);
  }
  return out;
}

/**
 * Ord-for-ord for HELE kapittelet, gruppert per vers.
 *
 * Kapittelrenderen gjorde fire spørringer PER VERS (#19) — 704 rundturer på
 * Sal 119. Lokalt mot DBngin er det 8–33 ms og altså ikke flaskehalsen, men mot
 * en managed database over nett er latensen en annen, og da er rundturene selve
 * kostnaden. Én spørring per kapittel gir samme data.
 */
export async function getOriginalWord4WordByVerse(
  bookId: number,
  chapter: number,
  lang = 'nb',
): Promise<Map<number, Word4Word[]>> {
  const sql = getSql();
  // Samme sammensetning som getOriginalWord4Word: grunnteksten bærer språket i
  // bibel-id-en (tanach-nb, sblgnt-nn), så her er det ingen fallback-kjede.
  const bible = `${originalBibleId(bookId)}-${lang}`;
  const rows = await sql`
    SELECT verse, word_index, word, original, pronunciation, explanation FROM word4word
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND bible = ${bible}
    ORDER BY verse, word_index
  ` as (Word4Word & { verse: number })[];
  // Nøkkelkolonnen strippes igjen: radene skal være ORDRETT som fra
  // getWord4Word, ellers er «samme data, færre spørringer» ikke sant lenger.
  const grouped = groupByVerse(rows, (r) => r.verse);
  return new Map([...grouped].map(([v, list]) => [v, list.map(({ verse, ...w }) => w)]));
}

/**
 * Kryssreferansene for HELE kapittelet, gruppert per fra-vers (#19).
 *
 * Merk at fallbacken dermed gjelder per KAPITTEL og ikke per vers. Det er en
 * forbedring, ikke bare en konsekvens: per vers kunne ett vers uten norske
 * referanser falle til de ENGELSKE mens resten av kapittelet sto på norsk, altså
 * blandet språk i samme liste.
 */
export async function getReferencesByVerse(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<Map<number, Reference[]>> {
  const sql = getSql();
  // `r.*` med vilje: per-vers-varianten under gjør det samme, og radene går rått
  // ut av /api/references og /api/chapter. En smalere kolonneliste her ville
  // gjort de to kildene ulike — og endret et API-svar på kjøpet.
  const rows = await referencesIn(lang, (language) => sql`
    SELECT r.*, b.short_name as book_short_name
    FROM references_ r
    JOIN books b ON r.to_book_id = b.id
    WHERE r.from_book_id = ${bookId} AND r.from_chapter = ${chapter} AND r.language = ${language}
    ORDER BY r.from_verse, r.id
  ` as Promise<ReferenceRow[]>);
  return groupByVerse(rows, (r) => r.from_verse);
}

export async function getReferences(
  bookId: number,
  chapter: number,
  verse: number,
  lang = currentContentLanguage(),
): Promise<Reference[]> {
  const sql = getSql();
  return await referencesIn(lang, (language) => sql`
    SELECT r.*, b.short_name as book_short_name
    FROM references_ r
    JOIN books b ON r.to_book_id = b.id
    WHERE r.from_book_id = ${bookId} AND r.from_chapter = ${chapter} AND r.from_verse = ${verse}
      AND r.language = ${language}
    ORDER BY r.id
  ` as Promise<ReferenceRow[]>);
}

/** The references of the reader's language, and after them the ones only the source language has (#438). */
async function referencesIn(lang: string, run: (language: string) => Promise<ReferenceRow[]>): Promise<ReferenceRow[]> {
  const rows = await inLanguage(lang, run);
  if (rows[0]?.language === REFERENCE_SOURCE) return rows;
  return withSourceReferences(rows, await run(REFERENCE_SOURCE));
}

export async function getBookSummary(bookId: number, lang = currentContentLanguage()): Promise<string | null> {
  const sql = getSql();
  const [result] = await inLanguage(lang, (language) => sql`
    SELECT summary FROM book_summaries WHERE book_id = ${bookId} AND language = ${language}
  ` as Promise<{ summary: string }[]>);
  return result?.summary ?? null;
}

export async function getChapterSummary(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<string | null> {
  const sql = getSql();
  const [result] = await inLanguage(lang, (language) => sql`
    SELECT summary FROM chapter_summaries
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${language}
  ` as Promise<{ summary: string }[]>);
  return result?.summary ?? null;
}

export async function getChapterContext(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<string | null> {
  const sql = getSql();
  const [result] = await inLanguage(lang, (language) => sql`
    SELECT context FROM chapter_context
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${language}
  ` as Promise<{ context: string }[]>);
  return result?.context ?? null;
}

export async function getImportantWords(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<ImportantWord[]> {
  const sql = getSql();
  const words = await inLanguage(lang, (language) => sql`
    SELECT word, explanation, article, person FROM important_words
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${language}
    ORDER BY id
  ` as Promise<{ word: string; explanation: string; article: string | null; person: string | null }[]>);
  const articles = await getDictionaryList(lang, words.flatMap((w) => w.article ?? []));
  // An article the reader's language does not have is not promised.
  const people = await Promise.all([...new Set(words.flatMap((w) => w.person ?? []))].map((id) => getPersonData(id, lang)));
  return words.map(({ article, person, ...word }) => {
    const found = articles.find((a) => a.id === article);
    const who = people.find((p) => p && p.id === person);
    return { ...word, ...(found && { article: { id: found.id, title: found.title } }), ...(who && { person: { id: who.id, name: who.name } }) };
  });
}

export interface ImportantWord {
  word: string;
  explanation: string;
  /** The article that says more about it (#614). */
  article?: { id: string; title: string };
  /** The person the word is (#639). */
  person?: { id: string; name: string };
}

/** An article about an important word (#614): free-bible's `generate/dictionary/<language>/<id>.json`. */
export interface DictionaryData {
  title: string;
  introduction: string;
  original: { language: 'hebrew' | 'aramaic' | 'greek'; word: string; sound: string; strongs: string; meaning: string }[];
  sections: ThemeSection[];
  theme?: string;
  related: string[];
}

/** Every article the reader can have, each in the nearest language it is written in. */
export async function getDictionaryList(lang = currentContentLanguage(), ids?: string[]): Promise<{ id: string; title: string; introduction: string; language: string }[]> {
  if (ids?.length === 0) return [];
  const chain = contentLanguageChain(lang);
  const marks = (list: string[]) => list.map(() => '?').join(', ');
  const rows = (await getSql().unsafe(
    `SELECT name AS id, content->>'$.title' AS title, content->>'$.introduction' AS introduction, language FROM dictionary_articles WHERE language IN (${marks(chain)})${ids ? ` AND name IN (${marks(ids)})` : ''}`,
    [...chain, ...(ids ?? [])],
  )) as { id: string; title: string; introduction: string; language: string }[];
  const nearest = rows.sort((a, b) => chain.indexOf(a.language) - chain.indexOf(b.language));
  return [...new Map(nearest.toReversed().map((r) => [r.id, r])).values()];
}

/** The articles the lists beside the chapters lead to most often. */
export async function getMostUsedWords(n: number, lang = currentContentLanguage()): Promise<string[]> {
  const rows = await inLanguage(lang, (language) => getSql()`
    SELECT article FROM important_words WHERE language = ${language} AND article IS NOT NULL GROUP BY article ORDER BY COUNT(*) DESC, article LIMIT ${n}
  ` as Promise<{ article: string }[]>);
  return rows.map((r) => r.article);
}

export async function getDictionaryArticle(id: string, lang = currentContentLanguage()): Promise<{ id: string; language: string; data: DictionaryData } | undefined> {
  const [row] = await inLanguage(lang, (language) => getSql()`
    SELECT content, language FROM dictionary_articles WHERE name = ${id} AND language = ${language}
  ` as Promise<{ content: string; language: string }[]>);
  return row && { id, language: row.language, data: JSON.parse(row.content) as DictionaryData };
}

export async function getVersePrayer(
  bookId: number,
  chapter: number,
  verse: number,
  lang = currentContentLanguage(),
): Promise<string | null> {
  const sql = getSql();
  const [result] = await inLanguage(lang, (language) => sql`
    SELECT prayer FROM verse_prayers
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verse} AND language = ${language}
  ` as Promise<{ prayer: string }[]>);
  return result?.prayer ?? null;
}

export async function getVerseSermon(
  bookId: number,
  chapter: number,
  verse: number,
  lang = currentContentLanguage(),
): Promise<string | null> {
  const sql = getSql();
  const [result] = await inLanguage(lang, (language) => sql`
    SELECT sermon FROM verse_sermons
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND verse = ${verse} AND language = ${language}
  ` as Promise<{ sermon: string }[]>);
  return result?.sermon ?? null;
}

/**
 * Referansechipen slik den VISES. Forkortelsen i raden (`book_short_name`) er
 * den norske nøkkelen fra `books`; her oversettes den til sidens språk (#20),
 * mens lenkene fortsatt bygges av nøkkelen.
 */
export function formatReference(ref: Reference, lang = currentContentLanguage()): string {
  const verseRange = ref.to_verse_start === ref.to_verse_end
    ? `${ref.to_verse_start}`
    : `${ref.to_verse_start}-${ref.to_verse_end}`;
  return `${bookAbbrByShort(ref.book_short_name, lang)} ${ref.to_chapter}:${verseRange}`;
}

export interface SearchResult {
  book_id: number;
  book_name_no: string;
  book_short_name: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface Theme {
  id: number;
  name: string;
  language: string;
  content: string;
}

export interface ThemeVerseRef {
  bookId: number;
  chapter: number;
  verse?: number;
  verses?: number[];
}

export interface ThemeSection {
  title: string;
  description?: string;
  verses: ThemeVerseRef[];
}

export interface ThemeData {
  title: string;
  /** Where it stands on /temaer: a key of THEME_GROUPS. */
  group?: string;
  /** What people say when they look for it: «mistet barnet mitt» (#503). */
  alsoCalled?: string[];
  introduction?: string;
  sections: ThemeSection[];
}

/**
 * Tittelen på et tema. `themes.name` ER slugen — tittelen bor i JSON-en i
 * `content`, og tabellen har ingen egen tittelkolonne.
 *
 * Finnes fordi søkeresultatene viste «guds-hellighet» der /temaer viste «Guds
 * hellighet» (#44): den ene siden parset `content`, den andre leste `name`
 * direkte. Utledningen hører derfor ett sted, ikke i hver rendring.
 *
 * Eldre temaer er ren tekst og ikke JSON, så fallbacken er slugen med stor
 * forbokstav — samme som /temaer alltid har gjort for den grenen.
 */
export function themeTitle(row: Pick<Theme, 'name' | 'content'>): string {
  try {
    const parsed = JSON.parse(row.content) as ThemeData;
    if (parsed.title) return parsed.title;
  } catch {
    // Ren tekst, ikke JSON. Faller gjennom til slugen.
  }
  return row.name.charAt(0).toUpperCase() + row.name.slice(1);
}

export async function getAllThemes(lang = currentContentLanguage()): Promise<Theme[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM themes WHERE language = ${language} ORDER BY name
  ` as Promise<Theme[]>);
}

export async function getThemeByName(name: string, lang = currentContentLanguage()): Promise<Theme | undefined> {
  const sql = getSql();
  const [row] = await inLanguage(lang, (language) => sql`
    SELECT * FROM themes WHERE name = ${name} AND language = ${language}
  ` as Promise<Theme[]>);
  return row;
}

// --- Dager (helligdager/merkedager) ---

export interface Day {
  id: string;
  name: string;
  content: string;
}

export interface DayReference {
  bookId: number;
  chapterId: number;
  fromVerseId: number;
  toVerseId: number;
  relevance: 'primary' | 'secondary';
  reason?: string;
}

export interface DayData {
  id: string;
  name: string;
  description: string;
  category: string;
  biblicalBasis?: string;
  significance?: string;
  liturgicalContext?: string;
  history?: string;
  otConnections?: string;
  dates: Record<string, string>;
  references?: DayReference[];
  footnotes?: { text: string; source?: string }[];
}

export async function getAllDays(lang = currentContentLanguage()): Promise<Day[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM days WHERE language = ${language} ORDER BY name
  ` as Promise<Day[]>);
}

export async function getDayById(id: string, lang = currentContentLanguage()): Promise<Day | undefined> {
  const sql = getSql();
  const [row] = await inLanguage(lang, (language) => sql`
    SELECT * FROM days WHERE id = ${id} AND language = ${language}
  ` as Promise<Day[]>);
  return row;
}

export interface DailyVerse {
  bookId: number;
  shortName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  text: string;
  note: string | null;
}

/**
 * Dagens vers med notat, på innholdsspråket.
 *
 * Lå som rå SQL i forside-ruta med `language` hardkodet til gulvet, så notatet
 * sto på engelsk uansett hvilket språk leseren var på — «Grace and truth meet»
 * på /nb/ (#34). Rå SQL mot en innholdstabell i en rute er dessuten forbudt
 * nettopp fordi språkfilteret da blir noe hvert kallsted må huske.
 */
export async function getDailyVerse(
  bible?: string,
  lang = currentContentLanguage(),
): Promise<DailyVerse | null> {
  const sql = getSql();
  const resolved = bible ?? (await defaultBibleForLanguage(lang));
  const date = new Date().toISOString().slice(0, 10);

  const [dv] = await inLanguage(lang, (language) => sql`
    SELECT book_id, chapter, verse_start, verse_end, note
    FROM daily_verses WHERE date = ${date} AND language = ${language}
  ` as Promise<{ book_id: number; chapter: number; verse_start: number; verse_end: number; note: string | null }[]>);
  if (!dv) return null;

  const [book] = (await sql`
    SELECT short_name FROM books WHERE id = ${dv.book_id}
  `) as { short_name: string }[];
  if (!book) return null;

  const verses = (await sql`
    SELECT text FROM verses
    WHERE book_id = ${dv.book_id} AND chapter = ${dv.chapter}
      AND verse >= ${dv.verse_start} AND verse <= ${dv.verse_end} AND bible = ${resolved}
    ORDER BY verse
  `) as { text: string }[];

  return {
    bookId: dv.book_id,
    shortName: book.short_name,
    chapter: dv.chapter,
    verseStart: dv.verse_start,
    verseEnd: dv.verse_end,
    text: verses.map((v) => v.text).join(' '),
    note: dv.note,
  };
}

export async function getTodaysDays(lang = currentContentLanguage()): Promise<DayData[]> {
  const sql = getSql();
  const today = new Date().toISOString().substring(0, 10);
  const year = today.substring(0, 4);
  const rows = await inLanguage(lang, (language) => sql`
    SELECT * FROM days WHERE language = ${language}
  ` as Promise<Day[]>);

  return rows
    .map(row => {
      try {
        return JSON.parse(row.content) as DayData;
      } catch {
        return null;
      }
    })
    .filter((d): d is DayData => d !== null && d.dates[year] === today);
}

export async function searchDays(
  query: string,
  lang = currentContentLanguage(),
): Promise<{ id: string; name: string; description: string; category: string }[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['name', 'content'], query);
  if (!match) return [];

  const rows = await inLanguage(lang, (language) => sql.unsafe(
    `SELECT * FROM days WHERE language = ? AND ${match.where} ORDER BY name`, [language, ...match.params]
  ) as Promise<Day[]>);

  return rows.map(row => {
    const data = JSON.parse(row.content) as DayData;
    return { id: data.id, name: data.name, description: data.description, category: data.category };
  });
}

// --- Tallsymbolikk ---

export interface NumberSymbolism {
  id: number;
  number: number;
  content: string;
}

export interface NumberSymbolismData {
  number: number;
  meaning: string;
  description: string;
  references: {
    bookId: number;
    chapterId: number;
    fromVerseId: number;
    toVerseId: number;
  }[];
  footnotes?: {
    text: string;
    source?: string;
  }[];
}

export async function getAllNumberSymbolism(lang = currentContentLanguage()): Promise<NumberSymbolism[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM number_symbolism WHERE language = ${language} ORDER BY number
  ` as Promise<NumberSymbolism[]>);
}

export async function getNumberSymbolismByNumber(
  num: number,
  lang = currentContentLanguage(),
): Promise<NumberSymbolism | undefined> {
  const sql = getSql();
  const [row] = await inLanguage(lang, (language) => sql`
    SELECT * FROM number_symbolism WHERE number = ${num} AND language = ${language}
  ` as Promise<NumberSymbolism[]>);
  return row;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  hasMore: boolean;
}

/**
 * Treffene i ÉN utgave, i bibelrekkefølge (#282). Fast tekst med `?`-parametre.
 *
 * `FORCE INDEX (idx_verses_bible)`: uten den velger MySQL `uq_verses`
 * (book_id, chapter, verse, bible) for å slippe sorteringen, og går gjennom HELE
 * `verses` — alle utgavene, 1,66 mill. rader — til LIMIT er fylt. En utgave med
 * få treff ble dermed en full skanning: «gud» i segond_1910 tok 6,6 s mot 0,10 s,
 * prod svarte `/es/sok?q=gud` på 4 s, og testporten (#70) fikk ECONNRESET når
 * siden passerte Bun.serve sin idleTimeout under last. Planen snudde etter hvert
 * som #170 fylte tabellen; osnb var rask bare fordi den har mange treff.
 * Vakt: `test/verse-search-plan.test.ts`.
 */
export const verseSearchSql = (match: string) => `
    SELECT v.book_id, b.name_no as book_name_no, b.short_name as book_short_name,
           v.chapter, v.verse, v.text
    FROM verses v FORCE INDEX (idx_verses_bible)
    JOIN books b ON v.book_id = b.id
    WHERE ${match} AND v.bible = ?
    ORDER BY v.book_id, v.chapter, v.verse
    LIMIT ? OFFSET ?`;

export async function searchVerses(query: string, limit = 50, offset = 0, bible = 'osnb'): Promise<SearchResponse> {
  if (!query || query.length < 2) return { results: [], total: 0, hasMore: false };

  const sql = getSql();
  const match = wordIn('v.text', query);

  const [countResult] = (await sql.unsafe(
    `SELECT COUNT(*) AS total FROM verses v FORCE INDEX (idx_verses_bible) WHERE ${match.where} AND v.bible = ?`,
    [...match.params, bible],
  )) as unknown as { total: number | bigint }[];

  const total = Number(countResult?.total ?? 0);

  const results = (await sql.unsafe(verseSearchSql(match.where), [...match.params, bible, limit, offset])) as unknown as SearchResult[];

  return { results, total, hasMore: offset + results.length < total };
}

export async function getVerseCount(bookId: number, chapter: number, bible = 'osnb'): Promise<number> {
  const sql = getSql();
  const [result] = await sql`
    SELECT MAX(verse) as count FROM verses WHERE book_id = ${bookId} AND chapter = ${chapter} AND bible = ${bible}
  ` as { count: number | bigint | null }[];
  return result?.count == null ? 0 : Number(result.count);
}

export interface OriginalWordSearchResult {
  book_id: number;
  book_name_no: string;
  book_short_name: string;
  chapter: number;
  verse: number;
  text: string;
  original_text: string;
  norwegianWords: string[]; // Norwegian words that translate to the matched original word
  originalWordsInVerse: string[]; // The actual original words found in this verse (from word4word)
}

export interface OriginalWordSearchResponse {
  results: OriginalWordSearchResult[];
  total: number;
  hasMore: boolean;
  word: string;
  language: 'hebrew' | 'greek';
  matchingWords: string[]; // All word variants that matched (for highlighting)
}

/**
 * Normalize Hebrew text by removing cantillation marks (ta'amim)
 * Keeps vowel points (nikkud) for better matching
 * Cantillation marks: U+0591-U+05AF
 */
function normalizeHebrew(text: string): string {
  // Remove cantillation marks (U+0591 to U+05AF)
  return text.replace(/[\u0591-\u05AF]/g, '');
}

/**
 * Strip all Hebrew diacritics (both cantillation and vowels) for consonant-only matching
 * Used for prefix detection where vowels differ
 */
function stripHebrewDiacritics(text: string): string {
  // Remove cantillation marks (U+0591-U+05AF) AND vowel points (U+05B0-U+05C7)
  return text.replace(/[\u0591-\u05C7]/g, '');
}

/**
 * Normalize Greek text by removing diacritical variations
 * This handles different accent marks on the same base character
 */
function normalizeGreek(text: string): string {
  // Normalize to NFD (decomposed form), remove combining diacriticals, then back to NFC
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
}

/**
 * Søk i grunnteksten. `vernacularBible` er utgaven den LESBARE teksten hentes
 * fra ved siden av grunnteksten — den lå hardkodet som `'osnb'`, så treffene på
 * /en/sok/original kom med norsk vers-tekst (samme klasse som #26: en getter med
 * fast språk gjør «glemte å sende lang» til et usynlig valg).
 */
export async function searchOriginalWord(
  word: string,
  limit = 50,
  offset = 0,
  vernacularBible?: string,
): Promise<OriginalWordSearchResponse> {
  if (!word) return { results: [], total: 0, hasMore: false, word: '', language: 'greek', matchingWords: [] };

  const sql = getSql();
  const vernacular = vernacularBible ?? (await defaultBibleForLanguage());

  // Determine language based on word characters
  const isHebrew = /[\u0590-\u05FF]/.test(word);
  const word4wordBible = isHebrew ? 'tanach-nb' : 'sblgnt-nb';  // word4word table uses -nb suffix
  const versesBible = isHebrew ? 'tanach' : 'sblgnt';            // verses table uses plain names
  const language: 'hebrew' | 'greek' = isHebrew ? 'hebrew' : 'greek';

  // Normalize the search word
  const normalizedWord = isHebrew ? normalizeHebrew(word) : normalizeGreek(word);

  // Get all unique words from the bible and find those matching when normalized
  const allWords = await sql`
    SELECT DISTINCT word FROM word4word WHERE bible = ${word4wordBible}
  ` as { word: string }[];

  // For Hebrew, also match words that CONTAIN the normalized word (to handle prefixes)
  // Hebrew prefixes like בְּ (be-), הַ (ha-), וְ (ve-) are attached to the word
  const strippedWord = isHebrew ? stripHebrewDiacritics(word) : normalizedWord;

  const matchingWords = allWords
    .filter(w => {
      const normalized = isHebrew ? normalizeHebrew(w.word) : normalizeGreek(w.word);
      if (normalized === normalizedWord) return true;
      // For Hebrew, check if consonants end with the search term (handles prefix + vowel differences)
      if (isHebrew) {
        const stripped = stripHebrewDiacritics(w.word);
        if (stripped.endsWith(strippedWord)) return true;
      }
      return false;
    })
    .map(w => w.word);

  if (matchingWords.length === 0) {
    return { results: [], total: 0, hasMore: false, word, language, matchingWords: [] };
  }

  // Create placeholders for IN clause
  const placeholders = matchingWords.map(() => '?').join(',');

  // Count total matches
  // MySQL: || er ikke strengkonkatenering — bruk CONCAT i stedet for SQLite's '-'-join
  const [countResult] = await sql.unsafe(`
    SELECT COUNT(DISTINCT CONCAT(w.book_id, '-', w.chapter, '-', w.verse)) as total
    FROM word4word w
    WHERE w.word IN (${placeholders}) AND w.bible = ?
  `, [...matchingWords, word4wordBible]) as { total: number | bigint }[];

  const total = Number(countResult?.total ?? 0);

  // Get matching verses with both Norwegian and original text
  const rawResults = await sql.unsafe(`
    SELECT DISTINCT
      w.book_id,
      b.name_no as book_name_no,
      b.short_name as book_short_name,
      w.chapter,
      w.verse,
      v_no.text as text,
      v_orig.text as original_text
    FROM word4word w
    JOIN books b ON w.book_id = b.id
    JOIN verses v_no ON w.book_id = v_no.book_id AND w.chapter = v_no.chapter AND w.verse = v_no.verse AND v_no.bible = ?
    JOIN verses v_orig ON w.book_id = v_orig.book_id AND w.chapter = v_orig.chapter AND w.verse = v_orig.verse AND v_orig.bible = ?
    WHERE w.word IN (${placeholders}) AND w.bible = ?
    ORDER BY w.book_id, w.chapter, w.verse
    LIMIT ? OFFSET ?
  `, [vernacular, versesBible, ...matchingWords, word4wordBible, limit, offset]) as Omit<OriginalWordSearchResult, 'norwegianWords'>[];

  // For each result, find the Norwegian words and original words that match
  const results: OriginalWordSearchResult[] = [];
  for (const r of rawResults) {
    // Get Norwegian word4word entries for this verse
    const norwegianEntries = await sql`
      SELECT DISTINCT word, original FROM word4word
      WHERE book_id = ${r.book_id} AND chapter = ${r.chapter} AND verse = ${r.verse} AND bible = 'osnb' AND original IS NOT NULL
    ` as { word: string; original: string }[];

    // Get original language word4word entries for this verse
    const originalEntries = await sql`
      SELECT DISTINCT word FROM word4word
      WHERE book_id = ${r.book_id} AND chapter = ${r.chapter} AND verse = ${r.verse} AND bible = ${word4wordBible}
    ` as { word: string }[];

    // Find Norwegian words whose 'original' matches when normalized/stripped
    const norwegianWords = norwegianEntries
      .filter(entry => {
        if (!entry.original) return false;
        const normalizedOriginal = isHebrew ? normalizeHebrew(entry.original) : normalizeGreek(entry.original);
        const strippedOriginal = isHebrew ? stripHebrewDiacritics(entry.original) : normalizedOriginal;
        // Check exact match or prefix match (for Hebrew)
        if (normalizedOriginal === normalizedWord) return true;
        if (isHebrew && strippedOriginal.endsWith(strippedWord)) return true;
        return false;
      })
      .map(entry => entry.word);

    // Find original words in this verse that match
    const originalWordsInVerse = originalEntries
      .filter(entry => {
        const normalized = isHebrew ? normalizeHebrew(entry.word) : normalizeGreek(entry.word);
        const stripped = isHebrew ? stripHebrewDiacritics(entry.word) : normalized;
        if (normalized === normalizedWord) return true;
        if (isHebrew && stripped.endsWith(strippedWord)) return true;
        return false;
      })
      .map(entry => entry.word);

    results.push({ ...r, norwegianWords, originalWordsInVerse });
  }

  return { results, total, hasMore: offset + results.length < total, word, language, matchingWords };
}

// Timeline types and functions

export interface TimelinePeriod {
  id: string;
  timeline_type: string;
  name: string;
  color: string | null;
  description: string | null;
  sort_order: number;
}

export interface TimelineReference {
  book_id: number;
  chapter: number;
  verse_start: number;
  verse_end: number;
  book_short_name?: string;
  book_name_no?: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string | null;
  year: number | null;
  year_display: string | null;
  period_id: string | null;
  importance: string;
  sort_order: number;
  timeline_type: string;
  region?: string | null;
  book_id?: number | null;
  section_id?: string | null;
  references?: TimelineReference[];
  period?: TimelinePeriod;
}

export interface TimelineBookSection {
  id: string;
  book_id: number;
  title: string;
  chapter_start: number;
  chapter_end: number;
  description: string | null;
  sort_order: number;
}

export interface TimelineData {
  periods: TimelinePeriod[];
  events: TimelineEvent[];
}

export interface MultiTimelineData {
  bible: TimelineData;
  world: TimelineData;
  books: {
    available: { id: number; name_no: string; short_name: string }[];
    sections: TimelineBookSection[];
    events: TimelineEvent[];
  };
}

// `seq` er en intern rekkefølge-kolonne (se schema.ts) og skal aldri ut i
// API-kontrakten — den fantes ikke i SQLite-utgaven.
function dropSeq<T>(rows: T[]): T[] {
  for (const r of rows) delete (r as { seq?: unknown }).seq;
  return rows;
}

async function attachReferencesToEvents(events: TimelineEventRow[]): Promise<TimelineEvent[]> {
  const sql = getSql();
  dropSeq(events);
  const result: TimelineEvent[] = [];
  for (const event of events) {
    // Referansene hentes for SAMME språk som hendelsen ble funnet på — ikke det
    // forespurte. Hadde hendelsen falt tilbake til nb, må referansene følge med.
    const language = event.language ?? DEFAULT_CONTENT_LANGUAGE;
    const refs = await sql`
      SELECT tr.book_id, tr.chapter, tr.verse_start, tr.verse_end, b.short_name as book_short_name, b.name_no as book_name_no
      FROM timeline_references tr
      JOIN books b ON tr.book_id = b.id
      WHERE tr.event_id = ${event.id} AND tr.language = ${language}
    ` as TimelineReference[];

    result.push({
      ...event,
      references: refs,
      period: event.period_id ? {
        id: event.period_id,
        timeline_type: event.timeline_type || 'bible',
        name: event.period_name || '',
        color: event.period_color || null,
        description: event.period_description || null,
        sort_order: 0
      } : undefined
    });
  }
  return result;
}

// `period_description` hentes bare av enkeltoppslaget; listene lar den stå tom.
type TimelineEventRow = TimelineEvent & {
  period_name?: string;
  period_color?: string;
  period_description?: string;
  language?: string;
};

/** The timeline of the Bible, that of the world around it, and those of the single books. */
export type TimelineType = 'bible' | 'world' | 'books';

export function timelinePeriodsOf(type: TimelineType, lang = currentContentLanguage()): Promise<TimelinePeriod[]> {
  const sql = getSql();
  return inLanguage(lang, (language) => sql`
    SELECT * FROM timeline_periods
    WHERE timeline_type = ${type} AND language = ${language} ORDER BY sort_order
  ` as Promise<TimelinePeriod[]>);
}

function timelineEventRows(type: TimelineType, lang: string): Promise<TimelineEventRow[]> {
  const sql = getSql();
  return inLanguage(lang, (language) => sql`
    SELECT e.*, p.name as period_name, p.color as period_color
    FROM timeline_events e
    LEFT JOIN timeline_periods p ON e.period_id = p.id AND p.timeline_type = e.timeline_type
      AND p.language = e.language
    WHERE e.timeline_type = ${type} AND e.language = ${language}
    ORDER BY p.sort_order, e.year IS NULL DESC, e.year, e.sort_order, e.seq
  ` as Promise<TimelineEventRow[]>);
}

async function timelineEventsOf(type: TimelineType, lang: string): Promise<TimelineEvent[]> {
  return attachReferencesToEvents(await timelineEventRows(type, lang));
}

/**
 * The events of one timeline that `keep` accepts, in timeline order. `events`
 * are the first `limit` of them with their references; `matched` is all of them
 * without. The references are one query per event, so the MCP server's lookups
 * (#169) filter BEFORE fetching them rather than paying for all 447.
 */
export async function getTimelineEventsWhere(
  type: TimelineType,
  keep: (event: TimelineEvent) => boolean,
  limit: number,
  lang = currentContentLanguage(),
): Promise<{ events: TimelineEvent[]; matched: TimelineEvent[] }> {
  const matched = (await timelineEventRows(type, lang)).filter(keep);
  return { events: await attachReferencesToEvents(matched.slice(0, limit)), matched };
}

export async function getTimelinePeriods(lang = currentContentLanguage()): Promise<TimelinePeriod[]> {
  return await timelinePeriodsOf('bible', lang);
}

export async function getTimelineEvents(lang = currentContentLanguage()): Promise<TimelineEvent[]> {
  return await timelineEventsOf('bible', lang);
}

/** The periods of the Bible and what happened in them, in order (#343). */
export async function getBibleTimeline(lang = currentContentLanguage()): Promise<TimelineData> {
  return { periods: await timelinePeriodsOf('bible', lang), events: await timelineEventsOf('bible', lang) };
}

export async function getMultiTimeline(lang = currentContentLanguage()): Promise<MultiTimelineData> {
  const sql = getSql();

  // Get books that have timeline data
  const availableBooks = await inLanguage(lang, (language) => sql`
    SELECT DISTINCT b.id, b.name_no, b.short_name
    FROM timeline_events e
    JOIN books b ON e.book_id = b.id
    WHERE e.timeline_type = 'books' AND e.language = ${language}
    ORDER BY b.id
  ` as Promise<{ id: number; name_no: string; short_name: string }[]>);

  return {
    bible: await getBibleTimeline(lang),
    world: {
      periods: await timelinePeriodsOf('world', lang),
      events: await timelineEventsOf('world', lang),
    },
    books: {
      available: availableBooks,
      sections: dropSeq(await inLanguage(lang, (language) => sql`
        SELECT * FROM timeline_book_sections
        WHERE language = ${language} ORDER BY book_id, sort_order, seq
      ` as Promise<TimelineBookSection[]>)),
      events: await attachReferencesToEvents(await inLanguage(lang, (language) => sql`
        SELECT e.*, NULL as period_name, NULL as period_color
        FROM timeline_events e
        WHERE e.timeline_type = 'books' AND e.language = ${language}
        ORDER BY e.book_id, e.sort_order, e.seq
      ` as Promise<TimelineEventRow[]>)),
    },
  };
}

async function getTimelineEventById(
  id: string,
  lang = currentContentLanguage(),
): Promise<TimelineEvent | undefined> {
  const sql = getSql();
  const [event] = await inLanguage(lang, (language) => sql`
    SELECT e.*, p.name as period_name, p.color as period_color, p.description as period_description
    FROM timeline_events e
    LEFT JOIN timeline_periods p ON e.period_id = p.id AND p.timeline_type = e.timeline_type
      AND p.language = e.language
    WHERE e.id = ${id} AND e.language = ${language}
  ` as Promise<TimelineEventRow[]>);

  if (!event) return undefined;
  const [withRefs] = await attachReferencesToEvents([event]);
  return withRefs;
}

function deduplicateTimelineEvents(events: TimelineEvent[]): TimelineEvent[] {
  const titleMap = new Map<string, TimelineEvent>();
  for (const event of events) {
    const key = event.title.toLowerCase();
    const existing = titleMap.get(key);
    if (!existing || (event.timeline_type === 'books' && existing.timeline_type !== 'books')) {
      titleMap.set(key, event);
    }
  }
  return Array.from(titleMap.values());
}

function sortTimelineEvents(events: TimelineEvent[]): TimelineEvent[] {
  return events.sort((a, b) => {
    if (a.year == null && b.year == null) return a.sort_order - b.sort_order;
    if (a.year == null) return -1;
    if (b.year == null) return 1;
    if (a.year !== b.year) return a.year - b.year;
    return a.sort_order - b.sort_order;
  });
}

async function getEventsForChapterDirect(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<TimelineEvent[]> {
  const sql = getSql();
  const eventIds = await inLanguage(lang, (language) => sql`
    SELECT DISTINCT event_id
    FROM timeline_references
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${language}
  ` as Promise<{ event_id: string }[]>);

  const events: TimelineEvent[] = [];
  for (const { event_id } of eventIds) {
    const event = await getTimelineEventById(event_id, lang);
    if (event) events.push(event);
  }
  return events;
}

/**
 * Map events to bible-type event IDs for highlighting in the main timeline.
 * For books-type events, find bible equivalent by title or nearest by year.
 */
async function mapToBibleEventIds(events: TimelineEvent[], lang = currentContentLanguage()): Promise<string[]> {
  const sql = getSql();
  const ids = new Set<string>();
  for (const event of events) {
    if (event.timeline_type === 'bible') {
      ids.add(event.id);
      continue;
    }
    // Try exact title match first
    const [bibleEvent] = await inLanguage(lang, (language) => sql`
      SELECT id FROM timeline_events
      WHERE timeline_type = 'bible' AND LOWER(title) = LOWER(${event.title}) AND language = ${language}
    ` as Promise<{ id: string }[]>);
    if (bibleEvent) {
      ids.add(bibleEvent.id);
      continue;
    }
    // Fallback: find nearest bible event by year
    if (event.year != null) {
      const [nearest] = await inLanguage(lang, (language) => sql`
        SELECT id FROM timeline_events
        WHERE timeline_type = 'bible' AND year IS NOT NULL AND language = ${language}
        ORDER BY ABS(year - ${event.year})
        LIMIT 1
      ` as Promise<{ id: string }[]>);
      if (nearest) {
        ids.add(nearest.id);
      }
    }
  }
  return Array.from(ids);
}

export async function getTimelineEventsForChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<TimelineEvent[]> {
  const sql = getSql();

  // Direct hits for this chapter
  const direct = await getEventsForChapterDirect(bookId, chapter, lang);
  if (direct.length > 0) {
    return sortTimelineEvents(deduplicateTimelineEvents(direct));
  }

  // No direct hits — find nearest chapters in this book that have events
  const nearbyChapters = await inLanguage(lang, (language) => sql`
    SELECT DISTINCT chapter
    FROM timeline_references
    WHERE book_id = ${bookId} AND language = ${language}
    ORDER BY chapter
  ` as Promise<{ chapter: number }[]>);

  if (nearbyChapters.length === 0) return [];

  const chapters = nearbyChapters.map(r => r.chapter);

  // Find closest chapter before and after
  let before: number | null = null;
  let after: number | null = null;
  for (const ch of chapters) {
    if (ch < chapter) before = ch;
    if (ch > chapter && after === null) after = ch;
  }

  const contextEvents: TimelineEvent[] = [];
  if (before !== null) {
    contextEvents.push(...await getEventsForChapterDirect(bookId, before, lang));
  }
  if (after !== null) {
    contextEvents.push(...await getEventsForChapterDirect(bookId, after, lang));
  }

  return sortTimelineEvents(deduplicateTimelineEvents(contextEvents));
}

/**
 * Get bible-timeline event IDs relevant for a chapter.
 * Maps books-type events to bible-type equivalents.
 */
export async function getChapterTimelineEventIds(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<string[]> {
  const events = await getTimelineEventsForChapter(bookId, chapter, lang);
  return mapToBibleEventIds(events, lang);
}

// Prophecy types and functions

export interface ProphecyCategory {
  id: string;
  name: string;
  description: string | null;
}

export interface ProphecyReference {
  book_id: number;
  chapter: number;
  verse_start: number;
  verse_end: number;
  book_short_name?: string;
  book_name_no?: string;
  reference?: string;
}

export interface Prophecy {
  id: string;
  category_id: string;
  title: string;
  explanation: string | null;
  prophecy: ProphecyReference;
  fulfillments: ProphecyReference[];
  category?: ProphecyCategory;
}

export async function getProphecyCategories(lang = currentContentLanguage()): Promise<ProphecyCategory[]> {
  const sql = getSql();
  // seq bevarer innsettingsrekkefølgen (= rekkefølgen i prophecies.json, som
  // SQLite ga implisitt via rowid).
  return dropSeq(await inLanguage(lang, (language) => sql`
    SELECT * FROM prophecy_categories WHERE language = ${language} ORDER BY seq
  ` as Promise<ProphecyCategory[]>));
}

type ProphecyRow = Prophecy & {
  category_name?: string;
  category_description?: string;
  prophecy_book_id: number;
  prophecy_chapter: number;
  prophecy_verse_start: number;
  prophecy_verse_end: number;
  prophecy_book_short_name?: string;
  prophecy_book_name_no?: string;
  language?: string;
};

/**
 * Fyller ut én profetirad med oppfyllelser og formaterte referanser. Delt av
 * lista og enkeltoppslaget, som skal gi nøyaktig samme form.
 */
async function toProphecy(p: ProphecyRow, lang: string): Promise<Prophecy> {
  const sql = getSql();
  // Get fulfillments — på samme språk som profetien faktisk ble funnet på.
  const fulfillments = await sql`
    SELECT pf.book_id, pf.chapter, pf.verse_start, pf.verse_end,
           b.short_name as book_short_name, b.name_no as book_name_no
    FROM prophecy_fulfillments pf
    JOIN books b ON pf.book_id = b.id
    WHERE pf.prophecy_id = ${p.id} AND pf.language = ${p.language ?? DEFAULT_CONTENT_LANGUAGE}
  ` as ProphecyReference[];

  // Format reference strings
  const formatRef = (ref: ProphecyReference): string => {
    const verseRange = ref.verse_start === ref.verse_end
      ? `${ref.verse_start}`
      : `${ref.verse_start}-${ref.verse_end}`;
    // Forkortelsen i raden er den NORSKE nøkkelen — oversett for visning (#20).
    return `${bookAbbrByShort(ref.book_short_name, lang)} ${ref.chapter}:${verseRange}`;
  };

  const prophecyRef: ProphecyReference = {
    book_id: p.prophecy_book_id,
    chapter: p.prophecy_chapter,
    verse_start: p.prophecy_verse_start,
    verse_end: p.prophecy_verse_end,
    book_short_name: p.prophecy_book_short_name,
    book_name_no: p.prophecy_book_name_no
  };
  prophecyRef.reference = formatRef(prophecyRef);

  return {
    id: p.id,
    category_id: p.category_id,
    title: p.title,
    explanation: p.explanation,
    prophecy: prophecyRef,
    fulfillments: fulfillments.map(f => ({ ...f, reference: formatRef(f) })),
    category: p.category_id ? {
      id: p.category_id,
      name: p.category_name || '',
      description: p.category_description || null
    } : undefined
  };
}

export async function getProphecies(lang = currentContentLanguage()): Promise<Prophecy[]> {
  const sql = getSql();
  const prophecies = await inLanguage(lang, (language) => sql`
    SELECT p.*, c.name as category_name, c.description as category_description,
           b.short_name as prophecy_book_short_name, b.name_no as prophecy_book_name_no
    FROM prophecies p
    LEFT JOIN prophecy_categories c ON p.category_id = c.id AND c.language = p.language
    LEFT JOIN books b ON p.prophecy_book_id = b.id
    WHERE p.language = ${language}
    ORDER BY p.seq
  ` as Promise<ProphecyRow[]>);

  const result: Prophecy[] = [];
  for (const p of prophecies) result.push(await toProphecy(p, lang));
  return result;
}

export async function getProphecyById(id: string, lang = currentContentLanguage()): Promise<Prophecy | undefined> {
  const sql = getSql();
  const [prophecy] = await inLanguage(lang, (language) => sql`
    SELECT p.*, c.name as category_name, c.description as category_description,
           b.short_name as prophecy_book_short_name, b.name_no as prophecy_book_name_no
    FROM prophecies p
    LEFT JOIN prophecy_categories c ON p.category_id = c.id AND c.language = p.language
    LEFT JOIN books b ON p.prophecy_book_id = b.id
    WHERE p.id = ${id} AND p.language = ${language}
  ` as Promise<ProphecyRow[]>);

  return prophecy ? toProphecy(prophecy, lang) : undefined;
}

async function propheciesByIds(ids: { id: string }[], lang: string): Promise<Prophecy[]> {
  const prophecies: Prophecy[] = [];
  for (const { id } of ids) {
    const prophecy = await getProphecyById(id, lang);
    if (prophecy) prophecies.push(prophecy);
  }
  return prophecies;
}

export async function getPropheciesForChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<Prophecy[]> {
  const sql = getSql();

  // Find prophecies that reference this chapter (either as prophecy or fulfillment)
  const prophecyIds = await inLanguage(lang, (language) => sql`
    SELECT DISTINCT p.id
    FROM prophecies p
    WHERE p.prophecy_book_id = ${bookId} AND p.prophecy_chapter = ${chapter} AND p.language = ${language}
    UNION
    SELECT DISTINCT pf.prophecy_id
    FROM prophecy_fulfillments pf
    WHERE pf.book_id = ${bookId} AND pf.chapter = ${chapter} AND pf.language = ${language}
  ` as Promise<{ id: string }[]>);

  return propheciesByIds(prophecyIds, lang);
}

export async function getPropheciesForVerse(
  bookId: number,
  chapter: number,
  verse: number,
  lang = currentContentLanguage(),
): Promise<Prophecy[]> {
  const sql = getSql();

  // Find prophecies where this verse is part of the prophecy reference or a fulfillment
  const prophecyIds = await inLanguage(lang, (language) => sql`
    SELECT DISTINCT p.id
    FROM prophecies p
    WHERE p.prophecy_book_id = ${bookId} AND p.prophecy_chapter = ${chapter}
      AND ${verse} >= p.prophecy_verse_start AND ${verse} <= p.prophecy_verse_end
      AND p.language = ${language}
    UNION
    SELECT DISTINCT pf.prophecy_id
    FROM prophecy_fulfillments pf
    WHERE pf.book_id = ${bookId} AND pf.chapter = ${chapter}
      AND ${verse} >= pf.verse_start AND ${verse} <= pf.verse_end
      AND pf.language = ${language}
  ` as Promise<{ id: string }[]>);

  return propheciesByIds(prophecyIds, lang);
}

// Person types and functions

export interface PersonVerseRef {
  bookId: number;
  chapter: number;
  verse?: number;
  verses?: number[];
}

export interface PersonKeyEvent {
  title: string;
  description: string;
  verses: PersonVerseRef[];
}

export interface PersonFamily {
  father?: string | null;
  mother?: string | null;
  siblings?: string[];
  spouse?: string | null;
  children?: string[];
}

export interface PersonReference {
  bookId: number;
  chapterId: number;
  verseId: number;
}

/**
 * What is not one human being: a group (#418), and those who are no people at
 * all (#449). `god` is God and the Holy Spirit, and they stand by themselves.
 */
export type PersonKind = 'group' | 'god' | 'angel' | 'satan' | 'idol';

export interface PersonData {
  id: string;
  name: string;
  title: string;
  era: string;
  lifespan?: string;
  summary: string;
  roles: string[];
  aliases?: string[];
  references?: PersonReference[];
  family?: PersonFamily;
  relatedPersons?: string[];
  kind?: PersonKind;
  /** In a group: the ids of those we know by name. */
  members?: string[];
  keyEvents: PersonKeyEvent[];
  /** The longer article, for those the Bible tells much about. Paragraphs are parted by a blank line. */
  article?: { title: string; text: string; verses: VerseRef[] }[];
}

export interface Person {
  id: number;
  name: string;
  content: string;
}

async function getAllPersons(lang = currentContentLanguage()): Promise<Person[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM persons WHERE language = ${language} ORDER BY name
  ` as Promise<Person[]>);
}

async function getPersonByName(name: string, lang = currentContentLanguage()): Promise<Person | undefined> {
  const sql = getSql();
  const [row] = await inLanguage(lang, (language) => sql`
    SELECT * FROM persons WHERE name = ${name} AND language = ${language}
  ` as Promise<Person[]>);
  return row;
}

export function parsePersonContent(content: string): PersonData | null {
  try {
    return JSON.parse(content) as PersonData;
  } catch {
    return null;
  }
}

export async function getPersonData(name: string, lang = currentContentLanguage()): Promise<PersonData | null> {
  const person = await getPersonByName(name, lang);
  if (!person) return null;
  return parsePersonContent(person.content);
}

export async function getAllPersonsData(lang = currentContentLanguage()): Promise<PersonData[]> {
  const persons = await getAllPersons(lang);
  const all = persons
    .map(p => parsePersonContent(p.content))
    .filter((p): p is PersonData => p !== null);
  // Deduplicate by id (keep last/latest version)
  const byId = new Map<string, PersonData>();
  for (const p of all) byId.set(p.id, p);
  return Array.from(byId.values());
}

export async function getPersonsByChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<PersonData[]> {
  const sql = getSql();
  // SQLite brukte json_each/json_extract; i MySQL filtrerer vi i JS i stedet
  // (samme semantikk: minst én reference med matchende bookId + chapterId).
  //
  // Men blobben trenger ikke krysse nettet for å bli forkastet (#110). Basen
  // holder tilbake `content` for hver rad den avledede `ref_books` sier ikke
  // kan adressere boka — 2029 rader og 8,1 MB ned til 63 blobber på
  // `/en/rom/8`, og +36 MB flyktig rss ned til +2. Raden BLIR med uansett, så
  // `inLanguage()` velger språk på nøyaktig samme grunnlag som før (#26).
  const rows = await inLanguage(lang, (language) =>
    personChapterCandidates(sql, language, bookId),
  );

  const here = (ref: { bookId: number; chapterId: number }) => ref.bookId === bookId && ref.chapterId === chapter;
  const found = rows
    .map(r => (r.content === null ? null : parsePersonContent(r.content)))
    .filter((p): p is PersonData => p !== null && !!p.references?.some(here));

  // God, the Spirit and Jesus where the text names them (#428).
  for (const [id, verses] of godInText(bookId, await getVerses(bookId, chapter, 'osnb'))) {
    const at = found.findIndex((p) => p.id === id);
    const person = found[at] ?? (await getPersonData(id, lang));
    if (!person) continue;
    const have = new Set(person.references?.filter(here).map((ref) => ref.verseId));
    const references = [...(person.references ?? []), ...verses.filter((v) => !have.has(v)).map((verseId) => ({ bookId, chapterId: chapter, verseId }))]
      .sort((a, b) => a.bookId - b.bookId || a.chapterId - b.chapterId || a.verseId - b.verseId);
    found.splice(at < 0 ? found.length : at, 1, { ...person, references });
  }
  return found;
}

export async function getNumberSymbolismByChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<NumberSymbolismData[]> {
  const sql = getSql();
  // SQLite brukte json_each/json_extract; i MySQL filtrerer vi i JS i stedet
  const rows = await inLanguage(lang, (language) => sql`
    SELECT content FROM number_symbolism WHERE language = ${language}
  ` as Promise<{ content: string }[]>);

  // Forfilteret er en STRENGTEST framfor en parsing (#110): en blobb uten
  // teksten `"bookId": <boka>` kan umulig bestå det eksakte predikatet under.
  const mentions = bookMentionTest(bookId);
  return rows
    .filter(r => mentions(r.content))
    .map(r => { try { return JSON.parse(r.content) as NumberSymbolismData; } catch { return null; } })
    .filter((n): n is NumberSymbolismData =>
      n !== null && !!n.references?.some(ref => ref.bookId === bookId && ref.chapterId === chapter)
    );
}

export async function getThemesByChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<{ id: number; name: string; title: string; introduction?: string; verses: number[] }[]> {
  const sql = getSql();
  const themes = await inLanguage(lang, (language) => sql`
    SELECT id, name, content FROM themes WHERE language = ${language}
  ` as Promise<Theme[]>);

  // Strengtest før parsing (#110), som i søsteren over.
  const mentions = bookMentionTest(bookId);
  return themes.filter(t => mentions(t.content)).filter(t => {
    try {
      const data: ThemeData = JSON.parse(t.content);
      return data.sections?.some(s =>
        s.verses?.some(v => v.bookId === bookId && v.chapter === chapter)
      );
    } catch { return false; }
  }).map(t => {
    const data: ThemeData = JSON.parse(t.content);
    const verses: number[] = [];
    for (const s of data.sections || []) {
      for (const v of s.verses || []) {
        if (v.bookId === bookId && v.chapter === chapter) {
          if (v.verses) verses.push(...v.verses);
          else if (v.verse) verses.push(v.verse);
        }
      }
    }
    return { id: t.id, name: t.name, title: data.title, introduction: data.introduction, verses: [...new Set(verses)] };
  });
}

export async function getStoriesByChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<{ slug: string; title: string; category: string; description: string; verses: number[]; language: string; startsHere: boolean }[]> {
  const sql = getSql();
  const stories = await inLanguage(lang, (language) => sql`
    SELECT slug, title, category, content, description, language FROM stories WHERE language = ${language}
  ` as Promise<(Story & { description: string; language: string })[]>);

  // Strengtest før parsing (#110), som i søsknene over.
  const mentions = bookMentionTest(bookId);
  return stories.filter(s => mentions(s.content)).filter(s => {
    try {
      const data: StoryData = JSON.parse(s.content);
      return data.references?.some(r =>
        r.bookId === bookId && r.startChapter <= chapter && r.endChapter >= chapter
      );
    } catch { return false; }
  }).map(s => {
    const data: StoryData = JSON.parse(s.content);
    const verses: number[] = [];
    for (const r of data.references || []) {
      if (r.bookId === bookId && r.startChapter <= chapter && r.endChapter >= chapter) {
        const startV = r.startChapter === chapter ? r.startVerse : 1;
        const endV = r.endChapter === chapter ? r.endVerse : 999;
        for (let v = startV; v <= endV; v++) verses.push(v);
      }
    }
    return { slug: s.slug, title: s.title, category: s.category, description: s.description || data.description, verses: [...new Set(verses)], language: s.language, startsHere: data.references?.[0]?.bookId === bookId && data.references[0].startChapter === chapter };
  });
}

export async function getPersonsByRole(role: string, lang = currentContentLanguage()): Promise<PersonData[]> {
  const allPersons = await getAllPersonsData(lang);
  return allPersons.filter(p => p.roles.includes(role));
}

export async function getPersonsByEra(era: string, lang = currentContentLanguage()): Promise<PersonData[]> {
  const allPersons = await getAllPersonsData(lang);
  return allPersons.filter(p => p.era === era);
}

// Chapter Insights types and functions

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getChapterInsight(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<any | null> {
  const sql = getSql();
  const [result] = await inLanguage(lang, (language) => sql`
    SELECT content FROM chapter_insights
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${language}
  ` as Promise<{ content: string }[]>);

  if (!result) return null;

  try {
    return JSON.parse(result.content);
  } catch {
    return null;
  }
}

// Gospel Parallels types and functions

export interface GospelParallelSection {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export interface GospelParallelPassage {
  gospel: string;
  book_id: number;
  chapter: number;
  verse_start: number;
  verse_end: number;
  reference: string;
  book_short_name?: string;
  book_name_no?: string;
}

export interface GospelParallel {
  id: string;
  section_id: string;
  title: string;
  notes: string | null;
  sort_order: number;
  passages?: Record<string, GospelParallelPassage>;
  section?: GospelParallelSection;
}

export async function getGospelParallelSections(lang = currentContentLanguage()): Promise<GospelParallelSection[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM gospel_parallel_sections WHERE language = ${language} ORDER BY sort_order
  ` as Promise<GospelParallelSection[]>);
}

type GospelParallelRow = GospelParallel & {
  section_name?: string;
  section_description?: string;
  language?: string;
};

/**
 * Fyller ut én parallellrad med tekstavsnittene sine. Delt av lista og
 * enkeltoppslaget, som skal gi nøyaktig samme form.
 */
async function toGospelParallel(parallel: GospelParallelRow): Promise<GospelParallel> {
  const sql = getSql();
  // Get passages for this parallel — på parallellens eget språk.
  const passages = await sql`
    SELECT gpp.*, b.short_name as book_short_name, b.name_no as book_name_no
    FROM gospel_parallel_passages gpp
    JOIN books b ON gpp.book_id = b.id
    WHERE gpp.parallel_id = ${parallel.id} AND gpp.language = ${parallel.language ?? DEFAULT_CONTENT_LANGUAGE}
  ` as (GospelParallelPassage & { parallel_id: string })[];

  // Convert passages array to Record keyed by gospel
  const passagesRecord: Record<string, GospelParallelPassage> = {};
  for (const passage of passages) {
    passagesRecord[passage.gospel] = {
      gospel: passage.gospel,
      book_id: passage.book_id,
      chapter: passage.chapter,
      verse_start: passage.verse_start,
      verse_end: passage.verse_end,
      reference: passage.reference,
      book_short_name: passage.book_short_name,
      book_name_no: passage.book_name_no
    };
  }

  return {
    id: parallel.id,
    section_id: parallel.section_id,
    title: parallel.title,
    notes: parallel.notes,
    sort_order: parallel.sort_order,
    passages: passagesRecord,
    section: parallel.section_id ? {
      id: parallel.section_id,
      name: parallel.section_name || '',
      description: parallel.section_description || null,
      sort_order: 0
    } : undefined
  };
}

export async function getGospelParallels(lang = currentContentLanguage()): Promise<GospelParallel[]> {
  const sql = getSql();
  const parallels = await inLanguage(lang, (language) => sql`
    SELECT p.*, s.name as section_name, s.description as section_description
    FROM gospel_parallels p
    LEFT JOIN gospel_parallel_sections s ON p.section_id = s.id AND s.language = p.language
    WHERE p.language = ${language}
    ORDER BY p.sort_order
  ` as Promise<GospelParallelRow[]>);

  const result: GospelParallel[] = [];
  for (const parallel of parallels) result.push(await toGospelParallel(parallel));
  return result;
}

export async function getGospelParallelById(
  id: string,
  lang = currentContentLanguage(),
): Promise<GospelParallel | undefined> {
  const sql = getSql();
  const [parallel] = await inLanguage(lang, (language) => sql`
    SELECT p.*, s.name as section_name, s.description as section_description
    FROM gospel_parallels p
    LEFT JOIN gospel_parallel_sections s ON p.section_id = s.id AND s.language = p.language
    WHERE p.id = ${id} AND p.language = ${language}
  ` as Promise<GospelParallelRow[]>);

  return parallel ? toGospelParallel(parallel) : undefined;
}

export async function getGospelParallelsForChapter(
  bookId: number,
  chapter: number,
  lang = currentContentLanguage(),
): Promise<GospelParallel[]> {
  const sql = getSql();

  // Find all parallels that have a passage in this book/chapter
  const parallelIds = await inLanguage(lang, (language) => sql`
    SELECT DISTINCT parallel_id
    FROM gospel_parallel_passages
    WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${language}
  ` as Promise<{ parallel_id: string }[]>);

  if (parallelIds.length === 0) return [];

  // Get full parallel data for each
  const parallels: GospelParallel[] = [];
  for (const { parallel_id } of parallelIds) {
    const parallel = await getGospelParallelById(parallel_id, lang);
    if (parallel) {
      parallels.push(parallel);
    }
  }

  return parallels;
}

// Statistics types and functions

export interface BookStatistics {
  bookId: number;
  bookName: string;
  shortName: string;
  testament: string;
  chapters: number;
  verses: number;
  words: number;
  originalWords: number;
  originalLanguage: 'hebrew' | 'greek';
}

export interface BibleStatistics {
  totalBooks: number;
  totalChapters: number;
  totalVerses: number;
  totalWords: number;
  totalOriginalWords: number;
  otBooks: number;
  otChapters: number;
  otVerses: number;
  otWords: number;
  ntBooks: number;
  ntChapters: number;
  ntVerses: number;
  ntWords: number;
  books: BookStatistics[];
}

export interface WordFrequency {
  word: string;
  count: number;
}

function countWords(text: string): number {
  if (!text) return 0;
  return text.split(/\s+/).filter(w => w.length > 0).length;
}

async function getBookStatistics(bookId: number, bible = 'osnb'): Promise<BookStatistics | null> {
  const sql = getSql();
  const book = getBookById(bookId);
  if (!book) return null;

  // Get verse count and word count for the book (Norwegian).
  // SQLite brukte GROUP_CONCAT(text, ' '); i MySQL trunkeres GROUP_CONCAT av
  // group_concat_max_len, så vi henter radene og joiner teksten i JS i stedet.
  const rows = await sql`
    SELECT text FROM verses WHERE book_id = ${bookId} AND bible = ${bible}
  ` as { text: string }[];
  const allText = rows.map(r => r.text).join(' ');

  // Get original text word count
  const originalBible = originalBibleId(bookId);
  const origRows = await sql`
    SELECT text FROM verses WHERE book_id = ${bookId} AND bible = ${originalBible}
  ` as { text: string }[];
  const originalAllText = origRows.map(r => r.text).join(' ');

  // Count original words (split on whitespace, remove punctuation)
  let originalWords = 0;
  if (originalAllText) {
    originalWords = originalAllText
      .replace(/[.,;:!?־׃׀·]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 0).length;
  }

  return {
    bookId: book.id,
    // Navnet slik det VISES; name_no er NØKKELEN (CLAUDE.md, «Boknavn»). Slår
    // opp via forkortelsen, som er nøkkelen radene bærer — `book` her er
    // DB-raden (testament er en løs string), ikke den statiske BookInfo-en.
    bookName: bookNameByShort(book.short_name),
    shortName: book.short_name,
    testament: book.testament,
    chapters: book.chapters,
    verses: rows.length,
    words: countWords(allText),
    originalWords,
    originalLanguage: getOriginalLanguage(bookId),
  };
}

export async function getBibleStatistics(bible = 'osnb'): Promise<BibleStatistics> {
  const books = getAllBooks();

  let totalChapters = 0;
  let totalVerses = 0;
  let totalWords = 0;
  let totalOriginalWords = 0;
  let otChapters = 0;
  let otVerses = 0;
  let otWords = 0;
  let ntChapters = 0;
  let ntVerses = 0;
  let ntWords = 0;

  const bookStats: BookStatistics[] = [];

  for (const book of books) {
    const stats = await getBookStatistics(book.id, bible);
    if (stats) {
      bookStats.push(stats);
      totalChapters += stats.chapters;
      totalVerses += stats.verses;
      totalWords += stats.words;
      totalOriginalWords += stats.originalWords;

      if (book.testament === 'OT') {
        otChapters += stats.chapters;
        otVerses += stats.verses;
        otWords += stats.words;
      } else {
        ntChapters += stats.chapters;
        ntVerses += stats.verses;
        ntWords += stats.words;
      }
    }
  }

  const otBooks = books.filter(b => b.testament === 'OT').length;
  const ntBooks = books.filter(b => b.testament === 'NT').length;

  return {
    totalBooks: books.length,
    totalChapters,
    totalVerses,
    totalWords,
    totalOriginalWords,
    otBooks,
    otChapters,
    otVerses,
    otWords,
    ntBooks,
    ntChapters,
    ntVerses,
    ntWords,
    books: bookStats
  };
}

export async function getTopWords(bible = 'osnb', limit = 100, includeStopWords = false): Promise<WordFrequency[]> {
  const sql = getSql();

  // Get all text from verses
  const verses = await sql`
    SELECT text FROM verses WHERE bible = ${bible}
  ` as { text: string }[];

  // Count words
  const wordCounts: Record<string, number> = {};
  const stopWords = new Set(['og', 'i', 'til', 'som', 'for', 'med', 'den', 'det', 'de', 'en', 'et',
    'av', 'på', 'er', 'var', 'han', 'ham', 'hun', 'seg', 'skal', 'vil', 'har', 'ikke',
    'jeg', 'du', 'vi', 'dere', 'dem', 'sin', 'sine', 'sitt', 'fra', 'om', 'eller',
    'men', 'så', 'da', 'når', 'ble', 'blir', 'være', 'min', 'mitt', 'mine', 'din',
    'ditt', 'dine', 'dette', 'denne', 'disse', 'at', 'over', 'under', 'ut', 'inn',
    'opp', 'ned', 'mot', 'ved', 'etter', 'før', 'selv', 'alle', 'alt', 'noe', 'ingen',
    'hver', 'noen', 'andre', 'mange', 'hele', 'også', 'bare', 'kunne', 'skulle', 'ville',
    'måtte', 'måtte', 'må', 'kan', 'kunne', 'la', 'lot', 'oss', 'deg', 'dem', 'der', 'her']);

  for (const { text } of verses) {
    if (!text) continue;
    const words = text.toLowerCase()
      .replace(/[.,;:!?»«"'"'\-–—()[\]{}]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 1 && (includeStopWords || !stopWords.has(w)));

    for (const word of words) {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    }
  }

  // Sort by frequency and return top N
  return Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

export async function getTopOriginalWords(language: 'hebrew' | 'greek', limit = 100): Promise<WordFrequency[]> {
  const sql = getSql();
  const bible = language === 'hebrew' ? 'tanach' : 'sblgnt';

  // Get all text from verses in the original language
  const verses = await sql`
    SELECT text FROM verses WHERE bible = ${bible}
  ` as { text: string }[];

  // Count words
  const wordCounts: Record<string, number> = {};

  for (const { text } of verses) {
    if (!text) continue;
    // Remove directional formatting characters
    const cleaned = text.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069\u200B-\u200D]/g, '');
    // Split on whitespace
    const words = cleaned
      .split(/\s+/)
      .map(w => w.replace(/[׃׀·.,;:!?]/g, '').trim())  // Remove punctuation
      .filter(w => w.length > 1 || (w.length === 1 && !/[ספ]/.test(w)));  // Filter out paragraph markers

    for (const word of words) {
      // Normalize Hebrew by removing cantillation marks (U+0591-U+05AF) for counting
      // This groups words that differ only in cantillation
      const normalized = language === 'hebrew'
        ? word.replace(/[\u0591-\u05AF]/g, '')
        : word;

      if (normalized.length > 0) {
        wordCounts[normalized] = (wordCounts[normalized] || 0) + 1;
      }
    }
  }

  // Sort by frequency and return top N
  return Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

// --- Bibelutgaver (oversettelses-metadata) ---
//
// Ikke språk-scopet: metadata OM en oversettelse, ikke innhold PÅ et språk.
// Raden finnes bare for oversettelser vi importerer tekst for, så `id` er trygt
// å bruke som `verses.bible`.

export interface BibleEdition {
  id: string;
  name_native: string;
  name_en: string | null;
  abbreviation: string | null;
  lang_iso639_1: string | null;
  lang_iso639_3: string | null;
  script: string | null;
  direction: string;
  philosophy: string | null;
  tradition: string | null;
  body: string | null;
  year_published: number | null;
  testament: string | null;
  books: number | null;
  chapters: number | null;
  verses: number | null;
  license_name: string | null;
  license_spdx: string | null;
}

/** Full meta.json for en utgave — felter varierer, så alt er valgfritt. */
export interface BibleEditionMeta {
  translation?: string;
  name?: { native?: string; en?: string };
  abbreviation?: string;
  language?: { iso639_1?: string; iso639_3?: string; script?: string; direction?: string };
  year?: { published?: number; revised?: number };
  translators?: string[];
  publisher?: string;
  place?: { city?: string; country_iso?: string };
  body?: string;
  philosophy?: string;
  tradition?: string;
  textual_basis?: { ot?: string[]; nt?: string[] };
  derived_from?: { translation?: string; relation?: string };
  editions?: unknown[];
  work?: {
    method?: string[];
    source_languages?: string[];
    review?: string;
    started?: number;
    completed?: number;
    team_size?: number;
  };
  links?: { homepage?: string; wikipedia?: string };
  // `text` er et språkkart (free-bible#23). Strengformen er den gamle og lever
  // til alle meta.json er lagt om — se pickLocalisedText().
  legacy?: { tag?: string; text?: string | Record<string, string> }[];
  coverage?: {
    testament?: string;
    books?: number;
    chapters?: number;
    verses?: number;
    deuterocanonical?: boolean;
    missing_books?: number[];
  };
  features?: { strongs?: boolean; alt_versions?: boolean };
  provenance?: {
    method?: string;
    verified?: string[];
    sources?: { url?: string; fields?: string[] }[];
    generated?: string;
  };
}

export interface BibleEditionLicense {
  license?: string;
  spdx?: string;
  attribution_required?: boolean;
  noncommercial?: boolean;
  kvn_renumber_ok?: boolean;
  source?: string;
  /** The licence's full wording, for the edition page. Never shown under the text. */
  statement?: string;
  /** What a reader is shown under the text: the sources a licence asks to be credited. */
  credits?: LicenceCredit[];
}

/**
 * One source to credit under the text (free-bible's license.json → `credits`).
 * `translated_from`: the edition is a translation of it (CC BY asks to say the
 * material was changed); `text`: the text shown IS it.
 */
export interface LicenceCredit {
  name: string;
  url: string;
  license?: string;
  license_url?: string;
  relation: 'translated_from' | 'text';
}

/** Where an edition is read aloud (free-bible's audio.json, #587): the whole audiobook, and a link per chapter by `<book>-<chapter>`. */
interface EditionAudio {
  provider: 'spotify';
  url: string;
  chapters: Record<string, string>;
}

/** The link that plays this chapter, or the whole audiobook where the chapter has none; null for an edition nobody reads aloud. */
export async function getChapterAudio(edition: string, bookId: number, chapter: number): Promise<string | null> {
  const [row] = (await getSql()`SELECT audio FROM bible_editions WHERE id = ${edition}`) as { audio: string | null }[];
  if (!row?.audio) return null;
  const audio = JSON.parse(row.audio) as EditionAudio;
  return audio.chapters[`${bookId}-${chapter}`] ?? audio.url;
}

const EDITION_COLUMNS = `id, name_native, name_en, abbreviation, lang_iso639_1, lang_iso639_3,
  script, direction, philosophy, tradition, body, year_published, testament, books, chapters,
  verses, license_name, license_spdx`;

/** Alle importerte utgaver, grunntekstene sist (de er hjelpetekster, ikke lesetekst). */
export async function getBibleEditions(): Promise<BibleEdition[]> {
  const sql = getSql();
  const editions = await sql.unsafe(`
    SELECT ${EDITION_COLUMNS} FROM bible_editions
    ORDER BY philosophy = 'source_text', name_native
  `) as BibleEdition[];
  return editions.map((e) => ({ ...e, ...NATIVE_NAMES[e.id] }));
}

export interface BibleCandidate {
  id: string;
  lang: string;
}

/**
 * Lesbare utgaver (ikke grunntekster) for et innholdsspråk, i fallback-
 * rekkefølge (GitHub #13): contentLanguageChain avgjør språkrekkefølgen, og
 * utgavene oppdages fra bible_editions — et nytt språk trenger altså bare en
 * importert utgave, ingen kodeendring.
 *
 * Til slutt legges nødløsningene på: osen (basespråket, #26) og osnb bak den.
 * De er der for tilfellet der bible_editions er tom eller mangler utgaven —
 * uten dem ville en kapittelside 404-et på et tomt datasett i stedet for å
 * vise noe. Rekkefølgen speiler gulvet: engelsk først, norsk som absolutt
 * siste utvei siden den utgaven er eldst og alltid har vært importert.
 */
export async function readableBibleCandidates(requested: string): Promise<BibleCandidate[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, lang_iso639_1 AS lang FROM bible_editions
    WHERE philosophy IS NULL OR philosophy != 'source_text'
    ORDER BY id
  ` as { id: string; lang: string | null }[];
  // Våre egne først i hvert språk (#200): med KJV, WEB, BSB og ASV importert ville
  // ellers ASV vært første engelske i alfabetet og blitt standard for /en/.
  // Sortert her og ikke i SQL: basens kollasjon gir ikke nødvendigvis den
  // rekkefølgen `ORDER BY id` ser ut til å love.
  //
  // Etter våre egne: i den rekkefølgen IMPORTED_BIBLES lister dem, altså
  // rekkefølgen de ble publisert i (#231). Alfabetet lot en ny utgave ta over
  // språkets standard uten at noen valgte det: elberfelder_1905 (#230) kom
  // foran luther_1912, og en tysk leser fikk en annen bibel dagen etter.
  const own = OWN_EDITIONS as readonly string[];
  const listed = new Map<string, number>(IMPORTED_BIBLES.map((id, i) => [id, i]));
  const rank = (id: string) => listed.get(id) ?? listed.size;
  rows.sort(
    (a, b) =>
      Number(own.includes(b.id)) - Number(own.includes(a.id)) ||
      rank(a.id) - rank(b.id) ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  const result: BibleCandidate[] = [];
  for (const language of contentLanguageChain(requested)) {
    for (const row of rows) {
      if (row.lang === language) result.push({ id: row.id, lang: language });
    }
  }
  if (!result.some((r) => r.id === 'osen')) result.push({ id: 'osen', lang: BASE_CONTENT_LANGUAGE });
  if (!result.some((r) => r.id === 'osnb')) result.push({ id: 'osnb', lang: 'nb' });
  return result;
}

/**
 * Utgaven en side skal SITERE fra når ingen `?bible=` sier noe annet.
 *
 * Har leseren valgt en utgave i innstillingene (`bible.edition` i `fv-prefs`,
 * #182), er det den — uansett hvilket språk grensesnittet står på. Ellers er det
 * første kandidat i språkets kjede (#26). Den siste regelen finnes fordi
 * `'osnb'` lå som hardkodet default på hvert sitatsted, og et engelsk sitat da
 * kom på norsk: forsidens dagens vers, profetiene, evangelieparallellene,
 * favorittene og ord-statistikken hentet alle norsk tekst uansett språk.
 *
 * Et EKSPLISITT `?bible=` overstyrer begge — det er et valg for denne ene
 * adressen (I18N.md-akse 3).
 */
export async function defaultBibleForLanguage(lang = currentContentLanguage()): Promise<string> {
  return currentChosenEdition() || languageEdition(lang);
}

/** The edition of a language, for the reader who has chosen none. */
export async function languageEdition(lang = currentContentLanguage()): Promise<string> {
  const [first] = await readableBibleCandidates(lang);
  return first?.id ?? 'osnb';
}

/**
 * The two verses the settings show an edition with: the light in John 1, and in
 * Genesis 1 for an edition without the New Testament.
 */
export const SAMPLE = [
  { book: 43, verses: [4, 5] },
  { book: 1, verses: [3, 4] },
] as const;

export interface SampleText {
  book: number;
  verses: [string, string];
}

export async function sampleVerses(): Promise<Map<string, SampleText>> {
  const rows = await getSql()`
    SELECT bible, book_id, verse, text FROM verses
    WHERE chapter = 1 AND ((book_id = 43 AND verse IN (4, 5)) OR (book_id = 1 AND verse IN (3, 4)))
  ` as { bible: string; book_id: number; verse: number; text: string }[];
  const texts = new Map<string, SampleText>();
  for (const { book, verses } of SAMPLE) {
    const of = Map.groupBy(rows.filter((r) => r.book_id === book), (r) => r.bible);
    for (const [bible, found] of of) {
      const [first, second] = verses.map((n) => found.find((r) => r.verse === n)?.text);
      if (first && second && !texts.has(bible)) texts.set(bible, { book, verses: [first, second] });
    }
  }
  return texts;
}

export interface OfflineEdition {
  id: string;
  /** Egennavn («OSEN (Open Source English)») — oversettes ikke. */
  label: string;
}

/**
 * The editions that have this chapter (#221, #238). The testament was not
 * enough: Tyndale has Genesis-Deuteronomy, Jonah and the New Testament, so it
 * was offered on Isaiah and led to a 404, as JPS 1917 did on John 3 before.
 * The query reads the prefix of `uq_verses` (book_id, chapter, …): a couple of
 * thousand index rows per chapter, on a page the microcache keeps.
 */
export async function editionsWithChapter(bookId: number, chapter: number): Promise<Set<string>> {
  const rows = (await getSql()`
    SELECT DISTINCT bible FROM verses WHERE book_id = ${bookId} AND chapter = ${chapter}
  `) as { bible: string }[];
  return new Set(rows.map((r) => r.bible));
}

/**
 * Which of these chapters one edition has, as `book-chapter` (#334): the links on
 * a chapter page name the edition only where it has the chapter they lead to. The
 * verse numbers make this a lookup in `uq_verses` (3 ms for 190 chapters) instead
 * of a read of the whole edition. Three of them, because a psalm whose
 * superscription the edition leaves out begins at verse 2 or 3.
 */
export async function chaptersInEdition(
  bible: string,
  chapters: { bookId: number; chapter: number }[],
): Promise<Set<string>> {
  const rows = (await getSql().unsafe(
    `SELECT DISTINCT book_id, chapter FROM verses
     WHERE bible = ? AND verse IN (1, 2, 3) AND (book_id, chapter) IN (${chapters.map(() => '(?, ?)').join(', ')})`,
    [bible, ...chapters.flatMap((c) => [c.bookId, c.chapter])],
  )) as { book_id: number; chapter: number }[];
  return new Set(rows.map((r) => `${r.book_id}-${r.chapter}`));
}

/**
 * Utgavene offline-nedlastingen og -leseren skal tilby, i språkets rekkefølge
 * (#136): først det `readableBibleCandidates` sier for innholdsspråket, så de
 * øvrige lesbare utgavene. Første element er den som er valgt fra før.
 *
 * Siden tilbød OSNB og OSNN hardkodet, også på /en/offline — en engelsk leser
 * kunne ikke laste ned utgaven lesesiden viser hen. Grunntekstene står utenfor:
 * de er hjelpetekster, og kommer uansett med i hvert kapittel som grunntekst.
 */
export async function offlineEditions(lang = currentContentLanguage()): Promise<OfflineEdition[]> {
  const [candidates, editions] = await Promise.all([readableBibleCandidates(lang), getBibleEditions()]);
  const readable = editions.filter((e) => e.philosophy !== 'source_text');
  const byId = new Map(readable.map((e) => [e.id, e]));
  const order = [...candidates.map((c) => c.id), ...readable.map((e) => e.id)];
  const seen = new Set<string>();
  const result: OfflineEdition[] = [];
  for (const id of order) {
    if (seen.has(id)) continue;
    seen.add(id);
    const e = byId.get(id);
    // En nødkandidat (osen/osnb) som ikke er importert, kan ikke lastes ned.
    if (!e) continue;
    const abbr = e.abbreviation || id.toUpperCase();
    result.push({ id, label: e.name_native && e.name_native !== abbr ? `${abbr} (${e.name_native})` : abbr });
  }
  return result;
}

/**
 * The `lang` an edition's text carries (3.1.2, #163). Chinese gets its script
 * (#216): the same character is drawn differently in simplified and
 * traditional fonts, and `zh` alone lets the browser pick the simplified forms
 * for the Chinese Union Version in traditional characters too.
 */
export function editionLangTag(edition: Pick<BibleEdition, 'lang_iso639_1' | 'script'>): string | null {
  const lang = edition.lang_iso639_1;
  if (lang === 'zh' && (edition.script === 'Hans' || edition.script === 'Hant')) return `zh-${edition.script}`;
  return lang;
}

/**
 * The writing direction of an edition's text, from its language (#221). The
 * Modern Hebrew edition is the first one read from right to left as the main
 * text; without `dir` its punctuation and verse ends land on the wrong side.
 */
const RTL = new Set(['he', 'ar', 'fa', 'ur', 'yi', 'syr', 'arc']);
export function langDir(lang: string | undefined): 'rtl' | undefined {
  return lang && RTL.has(lang.split('-')[0]!) ? 'rtl' : undefined;
}

/** `editionLangTag()` for an edition by id; undefined when there is none. */
export async function editionLang(id: string): Promise<string | undefined> {
  const edition = await getBibleEditionById(id);
  return edition ? (editionLangTag(edition) ?? undefined) : undefined;
}

export async function getBibleEditionById(id: string): Promise<
  (BibleEdition & { meta: BibleEditionMeta; license: BibleEditionLicense | null }) | undefined
> {
  const sql = getSql();
  const [row] = await sql`
    SELECT * FROM bible_editions WHERE id = ${id}
  ` as (BibleEdition & { meta: string; license: string | null })[];
  if (!row) return undefined;

  let meta: BibleEditionMeta = {};
  let license: BibleEditionLicense | null = null;
  try {
    meta = JSON.parse(row.meta) as BibleEditionMeta;
  } catch {
    // Ugyldig JSON skal ikke ta ned siden — de utdratte kolonnene holder.
  }
  if (row.license) {
    try {
      license = JSON.parse(row.license) as BibleEditionLicense;
    } catch {
      license = null;
    }
  }
  return { ...row, meta, license };
}

// === Stories (Bibelhistorier) ===

export interface StoryReference {
  bookId: number;
  startChapter: number;
  startVerse: number;
  endChapter: number;
  endVerse: number;
}

export interface StoryData {
  slug: string;
  title: string;
  keywords: string[];
  description: string;
  category: string;
  references: StoryReference[];
}

export interface Story {
  id: number;
  slug: string;
  title: string;
  keywords: string;
  description: string | null;
  category: string;
  content: string;
}

export async function getAllStories(lang = currentContentLanguage()): Promise<Story[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM stories WHERE language = ${language} ORDER BY category, title
  ` as Promise<Story[]>);
}

/** What a few stories are called, each in the nearest language it is written in. The list of all of them is ten megabytes to keep (#616). */
export async function getStoryTitles(slugs: readonly string[], lang = currentContentLanguage()): Promise<Map<string, string>> {
  if (slugs.length === 0) return new Map();
  const chain = contentLanguageChain(lang);
  const marks = (of: readonly string[]) => of.map(() => '?').join(', ');
  const rows = (await getSql().unsafe(
    `SELECT slug, title, language FROM stories WHERE slug IN (${marks(slugs)}) AND language IN (${marks(chain)})`, [...slugs, ...chain],
  )) as { slug: string; title: string; language: string }[];
  const nearest = rows.sort((a, b) => chain.indexOf(a.language) - chain.indexOf(b.language));
  return new Map(nearest.toReversed().map(({ slug, title }) => [slug, title]));
}

/** Whether the stories are translated to exactly this language, not only to one it falls back to. */
export async function hasStoriesIn(language: string): Promise<boolean> {
  return (await getSql()`SELECT 1 FROM stories WHERE language = ${language} LIMIT 1`).length > 0;
}

/** The address of every theme, article, person and story, with the languages it is written in (#502). */
export async function getStudyAddresses(): Promise<{ path: string; languages: string[] }[]> {
  const sql = getSql();
  const rows = [
    ...((await sql`SELECT '/temaer' AS list, name AS id, language FROM themes`) as { list: string; id: string; language: string }[]),
    ...((await sql`SELECT '/viktige-ord' AS list, name AS id, language FROM dictionary_articles`) as { list: string; id: string; language: string }[]),
    ...((await sql`SELECT '/bekjennelser' AS list, name AS id, language FROM confessions`) as { list: string; id: string; language: string }[]),
    ...((await sql`SELECT '/personer' AS list, name AS id, language FROM persons`) as { list: string; id: string; language: string }[]),
    ...((await sql`SELECT '/historier' AS list, slug AS id, language FROM stories`) as { list: string; id: string; language: string }[]),
  ];
  // A devotional series, and each of its days (#677).
  for (const { id, days, language } of (await sql`SELECT id, days, language FROM reading_plans WHERE category = 'andakter'`) as { id: string; days: number; language: string }[]) {
    rows.push({ list: '/leseplan', id, language }, ...Array.from({ length: days }, (_, i) => ({ list: `/leseplan/${id}/dag`, id: String(i + 1), language })));
  }
  const languages = new Map<string, string[]>();
  for (const { list, id, language } of rows) languages.set(`${list}/${id}`, [...(languages.get(`${list}/${id}`) ?? []), language]);
  return [...languages].map(([path, langs]) => ({ path, languages: langs }));
}

export async function getStoryBySlug(slug: string, lang = currentContentLanguage()): Promise<Story | undefined> {
  const sql = getSql();
  const [row] = await inLanguage(lang, (language) => sql`
    SELECT * FROM stories WHERE slug = ${slug} AND language = ${language}
  ` as Promise<Story[]>);
  return row;
}

export async function searchStories(query: string, lang = currentContentLanguage()): Promise<Story[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['title', 'keywords', 'description'], query);
  if (!match) return [];

  return await inLanguage(lang, (language) => sql.unsafe(
    `SELECT * FROM stories WHERE language = ? AND ${match.where} ORDER BY title`, [language, ...match.params]
  ) as Promise<Story[]>);
}

export async function searchThemes(query: string, lang = currentContentLanguage()): Promise<Theme[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['name', 'content'], query);
  if (!match) return [];

  return await inLanguage(lang, (language) => sql.unsafe(
    `SELECT * FROM themes WHERE language = ? AND ${match.where} ORDER BY name`, [language, ...match.params]
  ) as Promise<Theme[]>);
}

export async function getStoriesByCategory(category: string, lang = currentContentLanguage()): Promise<Story[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM stories WHERE category = ${category} AND language = ${language} ORDER BY title
  ` as Promise<Story[]>);
}

// --- Extended search functions ---

export interface PersonSearchResult {
  id: string;
  name: string;
  title: string;
  era: string;
  summary: string;
  roles: string[];
}

export async function searchPersons(query: string, lang = currentContentLanguage()): Promise<PersonSearchResult[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['name', 'content'], query);
  if (!match) return [];

  const rows = await inLanguage(lang, (language) => sql.unsafe(
    `SELECT * FROM persons WHERE language = ? AND ${match.where} ORDER BY name`, [language, ...match.params]
  ) as Promise<Person[]>);

  return rows
    .map(row => {
      const data = parsePersonContent(row.content);
      if (!data) return null;
      return {
        id: data.id,
        name: data.name,
        title: data.title,
        era: data.era,
        summary: data.summary,
        roles: data.roles,
      };
    })
    .filter((p): p is PersonSearchResult => p !== null);
}

export interface ProphecySearchResult {
  id: string;
  title: string;
  explanation: string | null;
  category_name: string;
  prophecy_ref: string;
}

export async function searchProphecies(
  query: string,
  lang = currentContentLanguage(),
): Promise<ProphecySearchResult[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['p.title', 'p.explanation', 'c.name'], query);
  if (!match) return [];

  // MySQL: CONCAT i stedet for SQLite's ||-konkatenering
  return await inLanguage(lang, (language) => sql.unsafe(`
    SELECT p.id, p.title, p.explanation, c.name as category_name,
           CONCAT(b.short_name, ' ', p.prophecy_chapter, ':', p.prophecy_verse_start) as prophecy_ref
    FROM prophecies p
    LEFT JOIN prophecy_categories c ON p.category_id = c.id AND c.language = p.language
    LEFT JOIN books b ON p.prophecy_book_id = b.id
    WHERE p.language = ? AND ${match.where}
    ORDER BY p.title
  `, [language, ...match.params]) as Promise<ProphecySearchResult[]>);
}

export interface TimelineSearchResult {
  id: string;
  title: string;
  description: string | null;
  year_display: string | null;
  timeline_type: string;
  period_id: string | null;
}

export async function searchTimelineEvents(
  query: string,
  lang = currentContentLanguage(),
): Promise<TimelineSearchResult[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['title', 'description'], query);
  if (!match) return [];

  const found = await inLanguage(lang, (language) => sql.unsafe(
    `SELECT id, title, description, year_display, timeline_type, period_id
     FROM timeline_events
     WHERE language = ? AND ${match.where}
     ORDER BY sort_order, seq
     LIMIT 20`, [language, ...match.params]
  ) as Promise<TimelineSearchResult[]>);
  // The books tell of the same events on their own timelines: each title once, and the Bible's, which have an address, before the others.
  const isBible = (e: TimelineSearchResult) => e.timeline_type === 'bible';
  const first = new Map<string, TimelineSearchResult>();
  for (const e of [...found.filter(isBible), ...found]) if (!first.has(e.title)) first.set(e.title, e);
  return found.filter((e) => isBible(e) || first.get(e.title) === e);
}

export interface GospelParallelSearchResult {
  id: string;
  title: string;
  notes: string | null;
  section_name: string;
}

export async function searchGospelParallels(
  query: string,
  lang = currentContentLanguage(),
): Promise<GospelParallelSearchResult[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['p.title', 'p.notes', 's.name'], query);
  if (!match) return [];

  return await inLanguage(lang, (language) => sql.unsafe(`
    SELECT p.id, p.title, p.notes, s.name as section_name
    FROM gospel_parallels p
    LEFT JOIN gospel_parallel_sections s ON p.section_id = s.id AND s.language = p.language
    WHERE p.language = ? AND ${match.where}
    ORDER BY p.sort_order
  `, [language, ...match.params]) as Promise<GospelParallelSearchResult[]>);
}

export interface ReadingPlanSearchResult {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  days: number;
}

/** A plan from us with a devotion for each day (#677). */
export const isSeries = (plan: { category: string | null }) => plan.category === 'andakter';

/** The devotional series a theme leads to (#678): the series itself says which themes. */
export const seriesOfTheme = async (theme: string, lang = currentContentLanguage()): Promise<ReadingPlanSearchResult[]> =>
  (await inLanguage(lang, (language) => getSql()`
    SELECT id, name, description, category, days, content FROM reading_plans WHERE category = 'andakter' AND language = ${language} ORDER BY days, seq
  ` as Promise<(ReadingPlanSearchResult & { content: string })[]>)).filter((p) => (JSON.parse(p.content) as { themes?: string[] }).themes?.includes(theme));

export async function searchReadingPlans(
  query: string,
  lang = currentContentLanguage(),
): Promise<ReadingPlanSearchResult[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['name', 'description', 'category'], query);
  if (!match) return [];

  return await inLanguage(lang, (language) => sql.unsafe(
    `SELECT id, name, description, category, days FROM reading_plans
     WHERE language = ? AND ${match.where} ORDER BY name`, [language, ...match.params]
  ) as Promise<ReadingPlanSearchResult[]>);
}

/**
 * Alle leseplaner i språkrekkefølge. `/leseplan` gjorde denne spørringen rått
 * og UTEN språkfilter, så den plukket en tilfeldig rad blant språkene — i
 * praksis de norske. Nettopp den fellen CLAUDE.md advarer mot.
 */
export async function getAllReadingPlansList(lang = currentContentLanguage()): Promise<ReadingPlanSearchResult[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT id, name, description, category, days FROM reading_plans
    WHERE language = ${language} ORDER BY days, seq
  ` as Promise<ReadingPlanSearchResult[]>);
}

/**
 * Én leseplan med dagene sine. `/api/reading-plans/:id` spurte rått uten
 * språkfilter og fikk dermed en tilfeldig rad blant språkene — planen kunne
 * komme tilbake på norsk til en engelsk leser (samme felle som listeruta over).
 */
export async function getReadingPlanById(
  id: string,
  lang = currentContentLanguage(),
): Promise<(ReadingPlanSearchResult & { language: string; readings: unknown[] }) | null> {
  const sql = getSql();
  const [plan] = await inLanguage(lang, (language) => sql`
    SELECT id, name, description, category, days, language, content
    FROM reading_plans WHERE id = ${id} AND language = ${language}
  ` as Promise<(ReadingPlanSearchResult & { language: string; content: string })[]>);
  if (!plan) return null;

  let readings: unknown[] = [];
  try {
    const parsed = JSON.parse(plan.content) as { readings?: unknown[] };
    readings = parsed?.readings ?? [];
  } catch {
    // Ugyldig JSON skal ikke ta ned kallet — planen vises uten dager.
  }
  const { content: _content, ...rest } = plan;
  return { ...rest, readings };
}

export interface ReadingPlanChapters {
  id: string;
  name: string;
  /** Unike kapitler planen dekker, uten dag-inndelingen. */
  chapters: { bookId: number; chapter: number }[];
}

/**
 * Kapittelsettet hver leseplan dekker — grunnlaget for «du mangler 3» på
 * lesekartet (#16).
 *
 * Planene GJENBRUKES framfor en egen liste-datafil: de er allerede kuratert,
 * navngitt og importert per språk, og bærer eksplisitte `{bookId, chapter}`.
 * En parallell datafil ville duplisert kurateringen og lagt til enda en ting å
 * oversette — og ville drevet fra planene over tid.
 *
 * Dag-inndelingen kastes med vilje: en plan er en RUTE gjennom kapitler, mens
 * kartet spør om DEKNING. Rekkefølgen hører til planvisningen, ikke hit.
 */
export async function getReadingPlanChapterSets(
  lang = currentContentLanguage(),
): Promise<ReadingPlanChapters[]> {
  const sql = getSql();
  const rows = await inLanguage(lang, (language) => sql`
    SELECT id, name, content FROM reading_plans WHERE language = ${language} ORDER BY days
  ` as Promise<{ id: string; name: string; content: string }[]>);

  return rows.map((row) => {
    const chapters: { bookId: number; chapter: number }[] = [];
    const seen = new Set<string>();
    try {
      const parsed = JSON.parse(row.content) as {
        readings?: { chapters?: { bookId: number; chapter: number; start?: number }[] }[];
      };
      for (const day of parsed.readings ?? []) {
        for (const ch of day.chapters ?? []) {
          if (ch.start) continue; // Some verses are not the chapter (#677).
          const key = `${ch.bookId}-${ch.chapter}`;
          if (seen.has(key)) continue;
          seen.add(key);
          chapters.push({ bookId: ch.bookId, chapter: ch.chapter });
        }
      }
    } catch {
      // Ugyldig JSON skal ikke ta ned lesekartet — planen teller da null kapitler
      // og faller ut av forslagene av seg selv.
    }
    return { id: row.id, name: row.name, chapters };
  });
}

export interface ImportantWordSearchResult {
  word: string;
  explanation: string;
  book_id: number;
  chapter: number;
  book_short_name: string;
  book_name_no: string;
}

export async function searchImportantWords(
  query: string,
  lang = currentContentLanguage(),
): Promise<ImportantWordSearchResult[]> {
  if (!query || query.length < 2) return [];
  const sql = getSql();

  const match = everyWordIn(['iw.word', 'iw.explanation'], query);
  if (!match) return [];

  return await inLanguage(lang, (language) => sql.unsafe(`
    SELECT iw.word, iw.explanation, iw.book_id, iw.chapter,
           b.short_name as book_short_name, b.name_no as book_name_no
    FROM important_words iw
    JOIN books b ON iw.book_id = b.id
    WHERE iw.language = ? AND ${match.where}
    ORDER BY CAST(iw.word AS BINARY), iw.id
    LIMIT 10
  `, [language, ...match.params]) as Promise<ImportantWordSearchResult[]>);
}

/** The articles of the dictionary with the query in their title. */
export async function searchDictionary(query: string, lang = currentContentLanguage()): Promise<{ id: string; title: string; introduction: string }[]> {
  const asked = query.trim().toLowerCase();
  return asked.length < 2 ? [] : (await getDictionaryList(lang)).filter((a) => a.title.toLowerCase().includes(asked));
}

/** Words with this in the word itself, each once with its shortest explanation: that says least about one chapter (#582). */
export async function getImportantWordsNamed(query: string, lang = currentContentLanguage()): Promise<{ word: string; explanation: string }[]> {
  const match = query.length < 2 ? null : everyWordIn(['word'], query);
  if (!match) return [];
  return await inLanguage(lang, (language) => getSql().unsafe(
    `SELECT word, SUBSTRING_INDEX(GROUP_CONCAT(explanation ORDER BY CHAR_LENGTH(explanation), id SEPARATOR '\\n'), '\\n', 1) AS explanation FROM important_words WHERE language = ? AND ${match.where} GROUP BY word ORDER BY CHAR_LENGTH(word), word LIMIT 20`,
    [language, ...match.params],
  ) as Promise<{ word: string; explanation: string }[]>);
}

export interface NumberSymbolismSearchResult {
  number: number;
  meaning: string;
  description: string;
}

export async function searchNumberSymbolism(
  query: string,
  lang = currentContentLanguage(),
): Promise<NumberSymbolismSearchResult[]> {
  const sql = getSql();

  // Direct number lookup — bypasses the 2-char minimum
  if (/^\d+$/.test(query.trim())) {
    const num = parseInt(query.trim(), 10);
    const [row] = await inLanguage(lang, (language) => sql`
      SELECT * FROM number_symbolism WHERE number = ${num} AND language = ${language}
    ` as Promise<NumberSymbolism[]>);
    if (row) {
      const data = JSON.parse(row.content) as NumberSymbolismData;
      return [{ number: data.number, meaning: data.meaning, description: data.description }];
    }
    return [];
  }

  if (!query || query.length < 2) return [];

  const match = everyWordIn(['content'], query);
  if (!match) return [];

  const rows = await inLanguage(lang, (language) => sql.unsafe(
    `SELECT * FROM number_symbolism WHERE language = ? AND ${match.where} ORDER BY number`,
    [language, ...match.params],
  ) as Promise<NumberSymbolism[]>);

  return rows.map(row => {
    const data = JSON.parse(row.content) as NumberSymbolismData;
    return { number: data.number, meaning: data.meaning, description: data.description };
  });
}

// ============================================================
// Reading texts (lesetekster)
// ============================================================

export interface ReadingText {
  id: number;
  date: string;
  name: string;
  series: string | null;
}

export interface ReadingTextRef {
  id: number;
  reading_text_id: number;
  slot_index: number;
  option_index: number;
  part_index: number;
  title: string | null;
  display_ref: string;
  book_id: number;
  chapter: number;
  verse_start: number;
  verse_end: number | null;
  part_start: string | null;
  part_end: string | null;
  sort_order: number;
}

export interface VerseRange {
  book_id: number;
  chapter: number;
  verse_start: number;
  verse_end: number | null;
  part_start: string | null;
  part_end: string | null;
}

export interface ReadingPart {
  title: string | null;
  /**
   * Stable key for the part: ALL ref markups joined with ';' (with their @source intact).
   * Used as the lookup key in `verses` and as a deterministic identity for the part.
   * Not for direct human display — the UI renders each entry of `refs` separately
   * (so cross-chapter compound refs like "1 Mos 1,1-5; 1,26-2,2" render as two
   * <Reference> links).
   */
  display_ref: string;
  /** Individual ref markups, e.g. ["Apg 16,25-40@dnb2024"] or two for compound. */
  refs: string[];
  ranges: VerseRange[];
}

export interface ReadingOption {
  parts: ReadingPart[];
}

export interface ReadingSlot {
  options: ReadingOption[];
}

export interface ReadingTextWithSlots extends ReadingText {
  slots: ReadingSlot[];
}

export async function getAllReadingTexts(lang = currentContentLanguage()): Promise<ReadingText[]> {
  const sql = getSql();
  return await inLanguage(lang, (language) => sql`
    SELECT * FROM reading_texts WHERE language = ${language} ORDER BY date
  ` as Promise<ReadingText[]>);
}

/**
 * Strip the `[ref:` / `]` envelope but KEEP the @source mapping suffix so callers
 * (e.g. <Reference />) can convert to the user's preferred numbering system.
 *   "[ref:Apg 16,25-40@dnb2024]" → "Apg 16,25-40@dnb2024"
 *   "[ref:Apg 16,25-40@dnb2024|display]" → "Apg 16,25-40@dnb2024"  (drop |display)
 */
function stripRefMarkupToText(markup: string): string {
  const m = markup.match(/^\[ref:([^|\]]+)/);
  if (!m) return markup;
  return m[1]!.trim();
}

function buildSlots(rows: ReadingTextRef[]): ReadingSlot[] {
  const sorted = [...rows].sort((a, b) =>
    a.slot_index - b.slot_index ||
    a.option_index - b.option_index ||
    a.part_index - b.part_index ||
    a.sort_order - b.sort_order,
  );
  const slots: ReadingSlot[] = [];
  for (const r of sorted) {
    while (slots.length <= r.slot_index) slots.push({ options: [] });
    const slot = slots[r.slot_index]!;
    while (slot.options.length <= r.option_index) slot.options.push({ parts: [] });
    const option = slot.options[r.option_index]!;
    while (option.parts.length <= r.part_index) {
      option.parts.push({ title: null, display_ref: '', refs: [], ranges: [] });
    }
    const part = option.parts[r.part_index]!;
    if (part.title === null) part.title = r.title;
    // Each row's display_ref is one [ref:Book ch,vv@source] markup. Multiple distinct
    // markups in the same part = compound cross-chapter ref ("1 Mos 1,1-5;1,26-2,2").
    const refText = stripRefMarkupToText(r.display_ref);
    if (!part.refs.includes(refText)) part.refs.push(refText);
    part.display_ref = part.refs.join(';');
    part.ranges.push({
      book_id: r.book_id,
      chapter: r.chapter,
      verse_start: r.verse_start,
      verse_end: r.verse_end,
      part_start: r.part_start,
      part_end: r.part_end,
    });
  }
  return slots;
}

// reading_text_refs har ingen språkkolonne med vilje: den henger på en
// SURROGAT-id (reading_text_id), så forelderraden gir språket (se schema.ts).
export async function getReadingTextById(id: number): Promise<ReadingTextWithSlots | undefined> {
  const sql = getSql();
  const [text] = await sql`SELECT * FROM reading_texts WHERE id = ${id}` as ReadingText[];
  if (!text) return undefined;
  const refs = await sql`
    SELECT * FROM reading_text_refs WHERE reading_text_id = ${id} ORDER BY slot_index, option_index, part_index, sort_order
  ` as ReadingTextRef[];
  return { ...text, slots: buildSlots(refs) };
}

/** The name of a reading day without its spacing: the source writes «Julenatt/Ottesang» two ways. */
const readingNameKey = (name: string) => name.replace(/\s+/g, '').toLowerCase();

/** Readings with their references. The same day entered twice in the source is given once. */
function withSlots(texts: ReadingText[], refs: ReadingTextRef[]): ReadingTextWithSlots[] {
  const byText = Map.groupBy(refs, (r) => r.reading_text_id);
  const result: ReadingTextWithSlots[] = [];
  const seen = new Set<string>();
  for (const text of texts) {
    const own = byText.get(text.id) ?? [];
    const key = [text.date, readingNameKey(text.name), text.series, ...own.map((r) => r.display_ref)].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...text, slots: buildSlots(own) });
  }
  return result;
}

/** The readings of one date. */
export async function getReadingTextsByDate(
  date: string,
  lang = currentContentLanguage(),
): Promise<ReadingTextWithSlots[]> {
  const sql = getSql();
  const texts = await inLanguage(lang, (language) => sql`
    SELECT * FROM reading_texts WHERE date = ${date} AND language = ${language} ORDER BY id
  ` as Promise<ReadingText[]>);
  if (texts.length === 0) return [];
  const refs = await sql`
    SELECT r.* FROM reading_text_refs r JOIN reading_texts t ON t.id = r.reading_text_id
    WHERE t.date = ${date} ORDER BY r.slot_index, r.option_index, r.part_index, r.sort_order
  ` as ReadingTextRef[];
  return withSlots(texts, refs);
}

/** Every reading, with its references. */
export async function getReadingTextsWithSlots(lang = currentContentLanguage()): Promise<ReadingTextWithSlots[]> {
  const texts = await getAllReadingTexts(lang);
  if (texts.length === 0) return [];
  const refs = await getSql()`
    SELECT * FROM reading_text_refs ORDER BY slot_index, option_index, part_index, sort_order
  ` as ReadingTextRef[];
  return withSlots(texts, refs);
}

/**
 * Innholdsspråkene lesedagen finnes på — grunnlaget for hreflang-klyngen (#45).
 *
 * `reading_texts` er norsk-spesifikt innhold og ligger bare på `nb`, så en
 * generisk klynge over alle åtte språk annonserte sju 404-er per dato. Her
 * spørres det som ER i basen, slik at et importert språk slår gjennom uten
 * kodeendring — samme prinsipp som `contentLanguages()` i importøren.
 */
export async function getReadingTextLanguages(date: string): Promise<string[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT DISTINCT language FROM reading_texts WHERE date = ${date}
  ` as { language: string }[];
  return rows.map((r) => r.language);
}

/**
 * Innholdsspråkene lesetekster i det hele tatt finnes på (#76).
 *
 * Samme spørsmål som over, uten datoen: brukt av `/lesetekster` når lista er
 * tom fordi språket mangler innholdet, for å kunne peke leseren på utgaven som
 * HAR det. Spørres av basen av samme grunn — et importert språk slår gjennom
 * uten kodeendring.
 */
export async function getReadingTextContentLanguages(): Promise<string[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT DISTINCT language FROM reading_texts
  ` as { language: string }[];
  return rows.map((r) => r.language);
}

export async function getTodaysReadingTexts(lang = currentContentLanguage()): Promise<ReadingTextWithSlots[]> {
  const today = new Date().toISOString().substring(0, 10);
  return getReadingTextsByDate(today, lang);
}

export async function getReadingTextsByChapter(bookId: number, chapter: number, lang = currentContentLanguage()): Promise<{
  id: number;
  name: string;
  date: string;
  title: string | null;
  display_ref: string;
  verse_start: number;
  verse_end: number | null;
}[]> {
  const sql = getSql();
  // Språket filtreres på FORELDEREN (reading_texts), som eier språkkolonnen.
  return await inLanguage(lang, (language) => sql`
    SELECT t.id, t.name, t.date, r.title, r.display_ref, r.verse_start, r.verse_end
    FROM reading_text_refs r
    JOIN reading_texts t ON r.reading_text_id = t.id
    WHERE r.book_id = ${bookId} AND r.chapter = ${chapter} AND t.language = ${language}
    ORDER BY t.date
  ` as Promise<any[]>);
}

export async function searchReadingTexts(
  query: string,
  lang = currentContentLanguage(),
): Promise<{ id: number; name: string; date: string; series: string | null }[]> {
  const sql = getSql();
  const match = everyWordIn(['name'], query);
  if (!match) return [];

  return await inLanguage(lang, (language) => sql.unsafe(
    `SELECT * FROM reading_texts WHERE language = ? AND ${match.where} ORDER BY date LIMIT 50`,
    [language, ...match.params],
  ) as Promise<any[]>);
}
