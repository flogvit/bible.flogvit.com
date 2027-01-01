// Import-pipeline for bibelinnhold: ../free-bible/generate/ → MySQL.
// Port av bibel/scripts/import-bible.ts fra better-sqlite3 til Bun.sql
// (samme innhold, samme inkrementelle hash-logikk, samme stats-rapportering).
//
// Kjør: bun scripts/import-bible.ts [--full]
//   --full tømmer alle innholdstabeller (tilsvarer sletting av bible.db i
//   originalen) og reimporterer alt.
//
// Hver import-seksjon kjører i sin egen transaksjon (sql.begin) slik at et
// krasj ikke etterlater en halvskrevet seksjon.

// FIRST: the kvn this process loads must be the one in $FREE_BIBLE_DIR (#227).
import './kvn-fresh-guard.ts';
import * as fs from 'fs';
import * as path from 'path';
import type { SQL } from 'bun';
import { getSql, closeSql } from '../src/lib/db.ts';
import { ensureSchema } from '../src/lib/schema.ts';
import {
  FREE_BIBLE_DIR,
  computeHash,
  updateContentHash,
  incrementSyncVersion,
  getSyncVersion,
  filled,
  fileIn,
} from './import-utils.ts';
import { DEFAULT_CONTENT_LANGUAGE, isLanguageCode } from '../src/lib/lang.ts';
import { booksData } from '../src/lib/books-data.ts';
import { getChapterVerseCount } from '../src/lib/verse-counts.ts';
import {
  pruneDanglingRefs,
  pruneReportIsEmpty,
  formatPruneReport,
  pruneDanglingJsonVerseRefs,
  jsonPruneReportIsEmpty,
  formatJsonPruneReport,
} from '../src/lib/verse-refs.ts';
import { prunePersonRefs, personPruneReportIsEmpty, formatPersonPruneReport } from '../src/lib/person-refs.ts';
import { syncPersonLinks } from '../src/lib/person-links.ts';
import { syncPersonRefBooks, refBooksSyncIsEmpty, formatRefBooksSync } from '../src/lib/blob-forfilter.ts';
import { CONTENT_TABLES, CONTENT_SOURCES, contentSourceReport } from '../src/lib/content-sources.ts';
import { parseReadingRefMarkup, unknownMappingSystem } from '../src/lib/reading-ref.ts';
import { IMPORTED_BIBLES, OSNB_NUMBERED } from '../src/lib/editions.ts';
import { checkEdition, READER_TEXT_RULES, toOsnbNumbering, versesWithInlineNotes } from '../src/lib/edition-import.ts';

// The kvn CODE that moved and sliced the text (the guard above made it the one
// in $FREE_BIBLE_DIR). A new slicer changes stored text without a new mapping
// (#220: Darby's braced titles), so its content is part of a harvested
// edition's hash. The mappings are in the hash already, each by its own file.
const KVN_SRC_HASH = (() => {
  const dir = path.join(import.meta.dir, '..', 'node_modules', '@free-bible', 'kvn', 'src');
  const files = fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.ts')).sort();
  return computeHash(files.map((f) => f + '\n' + fs.readFileSync(path.join(dir, f), 'utf-8')).join('\n'));
})();
import type { RawVerse } from '../src/lib/edition-import.ts';
import { loadRawMappingUncached } from '../src/lib/verse-mapper.ts';
import {
  anchorChapterSections,
  COMMENTARY_IMPORT_RULES,
  osnbTranslator,
  parseCommentaryChapter,
  type CommentaryLanguageIndex,
  type CommentaryWorkMeta,
  modernDirectory,
  commentaryImports,
} from '../src/lib/commentary.ts';
import { howAreYouKey } from '../src/lib/how-are-you-key.ts';
import { searchWordsKey, type NamedPassage, type SearchWords } from '../src/lib/search-words.ts';
import { TIMELINE_IMPORT_RULES, timelineEventId, type TimelineOwner } from '../src/lib/timeline.ts';

// Kilde for bibelinnhold: FREE_BIBLE_DIR (se import-utils.ts). Standard er
// ../free-bible relativt til cwd, som er en symlink til det ekte free-bible-repoet.
const GENERATE_PATH = path.join(FREE_BIBLE_DIR, 'generate');
console.log(`Kilde: ${GENERATE_PATH}`);

/**
 * Språkene en innholdstype har innhold for, lest fra
 * `generate/<type>/<språk>/`. DISKEN er kilden — ikke en liste i koden — slik at
 * et nytt språk bare er en ny katalog (free-bibles translate.ts oversetter fra
 * `nb` til `<språk>` i nøyaktig denne strukturen). Kataloger som ikke er
 * velformede språkkoder hoppes over: samme mappe kan inneholde hjelpeskript og
 * arbeidskataloger (f.eks. `gospel_parallels/temp_verify`).
 *
 * Gulvet importeres først, resten alfabetisk — deterministisk rekkefølge gjør
 * loggen sammenlignbar mellom kjøringer.
 */
function contentLanguages(type: string): string[] {
  const dir = path.join(GENERATE_PATH, type);
  if (!fs.existsSync(dir)) return [];
  const langs = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && isLanguageCode(e.name))
    .map((e) => e.name)
    .sort();
  return langs.sort((a, b) => {
    if (a === DEFAULT_CONTENT_LANGUAGE) return -1;
    if (b === DEFAULT_CONTENT_LANGUAGE) return 1;
    return a.localeCompare(b);
  });
}

/** Logg-prefiks som gjør det tydelig hvilket språk en linje gjelder. */
const forLang = (lang: string) => `  [${lang}]`;

// Parse command line arguments
const args = process.argv.slice(2);
const isFullImport = args.includes('--full');

// Lista bor i src/lib/editions.ts — sitemap-stiene trenger den også,
// og de bygges uten database. Hver oppføring må gjennom porten (#200): lisensen
// bekreftet mot kilden, og KVN-mappingen verifisert mot teksten. Det som
// avvises importeres ikke, tas ut av basen om det lå der, og importen
// avslutter med 1 — en liste som lover en utgave vi ikke kan publisere skal
// stoppe deployen, ikke bli en stille 404 på /oversettelser/<id>.
const REFUSED: string[] = [];
// Verses whose text carries a translator's note (#207); their chapter is not imported.
const INLINE_NOTES: string[] = [];
const BIBLES: readonly string[] = IMPORTED_BIBLES.filter((id) => {
  const gate = checkEdition(id, path.join(FREE_BIBLE_DIR, 'generate'), (m) => {
    try {
      return loadRawMappingUncached(m);
    } catch {
      return null;
    }
  });
  if (!gate.ok) REFUSED.push(gate.reason);
  return gate.ok;
});
for (const reason of REFUSED) console.error(`AVVIST: ${reason}`);

// Statistikk per innholdstype: nøkkel, etikett i sammendraget, og nøkkelen
// slettinger føres under i `deleted`. Rekkefølgen er sammendragstabellens.
// Lesetekster står ikke i tabellen, men teller med i totalen.
const STAT_ROWS = [
  ['chapters', 'Kapitler', 'kapitler'],
  ['bibleEditions', 'Oversettelser', 'oversettelser'],
  ['word4word', 'Word4word', 'word4word'],
  ['references', 'Referanser', 'referanser'],
  ['bookSummaries', 'Boksammendrag', 'boksammendrag'],
  ['bookContext', 'Bokkontekst', 'bokkontekst'],
  ['chapterSummaries', 'Kapittelsammendrag', 'kapittelsammendrag'],
  ['chapterContext', 'Kapittelkontekst', 'kapittelkontekst'],
  ['importantWords', 'Viktige ord', 'viktige ord-kapitler'],
  ['versePrayers', 'Vers-bønn', 'vers-bønn'],
  ['verseSermons', 'Vers-andakt', 'vers-andakt'],
  ['themes', 'Temaer', 'temaer'],
  ['dictionary', 'Ordartikler', 'ordartikler'],
  ['confessions', 'Bekjennelser', 'bekjennelser'],
  ['timeline', 'Tidslinje', 'tidslinje'],
  ['prophecies', 'Profetier', 'profetier'],
  ['persons', 'Personer', 'personer'],
  ['chapterInsights', 'Kapittel-innsikter', 'kapittel-innsikter'],
  ['dailyVerses', 'Dagens vers', 'dagens vers'],
  ['readingPlans', 'Leseplaner', 'leseplaner'],
  ['gospelParallels', 'Evangelieparalleller', 'evangelieparalleller'],
  ['stories', 'Bibelhistorier', 'historier'],
  ['numberSymbolism', 'Tallsymbolikk', 'tall'],
  ['days', 'Dager', 'dager'],
  ['searchWords', 'Søkeord', 'søkeord'],
  ['howAreYou', 'Hvordan har du det', 'språk'],
  ['verseWorks', 'Verk', 'verk'],
  ['commentary', 'Kommentarer', 'kommentar-kapitler'],
] as const;

type Stat = { updated: number; unchanged: number };
type StatKey = (typeof STAT_ROWS)[number][0] | 'readingTexts';

const stats = Object.fromEntries(
  [...STAT_ROWS.map(([key]) => key), 'readingTexts'].map((key) => [key, { updated: 0, unchanged: 0 }]),
) as Record<StatKey, Stat>;

const deleted: Record<string, number> = {};

const sql = getSql();

// In-memory cache of content_hashes (lastes én gang) — erstatter originalens
// per-fil SELECT i better-sqlite3, som ville gitt ~70k runder mot MySQL.
const hashCache = new Map<string, string>();
const hashKey = (contentType: string, contentKey: string, language: string) =>
  `${contentType}\u0000${contentKey}\u0000${language}`;

function hasContentChangedCached(
  contentType: string,
  contentKey: string,
  newHash: string,
  language: string = DEFAULT_CONTENT_LANGUAGE,
): boolean {
  return hashCache.get(hashKey(contentType, contentKey, language)) !== newHash;
}

/**
 * Er innholdet uendret siden forrige import? Da telles det som uendret, og
 * kalleren hopper over det. En full import regner alt som endret.
 */
function unchanged(
  stat: Stat,
  contentType: string,
  contentKey: string,
  newHash: string,
  language: string = DEFAULT_CONTENT_LANGUAGE,
): boolean {
  if (isFullImport || hasContentChangedCached(contentType, contentKey, newHash, language)) return false;
  stat.unchanged++;
  return true;
}

async function setContentHash(
  db: SQL,
  contentType: string,
  contentKey: string,
  hash: string,
  language: string = DEFAULT_CONTENT_LANGUAGE,
): Promise<void> {
  await updateContentHash(db, contentType, contentKey, hash, language);
  hashCache.set(hashKey(contentType, contentKey, language), hash);
}

/**
 * Remove rows from a table where the key column value no longer has a matching file on disk.
 * Also cleans up content_hashes for removed entries.
 *
 * Oppryddingen er SPRÅK-SCOPET: den sammenligner bare mot filene som finnes for
 * `language`. Uten det ville en import av ett språk slettet alle rader for de
 * andre språkene, siden nøklene deres ikke finnes i denne språkkatalogen.
 *
 * `keyColumns` kan være flere kolonner (f.eks. `book_id`, `chapter`); nøkkelen
 * settes da sammen med bindestrek, akkurat som `content_key` skrives.
 */
async function cleanupRemovedEntries(
  db: SQL,
  table: string,
  keyColumns: string | string[],
  diskKeys: Set<string>,
  contentType: string,
  label: string,
  language: string = DEFAULT_CONTENT_LANGUAGE,
): Promise<void> {
  const columns = Array.isArray(keyColumns) ? keyColumns : [keyColumns];
  const rows = (await db.unsafe(
    `SELECT DISTINCT ${columns.join(', ')} FROM ${table} WHERE language = ?`,
    [language],
  )) as Record<string, string | number>[];
  const toDelete: { key: string; values: (string | number)[] }[] = [];

  for (const row of rows) {
    const values = columns.map((c) => row[c] as string | number);
    const key = values.map(String).join('-');
    if (!diskKeys.has(key)) {
      toDelete.push({ key, values });
    }
  }

  if (toDelete.length > 0) {
    const where = columns.map((c) => `${c} = ?`).join(' AND ');
    for (const { key, values } of toDelete) {
      await db.unsafe(`DELETE FROM ${table} WHERE ${where} AND language = ?`, [...values, language]);
      await db`
        DELETE FROM content_hashes
        WHERE content_type = ${contentType} AND content_key = ${key} AND language = ${language}
      `;
      hashCache.delete(hashKey(contentType, key, language));
    }
    deleted[label] = (deleted[label] ?? 0) + toDelete.length;
    console.log(`${forLang(language)} Slettet ${toDelete.length} ${label} som ikke lenger finnes på disk`);
  }
}


console.log('Oppretter database-skjema...');
await ensureSchema(sql);

// For full import: tøm eksisterende innholdstabeller (originalen slettet
// SQLite-filen; i MySQL tømmer vi tabellene i stedet).
if (isFullImport) {
  console.log('Full import modus - tømmer eksisterende innholdstabeller...');
  for (const table of CONTENT_TABLES) {
    await sql.unsafe(`TRUNCATE TABLE ${table}`).simple();
  }
} else {
  console.log('Inkrementell import modus - oppdaterer kun endret innhold...');
  const rows = (await sql`
    SELECT content_type, content_key, content_hash, language FROM content_hashes
  `) as { content_type: string; content_key: string; content_hash: string; language: string }[];
  for (const row of rows) {
    hashCache.set(hashKey(row.content_type, row.content_key, row.language), row.content_hash);
  }
}

