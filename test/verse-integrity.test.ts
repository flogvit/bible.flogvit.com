// VERSADRESSE-INTEGRITET — ingen importert rad skal peke på et vers som ikke finnes (#46).
//
// Bakgrunnen er en ekte 404-storm: referanse-chipene i versdetaljen lenker til
// `/nn/ord/119` fordi raden sier «Ordspråkene 119» der kilden mente Salme 119.
// GPTBot fulgte dem og ga 400 404-er på én time. 182 unike døde mål, lenket fra
// 136 kapittelsider, servert under alle åtte språkprefikser.
//
// Dette er en SVEIP over KLASSEN, ikke over tilfellet: hver tabell som
// adresserer et vers sjekkes med samme regel. Den fanger derfor neste
// innholdsslag som får en død adresse, uten at noen må huske denne saken.
//
// Vakta har to halvdeler, og begge trengs:
//   1. DATA  — ingen rad i basen peker utenfor `verses`.
//   2. FORM  — hver tabell i skjemaet som HAR en versadresse står i lista som
//              punkt 1 sveiper. Uten den vokser skjemaet fra vakta i stillhet.

import type { SQL } from 'bun';
import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { getSql } from '../src/lib/db.ts';
import {
  CHAPTER_REF_TABLES,
  VERSE_REF_TABLES,
  UNCHECKED_TABLES,
  CHILD_TABLES,
  findDanglingRefs,
  findOrphans,
  formatPruneReport,
  pruneDanglingRefs,
  pruneReportIsEmpty,
  JSON_ADDRESS_KEYS,
  EXEMPT_ADDRESS_KEYS,
  allAddressKeys,
  verseExtentFrom,
  stripDanglingJsonVerseRefs,
  findDanglingJsonVerseRefs,
} from '../src/lib/verse-refs.ts';
import { CONTENT_SOURCES } from '../src/lib/person-refs.ts';
import { TABLES } from '../src/lib/schema.ts';
import { booksData } from '../src/lib/books-data.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

// Poolen hentes PER KALL, aldri på modulnivå. `closeSql()` i en annen testfil
// nuller den ut, og en referanse tatt ved import ville da vært død når denne
// fila kjørte — som «Connection closed» i to helt andre filer.
const db = () => getSql();

// Uten importert innhold har sveipen ingenting å si noe om, og en grønn test
// ville vært en løgn. Da feiler den heller med en beskjed som sier hva som må
// kjøres.
let hasContent = false;
beforeAll(async () => {
  const [row] = (await db()`SELECT COUNT(*) AS n FROM verses WHERE bible = 'osnb'`) as { n: number }[];
  hasContent = Number(row?.n ?? 0) > 0;
});

describe('versadresser i importert innhold', () => {
  test('basen har osnb-vers å måle mot', () => {
    expect(hasContent, 'kjør `bun scripts/import-bible.ts` først — uten vers kan ingenting valideres').toBe(true);
  });

  test('ingen rad peker på et vers som ikke finnes', async () => {
    const findings = await findDanglingRefs(db());
    const report = findings
      .map((f) => `${f.table}.${f.column}: ${f.rows} rader (${f.examples.join(', ')})`)
      .join('\n');
    expect(report, `døde versadresser — kjør \`bun scripts/init-db.ts\` for å rydde:\n${report}`).toBe('');
  });
});

describe('kapittelantall har ÉN sannhet', () => {
  // Bifunnet i #46: `books-data.ts` sa Joel har 4 kapitler, `books.chapters` i
  // basen sa 3, og `verses` hadde 4. Ingenting var synlig ødelagt — koden vant
  // der det betydde noe — men to kilder som kan drifte er neste avvik.
  test('books.chapters i basen er den samme som books-data.ts', async () => {
    const rows = (await db()`SELECT id, chapters FROM books ORDER BY id`) as { id: number; chapters: number }[];
    const inDb = new Map(rows.map((r) => [Number(r.id), Number(r.chapters)]));
    const avvik = booksData
      .filter((b) => inDb.has(b.id) && inDb.get(b.id) !== b.chapters)
      .map((b) => `${b.short_name}: books-data=${b.chapters} books.chapters=${inDb.get(b.id)}`);
    expect(avvik.join(', ')).toBe('');
  });

  test('books-data.ts stemmer med kapitlene som faktisk ligger i verses', async () => {
    const rows = (await db()`
      SELECT book_id, MAX(chapter) AS mx FROM verses WHERE bible = 'osnb' GROUP BY book_id
    `) as { book_id: number; mx: number }[];
    const inVerses = new Map(rows.map((r) => [Number(r.book_id), Number(r.mx)]));
    const avvik = booksData
      .filter((b) => inVerses.has(b.id) && inVerses.get(b.id) !== b.chapters)
      .map((b) => `${b.short_name}: books-data=${b.chapters} verses=${inVerses.get(b.id)}`);
    expect(avvik.join(', ')).toBe('');
  });

  test('verse-counts.ts er i takt med verses', async () => {
    // Generert artefakt (scripts/generate-verse-counts.ts), sjekket inn og brukt
    // av importen. Blir den stale, gjetter importen feil om hva som er et helt
    // kapittel.
    const rows = (await db()`
      SELECT book_id, chapter, MAX(verse) AS mx FROM verses WHERE bible = 'osnb'
      GROUP BY book_id, chapter
    `) as { book_id: number; chapter: number; mx: number }[];
    const avvik: string[] = [];
    for (const r of rows) {
      const generert = verseCounts[Number(r.book_id)]?.[Number(r.chapter) - 1];
      if (generert !== Number(r.mx)) {
        avvik.push(`${r.book_id}:${r.chapter} verse-counts=${generert} verses=${r.mx}`);
      }
    }
    expect(avvik.slice(0, 10).join(', ')).toBe('');
  });
});

/**
 * Tabellene i skjemaet som ADRESSERER et vers eller et kapittel — lest ut av
 * DDL-en, ikke ført opp for hånd. En ny tabell med `book_id` + `chapter` dukker
 * dermed opp her av seg selv, og må plasseres i sveipen eller unntas med grunn.
 */
function verseAddressingTablesInSchema(): string[] {
  const found: string[] = [];
  for (const ddl of TABLES) {
    const name = /CREATE TABLE IF NOT EXISTS (\w+)/.exec(ddl)?.[1];
    if (!name) continue;
    // Kolonnedefinisjonene, ikke nøklene: `INDEX idx_x (book_id, chapter)`
    // nevner de samme ordene uten at tabellen adresserer noe.
    const columns = ddl
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^\w+ (INT|BIGINT|VARCHAR)/.test(l))
      .map((l) => l.split(/\s+/)[0]!);
    const hasBook = columns.some((c) => /book_id$/.test(c));
    const hasChapter = columns.some((c) => /^(chapter|.*_chapter|chapter_start)$/.test(c));
    const hasVerse = columns.some((c) => /^(verse|.*_verse|verse_start|.*_verse_start)$/.test(c));
    if (hasBook && (hasChapter || hasVerse)) found.push(name);
  }
  return found;
}

describe('vakta dekker skjemaet', () => {
  test('DDL-lesningen finner faktisk noe', () => {
    // Uten denne ville en regex som slutter å matche gjort neste test grønn av
    // feil grunn: ingen funn, altså ingenting udekket.
    expect(verseAddressingTablesInSchema()).toContain('references_');
    expect(verseAddressingTablesInSchema().length).toBeGreaterThan(10);
  });

  test('hver tabell med versadresse står i sveipen', () => {
    const dekket = new Set([
      ...VERSE_REF_TABLES.map((t) => t.table),
      ...CHAPTER_REF_TABLES.map((t) => t.table),
      ...UNCHECKED_TABLES.map((t) => t.table),
    ]);
    const udekket = verseAddressingTablesInSchema().filter((t) => !dekket.has(t));
    expect(
      udekket.join(', '),
      'ny tabell med (book_id, chapter, verse…): legg den i VERSE_REF_TABLES/CHAPTER_REF_TABLES, ' +
        'eller i UNCHECKED_TABLES med en begrunnelse',
    ).toBe('');
  });

  test('hvert unntak har en begrunnelse', () => {
    const uten = UNCHECKED_TABLES.filter((t) => !t.why.trim()).map((t) => t.table);
    expect(uten.join(', ')).toBe('');
  });
});

// ---------------------------------------------------------------------------
// ROWS WHOSE PARENT IS GONE (#172)
// ---------------------------------------------------------------------------
//
// The pruning deleted two prophecies with a dead address (Mal 4) and left their
// ten fulfilments behind: their own addresses are fine, so the sweep over
// addresses never saw them. Same two halves as above: DATA and FORM.

/** Tables whose rows have no name of their own, only a row number and a text key to a parent. */
function childTablesInSchema(): string[] {
  return TABLES.filter(
    (ddl) =>
      /^\s*id INT AUTO_INCREMENT PRIMARY KEY/m.test(ddl) &&
      /^\s*\w+_id VARCHAR\(\d+\) NOT NULL/m.test(ddl) &&
      /^\s*language VARCHAR/m.test(ddl),
  ).map((ddl) => /CREATE TABLE IF NOT EXISTS (\w+)/.exec(ddl)![1]!);
}