// Bokliste. KAPITTELANTALLET STÅR IKKE HER — det bor i `books-data.ts` og
// hentes derfra under (#46).
//
// Denne lista hadde sitt eget `chapters`, og de to var uenige om Joel: 3 her,
// 4 i `books-data.ts`. Ingenting så ødelagt ut, for de to leses fra hver sin
// kant — sitemapen og kapittelruta går på `books-data.ts` (og `/nb/joel/4`
// svarer 200), mens `reference-parser.ts` går på `books`-TABELLEN og avviste
// «Joel 4:1» med «Joel har 3 kapitler». En bidragsyter på /bidra fikk altså
// nei på en referanse siden serverte.
//
// Den norske versifiseringen følger hebraisk (Joel 4 kapitler, Malaki 3), og
// det er `verses` enig i. `verse-integrity.test.ts` holder de tre sannhetene —
// `books-data.ts`, `books.chapters` og `verses` — låst til hverandre.
const books = [
  { id: 1, name: 'Genesis', name_no: '1. Mosebok', short_name: '1Mos', testament: 'OT' },
  { id: 2, name: 'Exodus', name_no: '2. Mosebok', short_name: '2Mos', testament: 'OT' },
  { id: 3, name: 'Leviticus', name_no: '3. Mosebok', short_name: '3Mos', testament: 'OT' },
  { id: 4, name: 'Numbers', name_no: '4. Mosebok', short_name: '4Mos', testament: 'OT' },
  { id: 5, name: 'Deuteronomy', name_no: '5. Mosebok', short_name: '5Mos', testament: 'OT' },
  { id: 6, name: 'Joshua', name_no: 'Josva', short_name: 'Jos', testament: 'OT' },
  { id: 7, name: 'Judges', name_no: 'Dommerne', short_name: 'Dom', testament: 'OT' },
  { id: 8, name: 'Ruth', name_no: 'Rut', short_name: 'Rut', testament: 'OT' },
  { id: 9, name: '1 Samuel', name_no: '1. Samuel', short_name: '1Sam', testament: 'OT' },
  { id: 10, name: '2 Samuel', name_no: '2. Samuel', short_name: '2Sam', testament: 'OT' },
  { id: 11, name: '1 Kings', name_no: '1. Kongebok', short_name: '1Kong', testament: 'OT' },
  { id: 12, name: '2 Kings', name_no: '2. Kongebok', short_name: '2Kong', testament: 'OT' },
  { id: 13, name: '1 Chronicles', name_no: '1. Krønikebok', short_name: '1Krøn', testament: 'OT' },
  { id: 14, name: '2 Chronicles', name_no: '2. Krønikebok', short_name: '2Krøn', testament: 'OT' },
  { id: 15, name: 'Ezra', name_no: 'Esra', short_name: 'Esr', testament: 'OT' },
  { id: 16, name: 'Nehemiah', name_no: 'Nehemja', short_name: 'Neh', testament: 'OT' },
  { id: 17, name: 'Esther', name_no: 'Ester', short_name: 'Est', testament: 'OT' },
  { id: 18, name: 'Job', name_no: 'Job', short_name: 'Job', testament: 'OT' },
  { id: 19, name: 'Psalms', name_no: 'Salmene', short_name: 'Sal', testament: 'OT' },
  { id: 20, name: 'Proverbs', name_no: 'Ordspråkene', short_name: 'Ord', testament: 'OT' },
  { id: 21, name: 'Ecclesiastes', name_no: 'Forkynneren', short_name: 'Fork', testament: 'OT' },
  { id: 22, name: 'Song of Solomon', name_no: 'Høysangen', short_name: 'Høy', testament: 'OT' },
  { id: 23, name: 'Isaiah', name_no: 'Jesaja', short_name: 'Jes', testament: 'OT' },
  { id: 24, name: 'Jeremiah', name_no: 'Jeremia', short_name: 'Jer', testament: 'OT' },
  { id: 25, name: 'Lamentations', name_no: 'Klagesangene', short_name: 'Klag', testament: 'OT' },
  { id: 26, name: 'Ezekiel', name_no: 'Esekiel', short_name: 'Esek', testament: 'OT' },
  { id: 27, name: 'Daniel', name_no: 'Daniel', short_name: 'Dan', testament: 'OT' },
  { id: 28, name: 'Hosea', name_no: 'Hosea', short_name: 'Hos', testament: 'OT' },
  { id: 29, name: 'Joel', name_no: 'Joel', short_name: 'Joel', testament: 'OT' },
  { id: 30, name: 'Amos', name_no: 'Amos', short_name: 'Amos', testament: 'OT' },
  { id: 31, name: 'Obadiah', name_no: 'Obadja', short_name: 'Ob', testament: 'OT' },
  { id: 32, name: 'Jonah', name_no: 'Jona', short_name: 'Jona', testament: 'OT' },
  { id: 33, name: 'Micah', name_no: 'Mika', short_name: 'Mika', testament: 'OT' },
  { id: 34, name: 'Nahum', name_no: 'Nahum', short_name: 'Nah', testament: 'OT' },
  { id: 35, name: 'Habakkuk', name_no: 'Habakkuk', short_name: 'Hab', testament: 'OT' },
  { id: 36, name: 'Zephaniah', name_no: 'Sefanja', short_name: 'Sef', testament: 'OT' },
  { id: 37, name: 'Haggai', name_no: 'Haggai', short_name: 'Hag', testament: 'OT' },
  { id: 38, name: 'Zechariah', name_no: 'Sakarja', short_name: 'Sak', testament: 'OT' },
  { id: 39, name: 'Malachi', name_no: 'Malaki', short_name: 'Mal', testament: 'OT' },
  { id: 40, name: 'Matthew', name_no: 'Matteus', short_name: 'Matt', testament: 'NT' },
  { id: 41, name: 'Mark', name_no: 'Markus', short_name: 'Mark', testament: 'NT' },
  { id: 42, name: 'Luke', name_no: 'Lukas', short_name: 'Luk', testament: 'NT' },
  { id: 43, name: 'John', name_no: 'Johannes', short_name: 'Joh', testament: 'NT' },
  { id: 44, name: 'Acts', name_no: 'Apostlenes gjerninger', short_name: 'Apg', testament: 'NT' },
  { id: 45, name: 'Romans', name_no: 'Romerne', short_name: 'Rom', testament: 'NT' },
  { id: 46, name: '1 Corinthians', name_no: '1. Korinter', short_name: '1Kor', testament: 'NT' },
  { id: 47, name: '2 Corinthians', name_no: '2. Korinter', short_name: '2Kor', testament: 'NT' },
  { id: 48, name: 'Galatians', name_no: 'Galaterne', short_name: 'Gal', testament: 'NT' },
  { id: 49, name: 'Ephesians', name_no: 'Efeserne', short_name: 'Ef', testament: 'NT' },
  { id: 50, name: 'Philippians', name_no: 'Filipperne', short_name: 'Fil', testament: 'NT' },
  { id: 51, name: 'Colossians', name_no: 'Kolosserne', short_name: 'Kol', testament: 'NT' },
  { id: 52, name: '1 Thessalonians', name_no: '1. Tessaloniker', short_name: '1Tess', testament: 'NT' },
  { id: 53, name: '2 Thessalonians', name_no: '2. Tessaloniker', short_name: '2Tess', testament: 'NT' },
  { id: 54, name: '1 Timothy', name_no: '1. Timoteus', short_name: '1Tim', testament: 'NT' },
  { id: 55, name: '2 Timothy', name_no: '2. Timoteus', short_name: '2Tim', testament: 'NT' },
  { id: 56, name: 'Titus', name_no: 'Titus', short_name: 'Tit', testament: 'NT' },
  { id: 57, name: 'Philemon', name_no: 'Filemon', short_name: 'Filem', testament: 'NT' },
  { id: 58, name: 'Hebrews', name_no: 'Hebreerne', short_name: 'Hebr', testament: 'NT' },
  { id: 59, name: 'James', name_no: 'Jakob', short_name: 'Jak', testament: 'NT' },
  { id: 60, name: '1 Peter', name_no: '1. Peter', short_name: '1Pet', testament: 'NT' },
  { id: 61, name: '2 Peter', name_no: '2. Peter', short_name: '2Pet', testament: 'NT' },
  { id: 62, name: '1 John', name_no: '1. Johannes', short_name: '1Joh', testament: 'NT' },
  { id: 63, name: '2 John', name_no: '2. Johannes', short_name: '2Joh', testament: 'NT' },
  { id: 64, name: '3 John', name_no: '3. Johannes', short_name: '3Joh', testament: 'NT' },
  { id: 65, name: 'Jude', name_no: 'Judas', short_name: 'Jud', testament: 'NT' },
  { id: 66, name: 'Revelation', name_no: 'Åpenbaringen', short_name: 'Åp', testament: 'NT' },
];

// Importer bøker
console.log('Importerer bøker...');
await sql.begin(async (tx) => {
  for (const book of books) {
    const chapters = booksData.find((b) => b.id === book.id)?.chapters;
    if (chapters == null) {
      console.error(`Bok ${book.id} (${book.short_name}) mangler i books-data.ts — kapittelantall er ukjent.`);
      process.exit(1);
    }
    await tx`
      REPLACE INTO books (id, name, name_no, short_name, testament, chapters)
      VALUES (${book.id}, ${book.name}, ${book.name_no}, ${book.short_name}, ${book.testament}, ${chapters})
    `;
  }
});

// Importer vers med hash-sjekk
console.log('Importerer vers...');

async function importVerses(bible: string): Promise<void> {
  const biblePath = path.join(GENERATE_PATH, 'bibles_raw', bible);
  if (!fs.existsSync(biblePath)) {
    console.log(`  Hopper over ${bible} (ikke funnet)`);
    return;
  }
  if (!(OSNB_NUMBERED as readonly string[]).includes(bible)) {
    await importRenumbered(bible, biblePath);
    return;
  }

  await sql.begin(async (tx) => {
    const bookDirs = fs.readdirSync(biblePath).filter((f) => !f.startsWith('.'));

    for (const bookDir of bookDirs) {
      const bookId = parseInt(bookDir);
      if (isNaN(bookId)) continue;

      const bookPath = path.join(biblePath, bookDir);
      const chapterFiles = fs.readdirSync(bookPath).filter((f) => f.endsWith('.json'));

      for (const chapterFile of chapterFiles) {
        const chapterPath = path.join(bookPath, chapterFile);
        const chapterId = parseInt(chapterFile.replace('.json', ''));
        const content = fs.readFileSync(chapterPath, 'utf-8');
        const contentHash = computeHash(content);
        const contentKey = `${bible}-${bookId}-${chapterId}`;

        // Check if content has changed
        if (unchanged(stats.chapters, 'chapter', contentKey, contentHash)) continue;

        // Content changed - update
        const verses = JSON.parse(content) as RawVerse[];
        // A note written into the verse text is refused (#207): the chapter keeps
        // what it had, and the import ends with 1.
        const noted = versesWithInlineNotes(verses);
        if (noted.length) {
          INLINE_NOTES.push(...noted.map((r) => `${bible} ${r}`));
          continue;
        }
        await tx`DELETE FROM verses WHERE book_id = ${bookId} AND chapter = ${chapterId} AND bible = ${bible}`;
        if (verses.length > 0) {
          const placeholders = verses.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
          const params = verses.flatMap((v) => [
            v.bookId,
            v.chapterId,
            v.verseId,
            v.text,
            bible,
            v.versions ? JSON.stringify(v.versions) : null,
            v.footnotes ? JSON.stringify(v.footnotes) : null,
          ]);
          await tx.unsafe(
            `REPLACE INTO verses (book_id, chapter, verse, text, bible, versions, footnotes) VALUES ${placeholders}`,
            params,
          );
        }
        await setContentHash(tx, 'chapter', contentKey, contentHash);
        stats.chapters.updated++;
      }
    }
  });
}

// A fixed statement: only the number of rows varies, every value is a parameter.
const INSERT_VERSES = 'INSERT INTO verses (book_id, chapter, verse, text, bible, versions, footnotes, strongs) VALUES ';
const VERSE_ROW = '(?, ?, ?, ?, ?, ?, ?, ?)';

/**
 * En høstet oversettelse (#200): hele teksten leses, flyttes til osnb-adresser
 * gjennom KVN-mappingen, og skrives på nytt når teksten ELLER mappingen er
 * endret — en rettet mapping flytter vers selv om ingen tekst er endret.
 */