describe('rows whose parent is gone', () => {
  test('no row in the database lacks its parent', async () => {
    const report = (await findOrphans(db()))
      .map((o) => `${o.table}: ${o.rows} rows for ${o.id} (${o.language}), which is not in ${o.parent}`)
      .join('\n');
    expect(report, `orphans, run \`bun scripts/init-db.ts\` to remove them:\n${report}`).toBe('');
  });

  test('every child table in the schema is in the sweep', () => {
    expect(childTablesInSchema()).toContain('prophecy_fulfillments');
    expect(childTablesInSchema().sort()).toEqual(CHILD_TABLES.map((c) => c.table).sort());
  });

  // The real pruning on seeded rows, rolled back: the local database is shared.
  test('the pruning takes the children with the parent, per language', async () => {
    const rollback = new Error('rollback');
    const prophecy = (tx: SQL, id: string, chapter: number, verse: number, language: string) => tx`
      INSERT INTO prophecies (id, category_id, title, prophecy_book_id, prophecy_chapter, prophecy_verse_start, prophecy_verse_end, language)
      VALUES (${id}, 't172', 't172', 39, ${chapter}, ${verse}, ${verse}, ${language})`;
    const fulfilment = (tx: SQL, id: string, language: string) => tx`
      INSERT INTO prophecy_fulfillments (prophecy_id, book_id, chapter, verse_start, verse_end, language)
      VALUES (${id}, 40, 17, 10, 13, ${language})`;
    const seededOrphans = async (tx: SQL) =>
      (await findOrphans(tx))
        .filter((o) => o.id.startsWith('t172-'))
        .map((o) => `${o.table} ${o.id} ${o.language} ${o.rows}`)
        .sort();

    const run = db().begin(async (tx) => {
      // osnb has no Malachi 4, but it has Malachi 3:23.
      await prophecy(tx, 't172-dead', 4, 5, 'nb');
      await prophecy(tx, 't172-dead', 3, 23, 'en');
      await fulfilment(tx, 't172-dead', 'nb');
      await fulfilment(tx, 't172-dead', 'en');
      // Left behind by an earlier pruning.
      await fulfilment(tx, 't172-old', 'nb');
      await tx`
        INSERT INTO timeline_references (event_id, book_id, chapter, verse_start, verse_end, language)
        VALUES ('t172-event', 1, 1, 1, 1, 'nb')`;
      await tx`
        INSERT INTO gospel_parallel_passages (parallel_id, gospel, book_id, chapter, verse_start, verse_end, reference, language)
        VALUES ('t172-parallel', 'matthew', 40, 1, 1, 1, 't172', 'nb')`;
      // No prophecies at all in this language, so there is nothing to measure against.
      await fulfilment(tx, 't172-unmeasured', 'xx');

      expect(await seededOrphans(tx)).toEqual([
        'gospel_parallel_passages t172-parallel nb 1',
        'prophecy_fulfillments t172-old nb 1',
        'prophecy_fulfillments t172-unmeasured xx 1',
        'timeline_references t172-event nb 1',
      ]);

      const { orphaned } = await pruneDanglingRefs(tx);
      expect(orphaned).toEqual({ timeline_references: 1, prophecy_fulfillments: 2, gospel_parallel_passages: 1 });
      expect(await seededOrphans(tx)).toEqual(['prophecy_fulfillments t172-unmeasured xx 1']);
      const kept = (await tx`
        SELECT prophecy_id AS id, language FROM prophecy_fulfillments WHERE prophecy_id LIKE 't172-%' ORDER BY language
      `) as { id: string; language: string }[];
      expect(kept.map((r) => `${r.id} ${r.language}`)).toEqual(['t172-dead en', 't172-unmeasured xx']);

      expect((await pruneDanglingRefs(tx)).orphaned).toEqual({});
      throw rollback;
    });
    // Awaited by hand: a failed expect above must show itself, not «not the rollback».
    const error = await run.then(() => null, (e: unknown) => e);
    if (error !== rollback) throw error;
  });

  test('a pruning that only removed orphans is reported, and counts as a change', () => {
    const report = { deleted: {}, clamped: {}, orphaned: { prophecy_fulfillments: 10 }, skipped: false };
    expect(pruneReportIsEmpty(report)).toBe(false);
    expect(formatPruneReport(report)).toContain('10 rad(er) i prophecy_fulfillments');
  });
});

// ---------------------------------------------------------------------------
// SAMME KLASSE, ANNEN LAGRING: versadressen ligger i en JSON-BLOB
// ---------------------------------------------------------------------------
//
// Sveipen over leser KOLONNER, og `verseAddressingTablesInSchema()` leter etter
// `book_id` + `chapter` i DDL-en. `persons`, `stories`, `themes`,
// `reading_plans`, `number_symbolism` og `days` har ingen slik kolonne — de
// bærer adressen inne i en JSON-blob — så de har aldri vært med i sveipen, og
// FORM-halvdelens løfte om at «skjemaet ikke kan vokse fra vakta i stillhet»
// gjaldt bare halve lagringen.
//
// Målt i basen da dette ble skrevet: 282 døde adresser, 276 i `persons` og 6 i
// `stories`. Utslaget er todelt, og begge sidene er verifisert i prod:
//
//   - `persons.references[]` bygger en `<a href>` DIREKTE, uten å slå opp om
//     verset finnes (`persons.tsx`). En død adresse der er #46 om igjen, ordrett.
//     Den er tom i dag — men ingenting fanget den om den ble det.
//   - Resten går gjennom `getVersesWithOriginal()`, som `continue`-r på et vers
//     som ikke finnes. Da faller innholdet BORT i stillhet: 128 nøkkelhendelser
//     rendres som overskrift og beskrivelse uten ett eneste vers
//     (`/nb/personer/epainetos` — fire hendelser, null vers), og
//     `/nb/historier/susanna-frikjennes-av-daniel` er en `<h2>Daniel 13,1-64</h2>`
//     over ingenting, fordi osnb har 12 kapitler i Daniel.
//
// Samme lærdom som #61: en adresse som bor i en blob er usynlig for en vakt som
// er formulert på kolonner.

describe('regelen for en versadresse i en JSON-blob', () => {
  // Bok 1: kapittel 1 (31 vers) og 2 (25 vers). Bok 2: kapittel 1 (10 vers).
  const extent = verseExtentFrom([
    { book_id: 1, chapter: 1, mx: 31 },
    { book_id: 1, chapter: 2, mx: 25 },
    { book_id: 2, chapter: 1, mx: 10 },
  ]);
  const strip = (content: unknown) => stripDanglingJsonVerseRefs(content, extent, () => {});

  test('en adresse til en bok vi ikke har, fjernes', () => {
    expect(strip({ references: [{ bookId: 72, chapterId: 2, verseId: 3 }] })).toEqual({ references: [] });
  });

  test('en adresse til et kapittel som ikke finnes, fjernes', () => {
    // Saken selv: `Ordsp 119:36`, bare lagret i en blob i stedet for i en kolonne.
    expect(strip({ references: [{ bookId: 1, chapterId: 119, verseId: 36 }] })).toEqual({ references: [] });
  });

  test('døde vers i en liste filtreres bort — de levende blir', () => {
    // «Kast aldri innhold vi HAR for å bli kvitt en adresse vi ikke har.»
    expect(strip({ verses: [{ bookId: 1, chapter: 1, verses: [1, 99, 5] }] })).toEqual({
      verses: [{ bookId: 1, chapter: 1, verses: [1, 5] }],
    });
  });

  test('dør ALLE versene i lista, faller hele adressen', () => {
    expect(strip({ verses: [{ bookId: 1, chapter: 1, verses: [98, 99] }] })).toEqual({ verses: [] });
  });

  test('et startvers som ikke finnes, feller adressen', () => {
    expect(strip({ references: [{ bookId: 2, chapter: 1, fromVerseId: 40, toVerseId: 41 }] })).toEqual({
      references: [],
    });
  });

  test('et sluttvers forbi kapittelslutt KLIPPES, ikke slettes', () => {
    // Samme avveining som «start slettes, slutt klippes» i kolonnesveipen.
    expect(strip({ references: [{ bookId: 2, chapter: 1, fromVerseId: 2, toVerseId: 99 }] })).toEqual({
      references: [{ bookId: 2, chapter: 1, fromVerseId: 2, toVerseId: 10 }],
    });
  });

  test('et sluttkapittel forbi bokas slutt klippes', () => {
    expect(
      strip({ references: [{ bookId: 1, startChapter: 1, startVerse: 1, endChapter: 9, endVerse: 4 }] }),
    ).toEqual({ references: [{ bookId: 1, startChapter: 1, startVerse: 1, endChapter: 2, endVerse: 4 }] });
  });

  test('en levende adresse røres ikke, uansett dybde', () => {
    const levende = { a: { b: [{ keyEvents: [{ verses: [{ bookId: 1, chapter: 2, verses: [4, 5] }] }] }] } };
    expect(strip(levende)).toBeNull();
  });

  test('et objekt UTEN bok-nøkkel er ikke en adresse', () => {
    // `{day, chapter}` i en leseplan-dag ser adresse-likt ut uten å være det.
    expect(strip({ readings: [{ day: 3, chapter: 119 }] })).toBeNull();
  });

  test('ryddingen er idempotent', () => {
    const en = strip({ verses: [{ bookId: 1, chapter: 1, verses: [1, 99] }] });
    expect(strip(en)).toBeNull();
  });

  test('rapporten navngir adressen som falt', () => {
    const sett: string[] = [];
    stripDanglingJsonVerseRefs({ references: [{ bookId: 1, chapterId: 119, verseId: 36 }] }, extent, (_k, addr) =>
      sett.push(addr),
    );
    expect(sett.join(', ')).toContain('1:119');
  });
});