async function importRenumbered(bible: string, biblePath: string): Promise<void> {
  const files: string[] = [];
  for (const bookDir of fs.readdirSync(biblePath).filter((f) => /^\d+$/.test(f)).sort((a, b) => +a - +b)) {
    const bookPath = path.join(biblePath, bookDir);
    for (const f of fs.readdirSync(bookPath).filter((f) => f.endsWith('.json')).sort((a, b) => parseInt(a) - parseInt(b))) {
      files.push(path.join(bookPath, f));
    }
  }
  const contents = files.map((f) => fs.readFileSync(f, 'utf-8'));
  const mapping = loadRawMappingUncached(bible);
  const osnb = loadRawMappingUncached('osnb');
  const contentHash = computeHash(contents.join('\n') + JSON.stringify(mapping.map) + JSON.stringify(osnb.map) + `rules:${READER_TEXT_RULES}` + `kvn:${KVN_SRC_HASH}`);
  if (unchanged(stats.chapters, 'chapter', `${bible}-all`, contentHash)) return;

  const raw = contents.flatMap((c) => JSON.parse(c) as RawVerse[]);
  const noted = versesWithInlineNotes(raw);
  if (noted.length) {
    // Refused as a whole (#207): the edition keeps what it had.
    INLINE_NOTES.push(...noted.map((r) => `${bible} ${r}`));
    return;
  }
  const { verses, merged, split, placeholders } = toOsnbNumbering(raw, mapping, osnb);
  if (placeholders.length) console.log(`  ${bible}: plassholdere fra kilden utelatt: ${placeholders.join(', ')}`);
  const outside = verses.filter((v) => v.verse < 1 || v.verse > (getChapterVerseCount(v.book, v.chapter) ?? 0));
  console.log(
    `  ${bible}: ${raw.length} vers → ${verses.length} osnb-vers` +
      (merged ? `, ${merged} slått sammen` : '') +
      (split ? `, ${split} delt` : '') +
      (outside.length ? `, ${outside.length} utenfor osnbs kapitler (beholdt)` : ''),
  );

  await sql.begin(async (tx) => {
    await tx`DELETE FROM verses WHERE bible = ${bible}`;
    for (let i = 0; i < verses.length; i += 500) {
      const batch = verses.slice(i, i + 500);
      await tx.unsafe(
        INSERT_VERSES + Array(batch.length).fill(VERSE_ROW).join(', '),
        batch.flatMap((v) => [
          v.book,
          v.chapter,
          v.verse,
          v.text,
          bible,
          v.versions ? JSON.stringify(v.versions) : null,
          v.footnotes ? JSON.stringify(v.footnotes) : null,
          v.strongs ? JSON.stringify(v.strongs) : null,
        ]),
      );
    }
    await setContentHash(tx, 'chapter', `${bible}-all`, contentHash);
  });
  stats.chapters.updated++;
}

for (const bible of BIBLES) {
  console.log(`  Importerer ${bible}...`);
  await importVerses(bible);
}

// Importer oversettelses-metadata (meta.json + license.json per oversettelse)
console.log('Importerer oversettelses-metadata...');

// `translation`-nøkkelen i fila leses ikke: id-en er KATALOGNAVNET (`bible`),
// slik free-bibles skjema også slår fast. Et felt kunne vært uenig med
// katalogen uten at noe merket det.
interface RawBibleMeta {
  name?: { native?: string; en?: string };
  abbreviation?: string;
  language?: { iso639_1?: string; iso639_3?: string; script?: string; direction?: string };
  year?: { published?: number };
  philosophy?: string;
  tradition?: string;
  body?: string;
  coverage?: { testament?: string; books?: number; chapters?: number; verses?: number };
}

interface RawBibleLicense {
  license?: string;
  spdx?: string;
}

for (const bible of BIBLES) {
  const metaPath = path.join(GENERATE_PATH, 'bibles_raw', bible, 'meta.json');
  if (!fs.existsSync(metaPath)) {
    console.log(`  Hopper over ${bible} (ingen meta.json)`);
    continue;
  }

  // license.json finnes bare for oversettelser der lisensen er kartlagt eksternt —
  // egne tekster (osnb/osnn) og grunntekstene har den ikke.
  const licensePath = path.join(GENERATE_PATH, 'bibles_raw', bible, 'license.json');
  const metaContent = fs.readFileSync(metaPath, 'utf-8');
  const licenseContent = fs.existsSync(licensePath) ? fs.readFileSync(licensePath, 'utf-8') : null;
  // Links to an audiobook, one per chapter (#587); few editions have one.
  const audioPath = path.join(GENERATE_PATH, 'bibles_raw', bible, 'audio.json');
  const audioContent = fs.existsSync(audioPath) ? JSON.stringify(JSON.parse(fs.readFileSync(audioPath, 'utf-8'))) : null;
  const contentHash = computeHash(metaContent + (licenseContent ?? '') + (audioContent ?? ''));

  if (unchanged(stats.bibleEditions, 'bible_edition', bible, contentHash)) continue;

  try {
    const meta = JSON.parse(metaContent) as RawBibleMeta;
    const license = licenseContent ? (JSON.parse(licenseContent) as RawBibleLicense) : null;

    await sql.begin(async (tx) => {
      await tx`
        REPLACE INTO bible_editions (
          id, name_native, name_en, abbreviation,
          lang_iso639_1, lang_iso639_3, script, direction,
          philosophy, tradition, body, year_published,
          testament, books, chapters, verses,
          license_name, license_spdx, meta, license, audio
        ) VALUES (
          ${bible},
          ${meta.name?.native ?? meta.name?.en ?? bible},
          ${meta.name?.en ?? null},
          ${meta.abbreviation ?? null},
          ${meta.language?.iso639_1 ?? null},
          ${meta.language?.iso639_3 ?? null},
          ${meta.language?.script ?? null},
          ${meta.language?.direction ?? 'ltr'},
          ${meta.philosophy ?? null},
          ${meta.tradition ?? null},
          ${meta.body ?? null},
          ${meta.year?.published ?? null},
          ${meta.coverage?.testament ?? null},
          ${meta.coverage?.books ?? null},
          ${meta.coverage?.chapters ?? null},
          ${meta.coverage?.verses ?? null},
          ${license?.license ?? null},
          ${license?.spdx ?? null},
          ${metaContent},
          ${licenseContent},
          ${audioContent}
        )
      `;
      await setContentHash(tx, 'bible_edition', bible, contentHash);
      stats.bibleEditions.updated++;
    });
    console.log(`  ${bible}: ${meta.name?.native ?? bible}${licenseContent ? ' (med lisens)' : ''}`);
  } catch (e) {
    console.error(`Ugyldig JSON i bibles_raw/${bible}:`, e);
  }
}

// Fjern utgaver vi ikke lenger importerer tekst for, så info-sidene ikke henger
// igjen for en oversettelse som er tatt ut. Egen opprydding her framfor
// cleanupRemovedEntries, som er språk-scopet — denne tabellen har ingen
// language-kolonne.
await sql.begin(async (tx) => {
  const rows = (await tx`SELECT id FROM bible_editions`) as { id: string }[];
  // Bare det som er TATT UT av lista fjernes. En avvist utgave (#200) blir
  // liggende som den var: avvisningen kan komme av en utdatert free-bible-klone,
  // og da skal ikke OSNB forsvinne fra basen — importen feiler i stedet.
  const listed = IMPORTED_BIBLES as readonly string[];
  const stale = rows.map((r) => r.id).filter((id) => !listed.includes(id));
  for (const id of stale) {
    await tx`DELETE FROM bible_editions WHERE id = ${id}`;
    // Teksten går med: en avvist utgave (#200) skal ikke kunne nås med ?bible=.
    await tx`DELETE FROM verses WHERE bible = ${id}`;
    await tx`DELETE FROM content_hashes WHERE content_type = 'chapter' AND content_key LIKE ${`${id}-%`}`;
    await tx`DELETE FROM content_hashes WHERE content_type = 'bible_edition' AND content_key = ${id}`;
    hashCache.delete(hashKey('bible_edition', id, DEFAULT_CONTENT_LANGUAGE));
  }
  if (stale.length > 0) {
    deleted['oversettelser'] = stale.length;
    console.log(`  Slettet ${stale.length} oversettelser som ikke lenger importeres`);
  }
});

// Importer word4word
console.log('Importerer word4word...');

interface RawWord {
  wordId: number;
  word: string;
  original?: string;
  pronunciation?: string;
  explanation?: string;
}

async function importWord4Word(original: string, lang: string): Promise<void> {
  const word4wordPath = path.join(GENERATE_PATH, 'word4word', original, lang);
  if (!fs.existsSync(word4wordPath)) {
    console.log(`  Hopper over word4word for ${original}/${lang} (ikke funnet)`);
    return;
  }

  const bibleValue = `${original}-${lang}`;

  await sql.begin(async (tx) => {
    const bookDirs = fs.readdirSync(word4wordPath).filter((f) => !f.startsWith('.'));

    for (const bookDir of bookDirs) {
      const bookId = parseInt(bookDir);
      if (isNaN(bookId)) continue;

      const bookPath = path.join(word4wordPath, bookDir);
      const chapterDirs = fs.readdirSync(bookPath).filter((f) => !f.startsWith('.'));

      for (const chapterDir of chapterDirs) {
        const chapterId = parseInt(chapterDir);
        if (isNaN(chapterId)) continue;

        const chapterPath = path.join(bookPath, chapterDir);
        const verseFiles = fs.readdirSync(chapterPath).filter((f) => f.endsWith('.json'));

        for (const verseFile of verseFiles) {
          const verseId = parseInt(verseFile.replace('.json', ''));
          if (isNaN(verseId)) continue;

          const versePath = path.join(chapterPath, verseFile);
          const content = fs.readFileSync(versePath, 'utf-8');
          const contentHash = computeHash(content);
          const contentKey = `${bibleValue}-${bookId}-${chapterId}-${verseId}`;

          // Check if content has changed
          if (unchanged(stats.word4word, 'word4word', contentKey, contentHash)) continue;

          // Content changed - update
          const data = JSON.parse(content) as { words?: RawWord[] }[];
          await tx`
            DELETE FROM word4word
            WHERE book_id = ${bookId} AND chapter = ${chapterId} AND verse = ${verseId} AND bible = ${bibleValue}
          `;

          const words = Array.isArray(data) ? data[0]?.words : undefined;
          if (words && words.length > 0) {
            const placeholders = words.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
            const params = words.flatMap((wordData) => [
              bookId,
              chapterId,
              verseId,
              wordData.wordId,
              wordData.word,
              wordData.original || null,
              wordData.pronunciation || null,
              wordData.explanation || null,
              bibleValue,
            ]);
            await tx.unsafe(
              `REPLACE INTO word4word (book_id, chapter, verse, word_index, word, original, pronunciation, explanation, bible) VALUES ${placeholders}`,
              params,
            );
          }
          await setContentHash(tx, 'word4word', contentKey, contentHash);
          stats.word4word.updated++;
        }
      }
    }
  });
}

// word4word er scopet av `bible` (= <grunntekst>-<språk>), ikke av language-
// kolonnen — men språkene under hver grunntekst leses fra disk, som ellers.
const originals = ['tanach', 'sblgnt'];
for (const original of originals) {
  for (const lang of contentLanguages(path.join('word4word', original))) {
    console.log(`${forLang(lang)} Importerer word4word for ${original}...`);
    await importWord4Word(original, lang);
  }
}

// Importer referanser
console.log('Importerer referanser...');

interface RawReference {
  bookId: number;
  chapterId: number;
  fromVerseId?: number | null;
  toVerseId?: number | null;
  text?: string;
}

for (const lang of contentLanguages('references')) {
  const refsPath = path.join(GENERATE_PATH, 'references', lang);

  console.log(`${forLang(lang)} Importerer referanser...`);
  await sql.begin(async (tx) => {
    const bookDirs = fs.readdirSync(refsPath).filter((f) => !f.startsWith('.'));

    for (const bookDir of bookDirs) {
      const bookId = parseInt(bookDir);
      if (isNaN(bookId)) continue;

      const bookPath = path.join(refsPath, bookDir);
      const chapterDirs = fs.readdirSync(bookPath).filter((f) => !f.startsWith('.'));

      for (const chapterDir of chapterDirs) {
        const chapterId = parseInt(chapterDir);
        if (isNaN(chapterId)) continue;

        const chapterPath = path.join(bookPath, chapterDir);
        const verseFiles = fs.readdirSync(chapterPath).filter((f) => f.endsWith('.json'));

        for (const verseFile of verseFiles) {
          const verseId = parseInt(verseFile.replace('.json', ''));
          if (isNaN(verseId)) continue;

          const versePath = path.join(chapterPath, verseFile);
          const content = fs.readFileSync(versePath, 'utf-8');
          const contentHash = computeHash(content);
          // Språket ligger både i nøkkelen og i language-kolonnen. Redundant,
          // men bevisst: referanse-nøklene har alltid hatt prefikset, og å bytte
          // format ville gjort alle 10k+ hasher ugyldige og utløst en full
          // reimport av referansene uten at noe innhold var endret.
          const contentKey = `ref-${lang}-${bookId}-${chapterId}-${verseId}`;

          // Check if content has changed
          if (unchanged(stats.references, 'reference', contentKey, contentHash, lang)) continue;

          // Content changed - update
          const data = JSON.parse(content) as { references?: RawReference[] };
          await tx`
            DELETE FROM references_
            WHERE from_book_id = ${bookId} AND from_chapter = ${chapterId} AND from_verse = ${verseId} AND language = ${lang}
          `;

          if (data.references) {
            for (const ref of data.references) {
              const fromVerse = ref.fromVerseId;
              const toVerse = ref.toVerseId ?? fromVerse;

              if (fromVerse == null) {
                console.error(`Missing fromVerseId in ${versePath}:`, JSON.stringify(ref));
                process.exit(1);
              }

              try {
                await tx`
                  INSERT INTO references_ (from_book_id, from_chapter, from_verse, to_book_id, to_chapter, to_verse_start, to_verse_end, description, language)
                  VALUES (${bookId}, ${chapterId}, ${verseId}, ${ref.bookId}, ${ref.chapterId}, ${fromVerse}, ${toVerse}, ${ref.text || null}, ${lang})
                `;
              } catch (e) {
                console.error(`Error importing reference from ${versePath}:`, JSON.stringify(ref), e);
                process.exit(1);
              }
            }
          }
          await setContentHash(tx, 'reference', contentKey, contentHash, lang);
          stats.references.updated++;
        }
      }
    }
  });
}