describe('versadresser i JSON-blobbene', () => {
  test('ingen JSON-blob peker på et vers som ikke finnes', async () => {
    const findings = await findDanglingJsonVerseRefs(db());
    const report = findings.map((f) => `${f.table}.${f.key}: ${f.hits} × ${f.address}`).join('\n');
    expect(report, `døde versadresser i JSON — kjør \`bun scripts/init-db.ts\` for å rydde:\n${report}`).toBe('');
  });
});

describe('vakta dekker adressenøklene i JSON-en', () => {
  // Samme grep som nøkkelhalvdelen i `person-refs.test.ts`: lista over nøkler
  // skal ikke kunne bli stale i stillhet. Denne finner objektene som BÆRER en
  // bok-nøkkel og krever at hver TALL-nøkkel på dem er deklarert — så en ny
  // `endVerseId` fra free-bible dukker opp her av seg selv.
  let numericKeys: Map<string, number> = new Map();

  beforeAll(async () => {
    const bookKeys = new Set(JSON_ADDRESS_KEYS.book);
    const counts = new Map<string, number>();
    const walk = (node: unknown) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (node === null || typeof node !== 'object') return;
      const obj = node as Record<string, unknown>;
      const erAdresse = Object.keys(obj).some((k) => bookKeys.has(k) && typeof obj[k] === 'number');
      if (erAdresse) {
        for (const [k, v] of Object.entries(obj)) {
          const tallbærende = typeof v === 'number' || (Array.isArray(v) && v.every((x) => typeof x === 'number'));
          if (tallbærende) counts.set(k, (counts.get(k) ?? 0) + 1);
        }
      }
      for (const v of Object.values(obj)) walk(v);
    };
    for (const source of CONTENT_SOURCES) {
      const rows = (await db().unsafe(`SELECT ${source.column} AS content FROM ${source.table}`)) as {
        content: string;
      }[];
      for (const row of rows) {
        try {
          walk(JSON.parse(row.content));
        } catch {
          /* ugyldig blob er ikke denne vaktas sak */
        }
      }
    }
    numericKeys = counts;
  });

  test('sveipen finner faktisk adresseobjekter i dataene', () => {
    // Uten denne ville en walk som traff feil gjort neste test grønn av
    // ingenting funnet i det hele tatt.
    expect([...numericKeys.keys()], 'bookId skal finnes i innholdet').toContain('bookId');
    expect(numericKeys.get('bookId') ?? 0).toBeGreaterThan(100);
  });

  test('ingen udeklarert tall-nøkkel sitter på et adresseobjekt', () => {
    const dekket = new Set<string>([...allAddressKeys(), ...EXEMPT_ADDRESS_KEYS.map((e) => e.key)]);
    const udekket = [...numericKeys.entries()]
      .filter(([k]) => !dekket.has(k))
      .map(([k, n]) => `${k} (${n})`)
      .sort();
    expect(
      udekket.join(', '),
      'ny tall-nøkkel på et adresseobjekt: legg den i JSON_ADDRESS_KEYS, ' +
        'eller i EXEMPT_ADDRESS_KEYS med en begrunnelse',
    ).toBe('');
  });

  test('hvert nøkkelunntak har en begrunnelse', () => {
    const uten = EXEMPT_ADDRESS_KEYS.filter((e) => !e.why.trim()).map((e) => e.key);
    expect(uten.join(', ')).toBe('');
  });
});