// Innholdsslagene der hver fil ER én rad: nøkkelen står i filnavnet
// (`<bok>.md`, `<bok>-<kap>.md`, `<bok>-<kap>-<vers>.txt`), og teksten lagres
// som den er. `keyOf` gir tallene i nøkkelen, eller null for en fil som ikke
// er innhold; `content_key` er tallene satt sammen med bindestrek.
async function importTextFiles(
  label: string,
  source: string,
  ext: string,
  keyOf: (file: string) => number[] | null,
  contentType: string,
  stat: Stat,
  insert: (tx: SQL, key: number[], content: string, lang: string) => Promise<unknown>,
): Promise<void> {
  console.log(`Importerer ${label}...`);
  for (const lang of contentLanguages(source)) {
    const dir = path.join(GENERATE_PATH, source, lang);
    const before = stat.updated;
    await sql.begin(async (tx) => {
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(ext))) {
        const key = keyOf(file);
        if (!key) continue;

        const content = fs.readFileSync(path.join(dir, file), 'utf-8');
        const contentHash = computeHash(content);
        const contentKey = key.join('-');

        if (unchanged(stat, contentType, contentKey, contentHash, lang)) continue;

        await insert(tx, key, content, lang);
        await setContentHash(tx, contentType, contentKey, contentHash, lang);
        stat.updated++;
      }
    });
    console.log(`${forLang(lang)} ${stat.updated - before} oppdatert`);
  }
}

// `parseInt` leser tallet foran `.md` og ignorerer resten, som før.
const bookFile = (file: string) => {
  const bookId = parseInt(file);
  return isNaN(bookId) ? null : [bookId];
};
const numberedFile = (pattern: RegExp) => (file: string) => file.match(pattern)?.slice(1).map(Number) ?? null;
const chapterFile = numberedFile(/^(\d+)-(\d+)\.md$/);
const verseFile = numberedFile(/^(\d+)-(\d+)-(\d+)\.txt$/);

await importTextFiles('boksammendrag', 'book_summaries', '.md', bookFile, 'book_summary', stats.bookSummaries,
  (tx, [bookId], content, lang) =>
    tx`REPLACE INTO book_summaries (book_id, summary, language) VALUES (${bookId}, ${content}, ${lang})`,
);
await importTextFiles('bokkontekst', 'book_context', '.md', bookFile, 'book_context', stats.bookContext,
  (tx, [bookId], content, lang) =>
    tx`REPLACE INTO book_context (book_id, context, language) VALUES (${bookId}, ${content}, ${lang})`,
);
await importTextFiles('kapittelsammendrag', 'chapter_summaries', '.md', chapterFile, 'chapter_summary', stats.chapterSummaries,
  (tx, [bookId, chapter], content, lang) => tx`
    REPLACE INTO chapter_summaries (book_id, chapter, summary, language)
    VALUES (${bookId}, ${chapter}, ${content}, ${lang})
  `,
);
await importTextFiles('kapittelkontekst', 'chapter_context', '.md', chapterFile, 'chapter_context', stats.chapterContext,
  (tx, [bookId, chapter], content, lang) => tx`
    REPLACE INTO chapter_context (book_id, chapter, context, language)
    VALUES (${bookId}, ${chapter}, ${content}, ${lang})
  `,
);

// Importer viktige ord
console.log('Importerer viktige ord...');
for (const lang of contentLanguages('important_words')) {
  const importantWordsPath = path.join(GENERATE_PATH, 'important_words', lang);
  const before = stats.importantWords.updated;
  await sql.begin(async (tx) => {
    const files = fs.readdirSync(importantWordsPath).filter((f) => f.endsWith('.json'));
    const keysOnDisk = new Set<string>();

    for (const file of files) {
      const match = file.match(/^(\d+)-(\d+)\.json$/);
      if (!match) continue;

      const bookId = parseInt(match[1]!);
      const chapter = parseInt(match[2]!);
      keysOnDisk.add(`${bookId}-${chapter}`);

      const filePath = path.join(importantWordsPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = `${bookId}-${chapter}`;

      if (unchanged(stats.importantWords, 'important_words', contentKey, contentHash, lang)) continue;

      let entries: unknown;
      try {
        entries = JSON.parse(content);
      } catch (e) {
        console.error(`  Ugyldig JSON i ${lang}/${file}: ${e}`);
        continue;
      }
      if (!Array.isArray(entries)) {
        console.error(`  ${lang}/${file}: forventet en liste, fikk ${typeof entries} — hoppet over`);
        continue;
      }

      await tx`
        DELETE FROM important_words
        WHERE book_id = ${bookId} AND chapter = ${chapter} AND language = ${lang}
      `;
      let dropped = 0;
      for (const entry of entries) {
        const word = typeof entry?.word === 'string' ? entry.word.trim() : '';
        const explanation = typeof entry?.explanation === 'string' ? entry.explanation.trim() : '';
        if (!word || !explanation) {
          dropped++;
          continue;
        }
        await tx`
          INSERT INTO important_words (book_id, chapter, word, explanation, article, person, language)
          VALUES (${bookId}, ${chapter}, ${word}, ${explanation}, ${typeof entry.article === 'string' ? entry.article : null}, ${typeof entry.person === 'string' ? entry.person : null}, ${lang})
        `;
      }
      if (dropped > 0) {
        console.error(`  ${lang}/${file}: ${dropped} oppføring(er) manglet word/explanation — kastet`);
      }
      await setContentHash(tx, 'important_words', contentKey, contentHash, lang);
      stats.importantWords.updated++;
    }

    // Et kapittel som mister kildefila skal miste radene sine. free-bible
    // sletter filer som inneholder et dårlig modellsvar (Salme 5 sto med
    // «Dette kapittelet eksisterer ikke i Bibelen»); uten dette passet ble
    // slettingen der aldri til en sletting her.
    await cleanupRemovedEntries(
      tx,
      'important_words',
      ['book_id', 'chapter'],
      keysOnDisk,
      'important_words',
      'viktige ord-kapitler',
      lang,
    );
  });
  console.log(`${forLang(lang)} ${stats.importantWords.updated - before} oppdatert`);
}

await importTextFiles('vers-bønn', 'verse_prayer', '.txt', verseFile, 'verse_prayer', stats.versePrayers,
  (tx, [bookId, chapter, verse], content, lang) => tx`
    REPLACE INTO verse_prayers (book_id, chapter, verse, prayer, language)
    VALUES (${bookId}, ${chapter}, ${verse}, ${content}, ${lang})
  `,
);
await importTextFiles('vers-andakt', 'verse_sermon', '.txt', verseFile, 'verse_sermon', stats.verseSermons,
  (tx, [bookId, chapter, verse], content, lang) => tx`
    REPLACE INTO verse_sermons (book_id, chapter, verse, sermon, language)
    VALUES (${bookId}, ${chapter}, ${verse}, ${content}, ${lang})
  `,
);

// Importer temaer
console.log('Importerer temaer...');
for (const lang of contentLanguages('themes')) {
  const themesPath = path.join(GENERATE_PATH, 'themes', lang);
  const before = stats.themes.updated;
  await sql.begin(async (tx) => {
    const jsonFiles = filled(themesPath, '.json');
    const txtFiles = filled(themesPath, '.txt');

    for (const file of jsonFiles) {
      const name = file.replace('.json', '');
      const filePath = fileIn(themesPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = name;

      if (unchanged(stats.themes, 'theme', contentKey, contentHash, lang)) continue;

      try {
        JSON.parse(content);
        await tx`REPLACE INTO themes (name, content, language) VALUES (${name}, ${content}, ${lang})`;
        await setContentHash(tx, 'theme', contentKey, contentHash, lang);
        stats.themes.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }

    for (const file of txtFiles) {
      const name = file.replace('.txt', '');
      const filePath = fileIn(themesPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = name;

      if (unchanged(stats.themes, 'theme', contentKey, contentHash, lang)) continue;

      await tx`REPLACE INTO themes (name, content, language) VALUES (${name}, ${content}, ${lang})`;
      await setContentHash(tx, 'theme', contentKey, contentHash, lang);
      stats.themes.updated++;
    }

    // Cleanup: remove themes that no longer exist on disk
    const themeKeysOnDisk = new Set([
      ...jsonFiles.map((f) => f.replace('.json', '')),
      ...txtFiles.map((f) => f.replace('.txt', '')),
    ]);
    await cleanupRemovedEntries(tx, 'themes', 'name', themeKeysOnDisk, 'theme', 'temaer', lang);
  });
  console.log(`${forLang(lang)} ${stats.themes.updated - before} oppdatert`);
}

// The articles that say more about the important words (#614).
console.log('Importerer ordartikler...');
for (const lang of contentLanguages('dictionary')) {
  const dictionaryPath = path.join(GENERATE_PATH, 'dictionary', lang);
  const before = stats.dictionary.updated;
  await sql.begin(async (tx) => {
    const names = filled(dictionaryPath, '.json').map((f) => f.slice(0, -5));
    for (const name of names) {
      const content = fs.readFileSync(fileIn(dictionaryPath, `${name}.json`), 'utf-8');
      const contentHash = computeHash(content);
      if (unchanged(stats.dictionary, 'dictionary', name, contentHash, lang)) continue;
      JSON.parse(content);
      await tx`REPLACE INTO dictionary_articles (name, content, language) VALUES (${name}, ${content}, ${lang})`;
      await setContentHash(tx, 'dictionary', name, contentHash, lang);
      stats.dictionary.updated++;
    }
    await cleanupRemovedEntries(tx, 'dictionary_articles', 'name', new Set(names), 'dictionary', 'ordartikler', lang);
  });
  console.log(`${forLang(lang)} ${stats.dictionary.updated - before} oppdatert`);
}

// The confessions of the churches (#668).
console.log('Importerer bekjennelser...');
for (const lang of contentLanguages('confessions')) {
  const confessionsPath = path.join(GENERATE_PATH, 'confessions', lang);
  const before = stats.confessions.updated;
  await sql.begin(async (tx) => {
    const names = filled(confessionsPath, '.json').map((f) => f.slice(0, -5));
    for (const name of names) {
      const content = fs.readFileSync(fileIn(confessionsPath, `${name}.json`), 'utf-8');
      const contentHash = computeHash(content);
      if (unchanged(stats.confessions, 'confessions', name, contentHash, lang)) continue;
      JSON.parse(content);
      await tx`REPLACE INTO confessions (name, content, language) VALUES (${name}, ${content}, ${lang})`;
      await setContentHash(tx, 'confessions', name, contentHash, lang);
      stats.confessions.updated++;
    }
    await cleanupRemovedEntries(tx, 'confessions', 'name', new Set(names), 'confessions', 'bekjennelser', lang);
  });
  console.log(`${forLang(lang)} ${stats.confessions.updated - before} oppdatert`);
}

// Importer tidslinje (bible, world, books)
console.log('Importerer tidslinje...');

const timelineDir = (lang: string) => path.join(GENERATE_PATH, 'timeline', lang);

function readAllTimelineFiles(timelineBaseDir: string): string {
  let combined = '';
  const dirs = ['events', 'world', 'books'];
  for (const dir of dirs) {
    const dirPath = path.join(timelineBaseDir, dir);
    if (fs.existsSync(dirPath)) {
      const files = fs.readdirSync(dirPath).filter((f) => f.endsWith('.json')).sort();
      for (const file of files) {
        combined += fs.readFileSync(path.join(dirPath, file), 'utf-8');
      }
    }
  }
  return combined;
}

interface RawTimelineRef {
  book: number;
  chapter: number;
  verse?: number;
  verseStart?: number;
  verseEnd?: number;
}

interface RawTimelineEvent {
  id: string;
  title: string;
  description?: string;
  year?: number;
  year_display?: string;
  period?: string;
  importance?: string;
  sort_order: number;
  region?: string;
  section?: string;
  references?: RawTimelineRef[];
}

/** The ids of the language that is being read, and those one timeline used twice. */
const timelineIds = new Set<string>();
let usedTwice: string[] = [];

/**
 * Én hendelse med referansene sine. Bibel- og verdenstidslinjen har perioder og
 * regioner; bok-tidslinjen har bok og seksjon — og der bærer referansene ikke
 * boka selv, den er fila de står i.
 */
async function insertTimelineEvent(
  tx: SQL,
  event: RawTimelineEvent,
  timelineType: 'bible' | 'world' | 'books',
  place: { periodId: string | null; region: string | null; bookId: number | null; sectionId: string | null },
  language: string,
): Promise<void> {
  const owner: TimelineOwner = timelineType === 'books' ? place.bookId! : timelineType;
  const id = timelineEventId(event.id, owner, timelineIds);
  if (!id.endsWith(event.id)) usedTwice.push(id);
  // INSERT, and not REPLACE: an id that is there already is an event about to be lost.
  await tx`
    INSERT INTO timeline_events (id, title, description, year, year_display, period_id, importance, sort_order, timeline_type, region, book_id, section_id, language)
    VALUES (${id}, ${event.title}, ${event.description || null}, ${event.year || null}, ${event.year_display || null}, ${place.periodId}, ${event.importance || 'minor'}, ${event.sort_order}, ${timelineType}, ${place.region}, ${place.bookId}, ${place.sectionId}, ${language})
  `;
  for (const ref of event.references ?? []) {
    const verseStart = ref.verseStart ?? ref.verse ?? 1;
    const verseEnd = ref.verseEnd ?? ref.verse ?? verseStart;
    const bookId = timelineType === 'books' ? place.bookId : ref.book;
    await tx`
      INSERT INTO timeline_references (event_id, book_id, chapter, verse_start, verse_end, language)
      VALUES (${id}, ${bookId}, ${ref.chapter}, ${verseStart}, ${verseEnd}, ${language})
    `;
  }
}

async function importTimelineType(
  tx: SQL,
  type: 'bible' | 'world',
  subDir: string,
  lang: string,
): Promise<{ periods: number; events: number }> {
  const dirPath = path.join(timelineDir(lang), subDir);
  const periodsFile = path.join(dirPath, 'periods.json');
  if (!fs.existsSync(periodsFile)) return { periods: 0, events: 0 };

  const periodsData = JSON.parse(fs.readFileSync(periodsFile, 'utf-8'));
  let periodOrder = 0;
  for (const period of periodsData.periods) {
    await tx`
      REPLACE INTO timeline_periods (id, timeline_type, name, color, description, sort_order, language)
      VALUES (${period.id}, ${type}, ${period.name}, ${period.color || null}, ${period.description || null}, ${periodOrder++}, ${lang})
    `;
  }

  let totalEvents = 0;
  for (const period of periodsData.periods) {
    if (period.eventsFile) {
      // eventsFile is like "events/creation.json" or "world/creation.json" - extract just the filename
      const eventFileName = path.basename(period.eventsFile);
      const eventsPath = path.join(dirPath, eventFileName);
      if (fs.existsSync(eventsPath)) {
        const eventsData = JSON.parse(fs.readFileSync(eventsPath, 'utf-8'));
        if (eventsData.events) {
          for (const event of eventsData.events) {
            await insertTimelineEvent(tx, event, type, {
              periodId: event.period || null,
              region: event.region || null,
              bookId: null,
              sectionId: null,
            }, lang);
            totalEvents++;
          }
        }
      }
    }
  }

  return { periods: periodsData.periods.length, events: totalEvents };
}

async function importBookTimelines(tx: SQL, lang: string): Promise<{ books: number; sections: number; events: number }> {
  const booksDir = path.join(timelineDir(lang), 'books');
  if (!fs.existsSync(booksDir)) return { books: 0, sections: 0, events: 0 };

  const bookFiles = fs.readdirSync(booksDir).filter((f) => f.endsWith('.json')).sort((a, b) => {
    return parseInt(a.replace('.json', '')) - parseInt(b.replace('.json', ''));
  });

  let totalSections = 0;
  let totalEvents = 0;

  for (const file of bookFiles) {
    const filePath = path.join(booksDir, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const bookId = data.book;

    // Import sections
    if (data.sections) {
      let sectionOrder = 0;
      for (const section of data.sections) {
        await tx`
          REPLACE INTO timeline_book_sections (id, book_id, title, chapter_start, chapter_end, description, sort_order, language)
          VALUES (${section.id}, ${bookId}, ${section.title}, ${section.chapter_start}, ${section.chapter_end}, ${section.description || null}, ${sectionOrder++}, ${lang})
        `;
        totalSections++;
      }
    }

    // Import events
    if (data.events) {
      for (const event of data.events) {
        await insertTimelineEvent(tx, event, 'books', {
          periodId: null,
          region: null,
          bookId,
          sectionId: event.section || null,
        }, lang);
        totalEvents++;
      }
    }
  }

  return { books: bookFiles.length, sections: totalSections, events: totalEvents };
}

for (const lang of contentLanguages('timeline')) {
  const combinedContent = readAllTimelineFiles(timelineDir(lang));
  const contentHash = computeHash(`rules:${TIMELINE_IMPORT_RULES}` + combinedContent);

  if (isFullImport || hasContentChangedCached('timeline', 'data', contentHash, lang)) {
    timelineIds.clear();
    usedTwice = [];
    await sql.begin(async (tx) => {
      // Tidslinjen importeres i sin helhet, men bare for DETTE språket — en
      // usscopet DELETE ville tømt de andre språkene.
      await tx`DELETE FROM timeline_references WHERE language = ${lang}`;
      await tx`DELETE FROM timeline_events WHERE language = ${lang}`;
      await tx`DELETE FROM timeline_periods WHERE language = ${lang}`;
      await tx`DELETE FROM timeline_book_sections WHERE language = ${lang}`;

      // Import bible timeline
      const bible = await importTimelineType(tx, 'bible', 'events', lang);
      console.log(`${forLang(lang)} Bibel: ${bible.periods} perioder, ${bible.events} hendelser`);

      // Import world timeline
      const world = await importTimelineType(tx, 'world', 'world', lang);
      console.log(`${forLang(lang)} Verden: ${world.periods} perioder, ${world.events} hendelser`);

      // Import book timelines
      const bookResult = await importBookTimelines(tx, lang);
      console.log(`${forLang(lang)} Bøker: ${bookResult.books} bøker, ${bookResult.sections} seksjoner, ${bookResult.events} hendelser`);
      if (usedTwice.length) console.log(`${forLang(lang)} Same id twice in free-bible, both kept: ${usedTwice.join(', ')}`);

      const totalEvents = bible.events + world.events + bookResult.events;
      await setContentHash(tx, 'timeline', 'data', contentHash, lang);
      stats.timeline.updated += totalEvents;
    });
  } else {
    const rows = (await sql`
      SELECT COUNT(*) as count FROM timeline_events WHERE language = ${lang}
    `) as { count: number | bigint }[];
    const eventCount = Number(rows[0]?.count ?? 0);
    console.log(`${forLang(lang)} Uendret (${eventCount} hendelser)`);
    stats.timeline.unchanged += eventCount;
  }
}

// Importer profetier
console.log('Importerer profetier...');
for (const lang of contentLanguages('prophecies')) {
  const propheciesPath = path.join(GENERATE_PATH, 'prophecies', lang, 'prophecies.json');
  if (!fs.existsSync(propheciesPath)) continue;

  const content = fs.readFileSync(propheciesPath, 'utf-8');
  const contentHash = computeHash(content);

  if (isFullImport || hasContentChangedCached('prophecies', 'data', contentHash, lang)) {
    await sql.begin(async (tx) => {
      const prophecyData = JSON.parse(content);

      // Bare dette språkets rader — se kommentaren i tidslinje-importen.
      await tx`DELETE FROM prophecy_fulfillments WHERE language = ${lang}`;
      await tx`DELETE FROM prophecies WHERE language = ${lang}`;
      await tx`DELETE FROM prophecy_categories WHERE language = ${lang}`;

      if (prophecyData.categories) {
        for (const category of prophecyData.categories) {
          await tx`
            REPLACE INTO prophecy_categories (id, name, description, language)
            VALUES (${category.id}, ${category.name}, ${category.description || null}, ${lang})
          `;
        }
        console.log(`${forLang(lang)} Importerte ${prophecyData.categories.length} kategorier`);
      }

      if (prophecyData.prophecies) {
        for (const prophecy of prophecyData.prophecies) {
          await tx`
            REPLACE INTO prophecies (id, category_id, title, explanation, prophecy_book_id, prophecy_chapter, prophecy_verse_start, prophecy_verse_end, language)
            VALUES (${prophecy.id}, ${prophecy.category}, ${prophecy.title}, ${prophecy.explanation || null}, ${prophecy.prophecy.bookId}, ${prophecy.prophecy.chapter}, ${prophecy.prophecy.verseStart}, ${prophecy.prophecy.verseEnd}, ${lang})
          `;

          if (prophecy.fulfillments && prophecy.fulfillments.length > 0) {
            for (const fulfillment of prophecy.fulfillments) {
              await tx`
                INSERT INTO prophecy_fulfillments (prophecy_id, book_id, chapter, verse_start, verse_end, language)
                VALUES (${prophecy.id}, ${fulfillment.bookId}, ${fulfillment.chapter}, ${fulfillment.verseStart}, ${fulfillment.verseEnd}, ${lang})
              `;
            }
          }
        }
        console.log(`${forLang(lang)} Importerte ${prophecyData.prophecies.length} profetier`);
      }

      await setContentHash(tx, 'prophecies', 'data', contentHash, lang);
      stats.prophecies.updated++;
    });
  } else {
    stats.prophecies.unchanged++;
  }
}

// What a reader can call a passage, and words that mean the same (#404). One
// document per language in db_meta: read whole or not at all, and never by a query.
console.log('Importerer søkeord...');
const searchWordsPath = path.join(GENERATE_PATH, 'search_words');
if (fs.existsSync(searchWordsPath)) {
  const readWords = (file: string) => JSON.parse(fs.readFileSync(path.join(searchWordsPath, file), 'utf-8'));
  const places = readWords('passages.json') as Record<string, Omit<NamedPassage, 'names'>>;
  for (const lang of fs.readdirSync(searchWordsPath).map((f) => f.replace('.json', '')).filter(isLanguageCode).sort()) {
    const { names, ...words } = readWords(`${lang}.json`) as Omit<SearchWords, 'passages'> & { names: Record<string, string[]> };
    const passages = Object.entries(names).map(([id, called]) => ({ ...places[id]!, names: called }));
    const content = JSON.stringify({ ...words, passages } satisfies SearchWords);
    const contentHash = computeHash(content);
    if (unchanged(stats.searchWords, 'search_words', lang, contentHash, lang)) continue;
    await sql.begin(async (tx) => {
      await tx`REPLACE INTO db_meta (\`key\`, value) VALUES (${searchWordsKey(lang)}, ${content})`;
      await setContentHash(tx, 'search_words', lang, contentHash, lang);
      stats.searchWords.updated++;
    });
  }
  console.log(`  Importerte ${stats.searchWords.updated} språk (${stats.searchWords.unchanged} uendret)`);
}

// «How are you?» (#523). The verses are only named in it; the words come from the Bible.
console.log('Importerer «Hvordan har du det?»...');
const howAreYouPath = path.join(GENERATE_PATH, 'how_are_you');
if (fs.existsSync(howAreYouPath)) {
  for (const lang of fs.readdirSync(howAreYouPath).map((f) => f.replace('.json', '')).filter(isLanguageCode).sort()) {
    const content = JSON.stringify(JSON.parse(fs.readFileSync(path.join(howAreYouPath, `${lang}.json`), 'utf-8')));
    const contentHash = computeHash(content);
    if (unchanged(stats.howAreYou, 'how_are_you', lang, contentHash, lang)) continue;
    await sql.begin(async (tx) => {
      await tx`REPLACE INTO db_meta (\`key\`, value) VALUES (${howAreYouKey(lang)}, ${content})`;
      await setContentHash(tx, 'how_are_you', lang, contentHash, lang);
      stats.howAreYou.updated++;
    });
  }
  console.log(`  Importerte ${stats.howAreYou.updated} språk (${stats.howAreYou.unchanged} uendret)`);
}

// Importer personer
console.log('Importerer personer...');
for (const lang of contentLanguages('persons')) {
  const personsPath = path.join(GENERATE_PATH, 'persons', lang);
  const before = stats.persons.updated;
  await sql.begin(async (tx) => {
    const files = filled(personsPath, '.json');

    for (const file of files) {
      const name = file.replace('.json', '');
      const filePath = fileIn(personsPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = name;

      if (unchanged(stats.persons, 'person', contentKey, contentHash, lang)) continue;

      try {
        JSON.parse(content);
        await tx`REPLACE INTO persons (name, content, language) VALUES (${name}, ${content}, ${lang})`;
        await setContentHash(tx, 'person', contentKey, contentHash, lang);
        stats.persons.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }
    console.log(`${forLang(lang)} Importerte ${stats.persons.updated - before} personer`);

    // Cleanup: remove persons that no longer exist on disk
    const personKeysOnDisk = new Set(files.map((f) => f.replace('.json', '')));
    await cleanupRemovedEntries(tx, 'persons', 'name', personKeysOnDisk, 'person', 'personer', lang);
  });
}

// Importer kapittel-innsikter
console.log('Importerer kapittel-innsikter...');
for (const lang of contentLanguages('chapter_insights')) {
  const chapterInsightsPath = path.join(GENERATE_PATH, 'chapter_insights', lang);
  const before = stats.chapterInsights.updated;
  await sql.begin(async (tx) => {
    const files = fs.readdirSync(chapterInsightsPath).filter((f) => f.endsWith('.json'));

    for (const file of files) {
      const match = file.match(/^(\d+)-(\d+)\.json$/);
      if (!match) continue;

      const bookId = parseInt(match[1]!);
      const chapter = parseInt(match[2]!);

      const filePath = path.join(chapterInsightsPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = `${bookId}-${chapter}`;

      if (unchanged(stats.chapterInsights, 'chapter_insight', contentKey, contentHash, lang)) continue;

      try {
        const insight = JSON.parse(content);
        await tx`
          REPLACE INTO chapter_insights (book_id, chapter, type, content, language)
          VALUES (${bookId}, ${chapter}, ${insight.type}, ${content}, ${lang})
        `;
        await setContentHash(tx, 'chapter_insight', contentKey, contentHash, lang);
        stats.chapterInsights.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }
    console.log(`${forLang(lang)} Importerte ${stats.chapterInsights.updated - before} kapittel-innsikter`);
  });
}

// Importer dagens vers
console.log('Importerer dagens vers...');
for (const lang of contentLanguages('daily_verse')) {
  const dailyVersePath = path.join(GENERATE_PATH, 'daily_verse', lang);
  await sql.begin(async (tx) => {
    const yearFiles = fs.readdirSync(dailyVersePath).filter((f) => f.endsWith('.json'));

    for (const file of yearFiles) {
      const filePath = path.join(dailyVersePath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = file.replace('.json', '');

      if (unchanged(stats.dailyVerses, 'daily_verse', contentKey, contentHash, lang)) continue;

      const yearData = JSON.parse(content);

      if (yearData.verses) {
        for (const verse of yearData.verses) {
          // Parse ref format: "book:chapter:verse" or "book:chapter:verseStart-verseEnd"
          const refParts = (verse.ref as string).split(':');
          const bookId = parseInt(refParts[0]!);
          const chapter = parseInt(refParts[1]!);
          const versePart = refParts[2]!;

          let verseStart: number;
          let verseEnd: number;

          if (versePart.includes('-')) {
            const [start, end] = versePart.split('-');
            verseStart = parseInt(start!);
            verseEnd = parseInt(end!);
          } else {
            verseStart = parseInt(versePart);
            verseEnd = verseStart;
          }

          await tx`
            REPLACE INTO daily_verses (date, book_id, chapter, verse_start, verse_end, note, language)
            VALUES (${verse.date}, ${bookId}, ${chapter}, ${verseStart}, ${verseEnd}, ${verse.note || null}, ${lang})
          `;
        }
      }

      await setContentHash(tx, 'daily_verse', contentKey, contentHash, lang);
      stats.dailyVerses.updated++;
    }
    console.log(`${forLang(lang)} Importerte ${stats.dailyVerses.updated} årsfiler (${stats.dailyVerses.unchanged} uendret)`);
  });
}

// Importer leseplaner
console.log('Importerer leseplaner...');
for (const lang of contentLanguages('reading_plans')) {
  const readingPlansPath = path.join(GENERATE_PATH, 'reading_plans', lang);
  const before = stats.readingPlans.updated;
  await sql.begin(async (tx) => {
    const planFiles = filled(readingPlansPath, '.json').filter((f) => f !== 'index.json');

    for (const file of planFiles) {
      const filePath = fileIn(readingPlansPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = file.replace('.json', '');

      if (unchanged(stats.readingPlans, 'reading_plan', contentKey, contentHash, lang)) continue;

      try {
        const plan = JSON.parse(content);
        await tx`
          REPLACE INTO reading_plans (id, name, description, category, days, content, language)
          VALUES (${plan.id}, ${plan.name}, ${plan.description || null}, ${plan.category || null}, ${plan.days}, ${content}, ${lang})
        `;
        await setContentHash(tx, 'reading_plan', contentKey, contentHash, lang);
        stats.readingPlans.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }
    console.log(`${forLang(lang)} Importerte ${stats.readingPlans.updated - before} leseplaner (${stats.readingPlans.unchanged} uendret)`);
  });
}

// Importer evangelieparalleller
console.log('Importerer evangelieparalleller...');
for (const lang of contentLanguages('gospel_parallels')) {
  const gospelParallelsPath = path.join(GENERATE_PATH, 'gospel_parallels', lang, 'parallels.json');
  if (!fs.existsSync(gospelParallelsPath)) continue;

  const content = fs.readFileSync(gospelParallelsPath, 'utf-8');
  const contentHash = computeHash(content);

  if (isFullImport || hasContentChangedCached('gospel_parallels', 'data', contentHash, lang)) {
    await sql.begin(async (tx) => {
      const data = JSON.parse(content);

      // Bare dette språkets rader — se kommentaren i tidslinje-importen.
      await tx`DELETE FROM gospel_parallel_passages WHERE language = ${lang}`;
      await tx`DELETE FROM gospel_parallels WHERE language = ${lang}`;
      await tx`DELETE FROM gospel_parallel_sections WHERE language = ${lang}`;

      // Import sections
      if (data.sections) {
        let sectionOrder = 0;
        for (const section of data.sections) {
          await tx`
            REPLACE INTO gospel_parallel_sections (id, name, description, sort_order, language)
            VALUES (${section.id}, ${section.name}, ${section.description || null}, ${sectionOrder++}, ${lang})
          `;
        }
        console.log(`${forLang(lang)} Importerte ${data.sections.length} seksjoner`);
      }

      // Import parallels
      if (data.parallels) {
        let parallelOrder = 0;
        for (const parallel of data.parallels) {
          await tx`
            REPLACE INTO gospel_parallels (id, section_id, title, notes, sort_order, language)
            VALUES (${parallel.id}, ${parallel.section}, ${parallel.title}, ${parallel.notes || null}, ${parallelOrder++}, ${lang})
          `;

          // Import passages
          if (parallel.passages) {
            for (const [gospel, passage] of Object.entries(parallel.passages)) {
              const p = passage as { bookId: number; chapter: number; verseStart: number; verseEnd: number; reference: string };
              await tx`
                INSERT INTO gospel_parallel_passages (parallel_id, gospel, book_id, chapter, verse_start, verse_end, reference, language)
                VALUES (${parallel.id}, ${gospel}, ${p.bookId}, ${p.chapter}, ${p.verseStart}, ${p.verseEnd}, ${p.reference}, ${lang})
              `;
            }
          }
        }
        console.log(`${forLang(lang)} Importerte ${data.parallels.length} paralleller`);
      }

      await setContentHash(tx, 'gospel_parallels', 'data', contentHash, lang);
      stats.gospelParallels.updated += data.parallels?.length || 0;
    });
  } else {
    const rows = (await sql`
      SELECT COUNT(*) as count FROM gospel_parallels WHERE language = ${lang}
    `) as { count: number | bigint }[];
    const parallelCount = Number(rows[0]?.count ?? 0);
    console.log(`${forLang(lang)} Uendret (${parallelCount} paralleller)`);
    stats.gospelParallels.unchanged += parallelCount;
  }
}

// Importer verk (artikler/bøker fra contrib-pipelinen) — én språknøytral,
// flat katalog. KVN-kolonnene er bit-shift-kodingen fra
// kvn/src/types.ts; level avledes av spennet for visningsgruppering.
console.log('Importerer verk (verse_works)...');

function decodeWorkKvn(kvn: number): { book: number; chapter: number; verse: number } {
  return { book: (kvn >> 20) & 0x7f, chapter: (kvn >> 12) & 0xff, verse: (kvn >> 4) & 0xff };
}

function workRefLevel(kvnFrom: number, kvnTo: number): string {
  const a = decodeWorkKvn(kvnFrom);
  const b = decodeWorkKvn(kvnTo);
  if (a.book !== b.book) return 'passage';
  if (a.chapter === b.chapter && a.verse === b.verse) return 'verse';
  const chapters = booksData.find((bk) => bk.id === a.book)?.chapters ?? 0;
  const wholeFromStart = a.chapter === 1 && a.verse === 1;
  const wholeToEnd = b.chapter === chapters && b.verse >= getChapterVerseCount(b.book, b.chapter);
  if (wholeFromStart && wholeToEnd) return 'book';
  if (a.verse === 1 && b.verse >= getChapterVerseCount(b.book, b.chapter)) return 'chapter';
  return 'passage';
}

const verseWorksPath = path.join(GENERATE_PATH, 'verse_works');
if (fs.existsSync(verseWorksPath)) {
  const workKeysOnDisk = new Set<string>();
  await sql.begin(async (tx) => {
    const files = fs.readdirSync(verseWorksPath).filter((f) => f.endsWith('.json'));

    for (const file of files) {
      const filePath = path.join(verseWorksPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const fileId = file.replace('.json', '');
      workKeysOnDisk.add(fileId);

      if (unchanged(stats.verseWorks, 'verse_work', fileId, contentHash)) continue;

      try {
        const data = JSON.parse(content) as {
          id?: string;
          kind?: string;
          target?: Record<string, string>;
          title?: string;
          authors?: string[];
          year?: number;
          container?: string;
          contributors?: string[];
          updated?: string;
          refs?: { kvnFrom: number; kvnTo: number; kvnRef?: string; kind?: string;
            where?: { page?: number; chapter_or_section?: string } }[];
        };
        const workId = data.id || fileId;
        await tx`
          REPLACE INTO works (id, kind, title, authors, year, container, doi, isbn13,
                              openlibrary_id, url, contributors, updated)
          VALUES (${workId}, ${data.kind || 'article'}, ${data.title || null},
                  ${data.authors?.length ? data.authors.join(', ') : null}, ${data.year || null},
                  ${data.container || null}, ${data.target?.doi || null},
                  ${data.target?.isbn13 || null}, ${data.target?.openlibrary_id || null},
                  ${data.target?.url || null},
                  ${data.contributors?.length ? data.contributors.join(', ') : null},
                  ${data.updated || null})
        `;
        await tx`DELETE FROM work_verse_refs WHERE work_id = ${workId}`;
        for (const ref of data.refs ?? []) {
          if (!Number.isInteger(ref.kvnFrom) || !Number.isInteger(ref.kvnTo)) continue;
          await tx`
            INSERT INTO work_verse_refs (work_id, kvn_from, kvn_to, kvn_ref, book_id, level,
                                         ref_kind, where_page, where_section)
            VALUES (${workId}, ${ref.kvnFrom}, ${ref.kvnTo}, ${ref.kvnRef || null},
                    ${decodeWorkKvn(ref.kvnFrom).book}, ${workRefLevel(ref.kvnFrom, ref.kvnTo)},
                    ${ref.kind || 'discusses'}, ${ref.where?.page || null},
                    ${ref.where?.chapter_or_section || null})
          `;
        }
        await setContentHash(tx, 'verse_work', fileId, contentHash);
        stats.verseWorks.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }

    // Slett verk som er borte fra disk (works har ingen språkkolonne, så
    // cleanupRemovedEntries kan ikke brukes).
    const dbWorks = (await tx`SELECT id FROM works`) as { id: string }[];
    let removed = 0;
    for (const row of dbWorks) {
      if (workKeysOnDisk.has(row.id)) continue;
      await tx`DELETE FROM work_verse_refs WHERE work_id = ${row.id}`;
      await tx`DELETE FROM works WHERE id = ${row.id}`;
      await tx`DELETE FROM content_hashes WHERE content_type = 'verse_work' AND content_key = ${row.id}`;
      removed++;
    }
    if (removed > 0) {
      deleted['verk'] = (deleted['verk'] ?? 0) + removed;
      console.log(`  Slettet ${removed} verk som er fjernet fra disk`);
    }
    console.log(`  Importerte ${stats.verseWorks.updated} verk`);
  });
} else {
  console.log('  Ingen verse_works-mappe funnet');
}

// Importer bibelhistorier (per-fil, lik persons-mønsteret)
console.log('Importerer bibelhistorier...');

async function insertStory(
  tx: SQL,
  story: { slug: string; title: string; keywords: string[]; description?: string; category: string },
  language: string,
): Promise<void> {
  await tx`
    REPLACE INTO stories (slug, title, keywords, description, category, content, language)
    VALUES (${story.slug}, ${story.title}, ${story.keywords.join(',')}, ${story.description || null}, ${story.category}, ${JSON.stringify(story)}, ${language})
  `;
}

for (const lang of contentLanguages('stories')) {
  const storiesDir = path.join(GENERATE_PATH, 'stories', lang);
  const before = stats.stories.updated;
  // Skjulte filer er pipeline-tilstand fra free-bible (.flagged_existing.json,
  // .scan_state.json …), ikke innhold — samme skille som bibles_raw/word4word.
  const storyFiles = filled(storiesDir, '.json').filter((f) => !f.startsWith('.') && f !== 'stories.json');

  if (storyFiles.length > 0) {
    // Per-fil import (nye individuelle filer)
    await sql.begin(async (tx) => {
      for (const file of storyFiles) {
        const slug = file.replace('.json', '');
        const filePath = fileIn(storiesDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const contentHash = computeHash(content);
        const contentKey = slug;

        if (unchanged(stats.stories, 'story', contentKey, contentHash, lang)) continue;

        try {
          // FILNAVNET er slug-en, ikke `slug` inni fila. De to har drevet fra
          // hverandre i free-bible (20 historier), og siden innsettingen brukte
          // fila mens oppryddingen under sammenligner mot filnavn, ble raden
          // lagt inn og slettet igjen i samme kjøring — stille. Filnavnet er
          // dessuten allerede både hash-nøkkel og URL-nøkkel.
          const story = { ...JSON.parse(content), slug };
          await insertStory(tx, story, lang);
          await setContentHash(tx, 'story', contentKey, contentHash, lang);
          stats.stories.updated++;
        } catch (e) {
          console.error(`Ugyldig JSON i ${file}:`, e);
        }
      }
    });
  } else {
    // Fallback: gammel monolittisk stories.json
    const storiesJsonPath = path.join(storiesDir, 'stories.json');
    if (fs.existsSync(storiesJsonPath)) {
      const content = fs.readFileSync(storiesJsonPath, 'utf-8');
      const contentHash = computeHash(content);

      if (isFullImport || hasContentChangedCached('stories', 'data', contentHash, lang)) {
        await sql.begin(async (tx) => {
          try {
            const storiesData = JSON.parse(content);
            await tx`DELETE FROM stories WHERE language = ${lang}`;

            for (const story of storiesData) {
              await insertStory(tx, story, lang);
            }

            await setContentHash(tx, 'stories', 'data', contentHash, lang);
            stats.stories.updated += storiesData.length;
            console.log(`${forLang(lang)} Importerte ${storiesData.length} bibelhistorier (fra stories.json)`);
          } catch (e) {
            console.error('Ugyldig JSON i stories.json:', e);
          }
        });
      } else {
        const rows = (await sql`
          SELECT COUNT(*) as count FROM stories WHERE language = ${lang}
        `) as { count: number | bigint }[];
        const storyCount = Number(rows[0]?.count ?? 0);
        console.log(`${forLang(lang)} Uendret (${storyCount} historier)`);
        stats.stories.unchanged += storyCount;
      }
    }
  }
  console.log(`${forLang(lang)} Importerte ${stats.stories.updated - before} bibelhistorier (${stats.stories.unchanged} uendret)`);

  // Cleanup: remove stories that no longer exist on disk (only for per-file mode)
  if (storyFiles.length > 0) {
    const storyKeysOnDisk = new Set(storyFiles.map((f) => f.replace('.json', '')));
    await cleanupRemovedEntries(sql, 'stories', 'slug', storyKeysOnDisk, 'story', 'historier', lang);
  }
}

// Importer tallsymbolikk
console.log('Importerer tallsymbolikk...');
for (const lang of contentLanguages('number_symbolism')) {
  const numberSymbolismPath = path.join(GENERATE_PATH, 'number_symbolism', lang);
  const before = stats.numberSymbolism.updated;
  await sql.begin(async (tx) => {
    const jsonFiles = filled(numberSymbolismPath, '.json');

    for (const file of jsonFiles) {
      const filePath = fileIn(numberSymbolismPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);
      const contentKey = `number-${file.replace('.json', '')}`;

      if (unchanged(stats.numberSymbolism, 'numberSymbolism', contentKey, contentHash, lang)) continue;

      try {
        const data = JSON.parse(content);
        await tx`
          REPLACE INTO number_symbolism (number, content, language)
          VALUES (${data.number}, ${content}, ${lang})
        `;
        await setContentHash(tx, 'numberSymbolism', contentKey, contentHash, lang);
        stats.numberSymbolism.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }
    console.log(`${forLang(lang)} Importerte ${stats.numberSymbolism.updated - before} tall (${stats.numberSymbolism.unchanged} uendret)`);

    // Cleanup: remove numbers that no longer exist on disk
    const numberKeysOnDisk = new Set(jsonFiles.map((f) => f.replace('.json', '')));
    await cleanupRemovedEntries(tx, 'number_symbolism', 'number', numberKeysOnDisk, 'numberSymbolism', 'tall', lang);
  });
}

// Importer dager (helligdager/merkedager)
console.log('Importerer dager...');
for (const lang of contentLanguages('days')) {
  const daysPath = path.join(GENERATE_PATH, 'days', lang);
  const before = stats.days.updated;
  await sql.begin(async (tx) => {
    const dayFiles = filled(daysPath, '.json');

    for (const file of dayFiles) {
      const id = file.replace('.json', '');
      const filePath = fileIn(daysPath, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const contentHash = computeHash(content);

      if (unchanged(stats.days, 'day', id, contentHash, lang)) continue;

      try {
        const data = JSON.parse(content);
        await tx`
          REPLACE INTO days (id, name, content, language)
          VALUES (${data.id}, ${data.name}, ${content}, ${lang})
        `;
        await setContentHash(tx, 'day', id, contentHash, lang);
        stats.days.updated++;
      } catch (e) {
        console.error(`Ugyldig JSON i ${file}:`, e);
      }
    }
    console.log(`${forLang(lang)} Importerte ${stats.days.updated - before} dager (${stats.days.unchanged} uendret)`);

    const dayKeysOnDisk = new Set(dayFiles.map((f) => f.replace('.json', '')));
    await cleanupRemovedEntries(tx, 'days', 'id', dayKeysOnDisk, 'day', 'dager', lang);
  });
}

// Importer bibelkommentarer (#269): generate/commentary/<verk>/<språk>/<bok>/<kapittel>.json.
//
// Verkene og språkene leses fra DISKEN: et nytt verk eller språk er en ny
// katalog, og en ny ferdig bok er en ny linje i språkets index.json — ingen av
// delene krever en kodeendring. Kildespråket (meta.json → language) importeres
// helt; en gjengivelse bare for bøkene index.json melder ferdige, så en bok som
// er halvveis oversatt ikke dukker opp halv. Seksjonene forankres i osnb ved
// import (KJV → osmain → osnb), og hashen tar med mappingene, så en rettet
// mapping flytter seksjonene uten at noen tekst er endret.
console.log('Importerer kommentarer...');
{
  const commentaryRoot = path.join(GENERATE_PATH, 'commentary');
  const works = fs.existsSync(commentaryRoot)
    ? fs.readdirSync(commentaryRoot, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
    : [];
  const kjvMap = loadRawMappingUncached('kjv');
  const osnbMap = loadRawMappingUncached('osnb');
  const toOsnb = osnbTranslator(kjvMap, osnbMap);
  const mappingHash = computeHash(JSON.stringify(kjvMap.map) + JSON.stringify(osnbMap.map) + `kvn:${KVN_SRC_HASH}` + `rules:${COMMENTARY_IMPORT_RULES}`);
  const worksOnDisk = new Set<string>();
  // Kapitlene på disk per språk, på tvers av verkene: ryddingen velger alle
  // rader for et språk, så den må kjenne nøklene til hvert verk.
  const keysByLanguage = new Map<string, Set<string>>();

  for (const work of works) {
    const workDir = path.join(commentaryRoot, work);
    const metaPath = path.join(workDir, 'meta.json');
    if (!fs.existsSync(metaPath)) {
      console.error(`  commentary/${work}: mangler meta.json — hoppet over`);
      continue;
    }
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as CommentaryWorkMeta;
    worksOnDisk.add(work);
    await sql`
      REPLACE INTO commentary_works (id, title, author, written, source_language, license, url)
      VALUES (${work}, ${meta.title}, ${meta.author ?? null}, ${meta.written ?? null}, ${meta.language}, ${meta.license}, ${meta.url ?? null})
    `;

    const readIndex = (dir: string): CommentaryLanguageIndex | null => {
      const indexPath = path.join(workDir, dir, 'index.json');
      return fs.existsSync(indexPath) ? (JSON.parse(fs.readFileSync(indexPath, 'utf-8')) as CommentaryLanguageIndex) : null;
    };
    const modern = modernDirectory(meta.language);
    const modernBooks = readIndex(modern)?.books ?? {};
    const langs = fs
      .readdirSync(workDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && isLanguageCode(e.name) && e.name !== modern)
      .map((e) => e.name)
      .sort();
    for (const { lang, dir, takes } of commentaryImports(langs, meta.language, Object.keys(modernBooks))) {
      const langDir = path.join(workDir, dir);
      const isSource = dir === meta.language;
      const index = readIndex(dir);
      // Bøkene som skal inn: alle i kildespråket, de ferdige i en gjengivelse.
      const books = fs
        .readdirSync(langDir, { withFileTypes: true })
        .filter((e) => e.isDirectory() && /^\d+$/.test(e.name))
        .map((e) => e.name)
        .filter((b) => (isSource || Boolean(index?.books?.[b])) && takes(b))
        .sort((a, b) => +a - +b);
      const before = stats.commentary.updated;
      const keysOnDisk = new Set<string>();
      await sql.begin(async (tx) => {
        for (const book of books) {
          const bookModels = index?.books?.[book]?.models ?? null;
          for (const file of fs.readdirSync(path.join(langDir, book)).filter((f) => /^\d+\.json$/.test(f))) {
            const chapter = parseInt(file);
            const contentKey = `${work}-${book}-${chapter}`;
            keysOnDisk.add(contentKey);
            const content = fs.readFileSync(path.join(langDir, book, file), 'utf-8');
            const contentHash = computeHash(content + JSON.stringify(bookModels) + mappingHash);
            if (unchanged(stats.commentary, 'commentary', contentKey, contentHash, lang)) continue;
            const parsed = parseCommentaryChapter(content);
            if (typeof parsed === 'string') {
              console.error(`  commentary/${work}/${lang}/${book}/${file}: ${parsed} — hoppet over`);
              continue;
            }
            await tx`
              DELETE FROM commentary_sections
              WHERE work = ${work} AND book_id = ${+book} AND source_chapter = ${chapter} AND language = ${lang}
            `;
            const anchors = anchorChapterSections(toOsnb, +book, chapter, parsed.sections);
            for (const [i, s] of parsed.sections.entries()) {
              const { start, end } = anchors[i]!;
              const models = s.models?.length ? s.models : bookModels;
              await tx`
                INSERT INTO commentary_sections
                  (work, book_id, source_chapter, section_no, source_from, source_to,
                   osnb_chapter_from, osnb_verse_from, osnb_chapter_to, osnb_verse_to, paragraphs, models, language)
                VALUES (${work}, ${+book}, ${chapter}, ${i}, ${s.from}, ${s.to},
                        ${start.chapter}, ${start.verse}, ${end.chapter}, ${end.verse},
                        ${JSON.stringify(s.paragraphs)}, ${models ? JSON.stringify(models) : null}, ${lang})
              `;
            }
            await setContentHash(tx, 'commentary', contentKey, contentHash, lang);
            stats.commentary.updated++;
          }
        }
      });
      const all = keysByLanguage.get(lang) ?? new Set<string>();
      for (const k of keysOnDisk) all.add(k);
      keysByLanguage.set(lang, all);
      console.log(`${forLang(lang)} ${work}: ${books.length} bøker, ${stats.commentary.updated - before} kapitler oppdatert`);
    }
  }
  // En bok som trekkes fra index.json, eller et kapittel som forsvinner, skal
  // miste radene sine — samme regel som de andre innholdstypene. Et språk som
  // har rader men ikke lenger finnes på disk, får en tom nøkkelmengde.
  const languagesInDb = (await sql`SELECT DISTINCT language FROM commentary_sections`) as { language: string }[];
  for (const lang of new Set([...keysByLanguage.keys(), ...languagesInDb.map((r) => r.language)])) {
    if (works.length === 0) break; // hele kilden borte: porten (#58) rapporterer, ingen rydding
    await sql.begin((tx) =>
      cleanupRemovedEntries(tx, 'commentary_sections', ['work', 'book_id', 'source_chapter'], keysByLanguage.get(lang) ?? new Set(), 'commentary', 'kommentar-kapitler', lang),
    );
  }
  // Et verk hvis katalog er borte: rapporteres av porten mot foreldreløst
  // innhold (#58) når hele `commentary/` mangler; et enkelt verk som forsvinner
  // fjernes her, fordi verkets egen katalog er den eneste kilden til radene.
  for (const row of (await sql`SELECT id FROM commentary_works`) as { id: string }[]) {
    if (worksOnDisk.has(row.id) || works.length === 0) continue;
    await sql`DELETE FROM commentary_sections WHERE work = ${row.id}`;
    await sql`DELETE FROM commentary_works WHERE id = ${row.id}`;
    await sql`DELETE FROM content_hashes WHERE content_type = 'commentary' AND content_key LIKE ${`${row.id}-%`}`;
    console.log(`  Slettet kommentarverket ${row.id}, som ikke lenger finnes på disk`);
  }
}

// Importer lesetekster (DNK)
console.log('Importerer lesetekster...');

const leseteksterPath = path.join(GENERATE_PATH, 'dnk_lesetekster');
if (fs.existsSync(leseteksterPath)) {
  // Sortert: kildefilene overlapper ved kirkeårsskiftet, og ved lik naturlig
  // nøkkel skal den SENERE fila vinne (#40). Uten sortering var det tilfeldig
  // hvilken versjon som ble stående.
  const jsonFiles = fs.readdirSync(leseteksterPath).filter((f) => f.endsWith('.json')).sort();

  // Check if any files changed
  const allContent = jsonFiles.map((f) => fs.readFileSync(path.join(leseteksterPath, f), 'utf-8'));
  // The suffix is the version of `reading-ref.ts`: the source files stay the same
  // for years, so readings an earlier version lost come back only when the hash
  // changes. Raise it when the parsing changes what is stored (#325).
  const combinedHash = computeHash(`${allContent.join('')}reading-ref:2`);

  if (isFullImport || hasContentChangedCached('readingTexts', 'all', combinedHash)) {
    await sql.begin(async (tx) => {
      // Clear existing data and reimport
      await tx`DELETE FROM reading_text_refs`;
      await tx`DELETE FROM reading_texts`;

      let totalTexts = 0;
      let totalRefs = 0;

      async function insertOneRef(
        readingTextId: number,
        slotIdx: number,
        optionIdx: number,
        partIdx: number,
        refMarkup: string,
        title: string,
        sortOrderBase: number,
      ): Promise<number> {
        const displayRef = refMarkup;
        try {
          // Adressen tolkes ETT sted (`src/lib/reading-ref.ts`, #92). Den lå her,
          // og en lesning som krysset et kapittelskille falt da ut av
          // versparsingen og ble satt inn som «hele kapittelet» — altså ett
          // vilkårlig vers. Regelen er dessuten den samme reparasjonen ved hver
          // deploy trenger, og et skript kan ikke importeres av en test.
          const parsed = parseReadingRefMarkup(refMarkup);
          if (!parsed) {
            // Er nummereringen borte fra kilden, er det DEN som må rettes —
            // «kunne ikke lese» alene peker på markupen (#100).
            const system = unknownMappingSystem(refMarkup);
            console.warn(
              system
                ? `  Ukjent nummerering «${system}» — ingen mappingfil: ${refMarkup}`
                : `  Kunne ikke lese referanse: ${refMarkup}`,
            );
            return 0;
          }
          let inserted = 0;
          for (let i = 0; i < parsed.rows.length; i++) {
            const r = parsed.rows[i]!;
            await tx`
              INSERT INTO reading_text_refs (reading_text_id, slot_index, option_index, part_index, title, display_ref, book_id, chapter, verse_start, verse_end, part_start, part_end, sort_order)
              VALUES (${readingTextId}, ${slotIdx}, ${optionIdx}, ${partIdx}, ${title}, ${displayRef}, ${parsed.bookId}, ${r.chapter}, ${r.verseStart}, ${r.verseEnd}, ${r.partStart}, ${r.partEnd}, ${sortOrderBase + i})
            `;
            inserted++;
          }
          return inserted;
        } catch (e) {
          console.warn(`  Kunne ikke parse referanse: ${refMarkup} — ${(e as Error).message}`);
          return 0;
        }
      }

      // Naturlig nøkkel (dato + navn + serie) → lesedag. Kildefilene dekker
      // KIRKEÅR og overlapper derfor med kalenderåret: 2025-2026.json går ut
      // 2026, mens 2026-2027.json starter i november 2026. De 18 dagene i
      // snittet ble tidligere satt inn to ganger og vist som doble kort (#40).
      // Senere fil vinner — der er dataene rettet.
      type ReadingEntry = {
        name: string;
        date: string;
        series: string;
        slots: Array<{ options: Array<{ parts: Array<{ refs: string[]; title: string }> }> }>;
      };
      const byNaturalKey = new Map<string, ReadingEntry>();
      for (let fileIdx = 0; fileIdx < jsonFiles.length; fileIdx++) {
        try {
          for (const entry of JSON.parse(allContent[fileIdx]!) as ReadingEntry[]) {
            byNaturalKey.set(`${entry.date}|${entry.name}|${entry.series || ''}`, entry);
          }
        } catch (e) {
          console.error(`Ugyldig JSON i ${jsonFiles[fileIdx]}:`, e);
        }
      }
      const entries = [...byNaturalKey.values()].sort((a, b) => a.date.localeCompare(b.date));

      for (const entry of entries) {
        await tx`INSERT INTO reading_texts (date, name, series) VALUES (${entry.date}, ${entry.name}, ${entry.series || null})`;
        const idRows = (await tx`SELECT LAST_INSERT_ID() AS id`) as { id: number | bigint }[];
        const readingTextId = Number(idRows[0]!.id);
        totalTexts++;

        for (let slotIdx = 0; slotIdx < entry.slots.length; slotIdx++) {
          const slot = entry.slots[slotIdx]!;
          for (let optionIdx = 0; optionIdx < slot.options.length; optionIdx++) {
            const option = slot.options[optionIdx]!;
            for (let partIdx = 0; partIdx < option.parts.length; partIdx++) {
              const part = option.parts[partIdx]!;
              for (let refIdx = 0; refIdx < part.refs.length; refIdx++) {
                const refMarkup = part.refs[refIdx]!;
                const sortBase = (slotIdx * 10000) + (optionIdx * 1000) + (partIdx * 100) + (refIdx * 10);
                totalRefs += await insertOneRef(readingTextId, slotIdx, optionIdx, partIdx, refMarkup, part.title, sortBase);
              }
            }
          }
        }
      }

      await setContentHash(tx, 'readingTexts', 'all', combinedHash);
      stats.readingTexts.updated = totalTexts;
      console.log(`  Importerte ${totalTexts} lesetekster med ${totalRefs} referanser`);
    });
  } else {
    stats.readingTexts.unchanged = 1;
    console.log('  Lesetekster uendret');
  }
}

// (Indekser opprettes av ensureSchema — ingen egen indeks-seksjon i MySQL.)

// PORTEN (#46): ingen versadresse som ikke finnes får bli liggende.
//
// Den står HER, etter alle innholdsslagene, framfor som femten håndplasserte
// sjekker inne i hver insert-løkke. Den forrige runden lærte at et innholdsslag
// til er en insert-løkke til, og en port man må huske å legge inn er en port
// som blir glemt. Ett kall over `VERSE_REF_TABLES` dekker alle, også de som
// kommer senere.
//
// Rapporteres ALLTID når den finner noe: en import som stille kaster rader ser
// ut som en import uten problemer, og da er generatorfeilen (free-bible#26)
// usynlig for den som kjører den.
const pruned = await pruneDanglingRefs(sql);
if (pruned.skipped) {
  console.log('\nAdvarsel: ingen osnb-vers i basen — versadresser ble ikke validert.');
} else if (!pruneReportIsEmpty(pruned)) {
  console.log(`\n${formatPruneReport(pruned)}`);
  console.log('Kilden skriver adresser som ikke finnes — se flogvit/free-bible#26.');
}

// SAMME PORT FOR ADRESSER SOM LIGGER I EN JSON-BLOB. Kolonnesveipen over ser
// dem ikke: `persons`, `stories`, `themes`, `reading_plans`, `number_symbolism`
// og `days` har ingen `book_id`-kolonne å joine mot. Kjøres etter dem, så den
// måler mot versene denne runden faktisk la inn.
const prunedJson = await pruneDanglingJsonVerseRefs(sql);
if (prunedJson.skipped) {
  console.log('\nAdvarsel: ingen osnb-vers i basen — versadresser i JSON ble ikke validert.');
} else if (!jsonPruneReportIsEmpty(prunedJson)) {
  console.log(`\n${formatJsonPruneReport(prunedJson)}`);
  console.log('Kilden skriver adresser som ikke finnes — se flogvit/free-bible#26.');
}

// SAMME PORT FOR PERSONADRESSER (#61). Kjøres ETTER personimporten over, så
// sannheten den måler mot er personene denne runden faktisk la inn.
//
// Rapporteres alltid, av samme grunn: en id som `tamar` der personen heter
// `tamar-juda` er en generatorfeil, og den er usynlig for den som kjører
// importen hvis vi bare stryker den i stillhet.
const personsPruned = await prunePersonRefs(sql);
if (personsPruned.skipped) {
  console.log('\nAdvarsel: ingen personer i basen — personadresser ble ikke validert.');
} else if (!personPruneReportIsEmpty(personsPruned)) {
  console.log(`\n${formatPersonPruneReport(personsPruned)}`);
  console.log('Kilden lenker til personer som ikke finnes — meld det på flogvit/free-bible.');
}

// `persons.ref_books` er AVLEDET av content, og importen er det ene stedet
// content endrer seg. Kjøres ETTER ryddingen over, ellers indekseres adresser
// som nettopp ble fjernet. Uten dette ville de nye radene stått med NULL —
// fortsatt riktige (NULL = kandidat), men uten gevinsten (#110).
const refBooks = await syncPersonRefBooks(sql);
if (!refBooksSyncIsEmpty(refBooks)) console.log(`\n${formatRefBooksSync(refBooks)}`);
const links = await syncPersonLinks(sql);
if (links.length) console.log(`\nperson_links: ${links.join(', ')} (#409)`);

// PORTEN MOT FORELDRELØST INNHOLD (#58). De to over spør om en ADRESSE peker på
// noe som finnes; denne spør om KILDEN til en hel innholdstype fortsatt finnes.
//
// `syncDeletions` rydder rader som forsvinner fra en katalog, men når KATALOGEN
// forsvinner gir `contentLanguages()` bare `[]`, løkka hopper over, og radene
// blir stående. Det skjedde med `important_verses`: 62 rader drev /kjente-vers i
// månedsvis etter at free-bible slettet kilden, mens importen sa «ingen
// endringer» hver gang. En manglende katalog ser nemlig nøyaktig ut som
// ingenting nytt — importen fortalte hva den KASTET, ikke hva den ikke lenger
// FANT.
//
// Rapport, ikke rydding: en feilsatt FREE_BIBLE_DIR ser ut som «alle kildene er
// borte», og en automatisk sletting ville da tømt hele basen. Beslutningen om
// hva som skal skje med innholdet hører hos den som kjører importen.
const rowCounts: Record<string, number> = {};
for (const table of Object.keys(CONTENT_SOURCES)) {
  const rows = (await sql.unsafe(`SELECT COUNT(*) AS n FROM ${table}`)) as { n: number }[];
  rowCounts[table] = Number(rows[0]?.n ?? 0);
}
const sourceReport = contentSourceReport({
  generatePath: GENERATE_PATH,
  generateExists: fs.existsSync(GENERATE_PATH),
  presentSources: [...new Set(Object.values(CONTENT_SOURCES))].filter((dir) =>
    fs.existsSync(path.join(GENERATE_PATH, dir)),
  ),
  rowCounts,
});
if (sourceReport) console.log(`\n${sourceReport}`);

// En import som ikke fant kilden har ikke importert noe, og skal ikke se ut som
// en vellykket kjøring. Den ENESTE kilden er borte — ikke én katalog — så det er
// ingen delvis import å bevare; den som kjørte den må peke et annet sted.
if (!fs.existsSync(GENERATE_PATH)) process.exitCode = 1;

// Check if any content was updated
const totalUpdated = Object.values(stats).reduce((sum, s) => sum + s.updated, 0);
const totalUnchanged = Object.values(stats).reduce((sum, s) => sum + s.unchanged, 0);
const totalDeleted = Object.values(deleted).reduce((sum, n) => sum + n, 0);

// Only increment sync version if something changed.
//
// Ryddingen TELLER som en endring: fjerner den en referanse-chip, er den siden
// en annen enn den mikrocachen ligger med, og uten et versjonsløft ville den
// døde lenka blitt servert i inntil en time til (PAGE_CACHE_TTL_MS).
if (
  totalUpdated > 0 ||
  totalDeleted > 0 ||
  !pruneReportIsEmpty(pruned) ||
  !personPruneReportIsEmpty(personsPruned) ||
  isFullImport
) {
  await sql.begin(async (tx) => {
    const newSyncVersion = await incrementSyncVersion(tx);

    const now = new Date();
    const version = now.toISOString().replace('T', ' ').substring(0, 19);
    await tx`REPLACE INTO db_meta (\`key\`, value) VALUES ('version', ${version})`;
    await tx`REPLACE INTO db_meta (\`key\`, value) VALUES ('imported_at', ${now.toISOString()})`;
    console.log(`\nSync-versjon: ${newSyncVersion}`);
    console.log(`Database-versjon: ${version}`);
  });
} else {
  const currentVersion = await getSyncVersion(sql);
  console.log(`\nIngen endringer - sync-versjon forblir: ${currentVersion}`);
}

await closeSql();

// Print summary
console.log('\n=== Import-sammendrag ===');
console.log(`Modus: ${isFullImport ? 'Full reimport' : 'Inkrementell'}`);
console.log('');
const d = (label: string) => (deleted[label] ? String(deleted[label]).padStart(7) : '      -');
console.log('Innholdstype          Oppdatert  Uendret  Slettet');
console.log('--------------------------------------------------');
for (const [key, label, deletedLabel] of STAT_ROWS) {
  const stat = stats[key];
  console.log(`${label.padEnd(22)}${String(stat.updated).padStart(9)}  ${String(stat.unchanged).padStart(7)}  ${d(deletedLabel)}`);
}
console.log('--------------------------------------------------');
console.log(`Totalt                ${String(totalUpdated).padStart(9)}  ${String(totalUnchanged).padStart(7)}  ${totalDeleted > 0 ? String(totalDeleted).padStart(7) : '      -'}`);
// En utgave i IMPORTED_BIBLES som ikke slapp gjennom porten er en feil i lista,
// ikke en stille utelatelse (#200): alt annet ble importert, men deployen skal
// bli rød og si hvorfor.
const sourceMissing = process.exitCode === 1;
if (REFUSED.length > 0) {
  console.error(`\n${REFUSED.length} utgave(r) i IMPORTED_BIBLES ble avvist:`);
  for (const reason of REFUSED) console.error(`  ${reason}`);
  process.exitCode = 1;
}
if (INLINE_NOTES.length > 0) {
  console.error(
    `\n${INLINE_NOTES.length} vers har en oversetternote i selve teksten (#207) og ble ikke importert — ` +
      `noten hører i \`footnotes\` (free-bible: scripts/move-inline-notes.py):`,
  );
  for (const ref of INLINE_NOTES.slice(0, 20)) console.error(`  ${ref}`);
  process.exitCode = 1;
}
// «Ferdig!» er en påstand om utfallet, og den skal ikke stå der utfallet var at
// vi ikke fant kilden. Sammendraget over er da bare nuller.
console.log(
  sourceMissing
    ? '\nAvbrutt: ingenting ble importert.'
    : REFUSED.length > 0 || INLINE_NOTES.length > 0
      ? '\nFerdig, men med avviste utgaver (se over).'
      : '\nFerdig!',
);
