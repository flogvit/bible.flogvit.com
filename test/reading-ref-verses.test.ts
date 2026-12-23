// Every reading shows the verses its address names (#325).
//
// On Christmas Eve `Jes 9,1a.2.6-7@dnb2024` showed Isa 9:4 («For hver støvel som
// tramper i krigslarm») and lacked 9:1 («Folket som vandrer i mørket»). The page
// answered 200 and the block was full of text, so nothing but a comparison with
// the lectionary could see it.
//
// The expectation is worked out by ANOTHER route than the code under test: the
// code goes edition -> osmain -> osnb through `reading_text_refs`, while the test
// looks each verse of `display_ref` up in the finished table the reader's
// numbering choice uses (`getKvnMappingData().verseMap`).
//
// Needs the local DB (DBngin :3326) with imported content.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { resolveMappingId } from '@free-bible/kvn';
import { BOOK_IDS } from '@free-bible/kvn/types';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getSql } from '../src/lib/db.ts';
import { getReadingTextById, type ReadingTextWithSlots } from '../src/lib/bible.ts';
import { href } from '../src/lib/i18n.ts';
import { parseReadingRefMarkup, repairReadingRefs } from '../src/lib/reading-ref.ts';
import { enrichWithVerseText } from '../src/lib/reading-text-enrich.ts';
import { getChapterVerseCount } from '../src/lib/verse-counts.ts';
import { getKvnMappingData } from '../src/lib/verse-mapper.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const SEED_DATE = '2099-12-24';

/** `[ref:Jes 9,1a.2.6-7@dnb2024]` -> the osnb verses it names, as «chapter:verse». */
function expectedVerses(markup: string): string[] {
  const [, book, spec, system] = markup.match(/^\[ref:(.+?)\s+(\d[^@|\]]*)@([^|\]]+)/)!;
  const bookId = BOOK_IDS[book!]!;
  const { verseMap } = getKvnMappingData(resolveMappingId(system!) || system!)!;
  const osnb = (chapter: number, verse: number): [number, number] => {
    const hit = verseMap[`${bookId}-${chapter}-${verse}`];
    if (!hit) return [chapter, verse];
    const [, c, v] = hit.split('-').map(Number);
    return [c!, v!];
  };

  const out: string[] = [];
  const add = (c: number, v: number) => {
    const key = `${c}:${v}`;
    if (out[out.length - 1] !== key) out.push(key);
  };
  let chapter = 0;
  for (const span of spec!.replace(/[–—]/g, '-').split('.')) {
    const ends = span.split('-').map((end) => {
      const m = end.match(/^(?:(\d+),)?(\d+)[a-c]?$/)!;
      if (m[1]) chapter = Number(m[1]);
      return { chapter, verse: Number(m[2]) };
    });
    const from = ends[0]!;
    const to = ends[1] ?? from;
    if (from.chapter === to.chapter) {
      for (let v = from.verse; v <= to.verse; v++) add(...osnb(from.chapter, v));
      continue;
    }
    // Across a chapter break we only know the ends; between them it is our own
    // chapter lengths that count.
    const [fromCh, fromV] = osnb(from.chapter, from.verse);
    const [toCh, toV] = osnb(to.chapter, to.verse);
    for (let c = fromCh; c <= toCh; c++) {
      const last = c === toCh ? toV : getChapterVerseCount(bookId, c);
      for (let v = c === fromCh ? fromV : 1; v <= last; v++) add(c, v);
    }
  }
  return out;
}

/**
 * Verses a reading names and our own text does not have: it ends Romans at 16:24,
 * so `Rom 16,25-27` has no text to show. Listed one by one, so an address that
 * points past a chapter by mistake is still red.
 */
const NOT_IN_OUR_TEXT = new Set(['45:16:25', '45:16:26', '45:16:27']);

interface StoredRef {
  reading_text_id: number;
  slot_index: number;
  option_index: number;
  part_index: number;
  display_ref: string;
  book_id: number;
  chapter: number;
  verse_start: number;
  verse_end: number | null;
  part_start: string | null;
  part_end: string | null;
}

/** The osnb verses the reader is shown for one address, from the rows as STORED. */
async function shownVerses(rows: StoredRef[]): Promise<string[]> {
  const markup = rows[0]!.display_ref;
  const text = {
    slots: [{ options: [{ parts: [{ title: null, display_ref: markup, refs: [markup], ranges: rows }] }] }],
  } as unknown as ReadingTextWithSlots;
  const { verses } = await enrichWithVerseText(text, 'osnb', 'osnb');
  return verses[markup]!.map((v) => `${v.chapter}:${v.verse}`);
}

async function clearSeed(): Promise<void> {
  const sql = getSql();
  await sql`DELETE r FROM reading_text_refs r JOIN reading_texts t ON t.id = r.reading_text_id WHERE t.date = ${SEED_DATE}`;
  await sql`DELETE FROM reading_texts WHERE date = ${SEED_DATE}`;
}

/** Every stored version of every address; the same address on two days counts once when the rows agree. */
const stored = new Map<string, StoredRef[]>();
beforeAll(async () => {
  // Every deploy repairs the rows first (`ensureSchema()`). The local database is
  // shared, and a run of older code writes its own rows back.
  await repairReadingRefs(getSql());
  const rows = (await getSql()`
    SELECT r.reading_text_id, r.slot_index, r.option_index, r.part_index, r.display_ref,
           r.book_id, r.chapter, r.verse_start, r.verse_end, r.part_start, r.part_end
    FROM reading_text_refs r
    JOIN reading_texts t ON t.id = r.reading_text_id
    WHERE t.date < '2099-01-01' AND r.display_ref LIKE '%,%@%'
    ORDER BY r.reading_text_id, r.slot_index, r.option_index, r.part_index, r.sort_order
  `) as unknown as StoredRef[];
  const groups = Map.groupBy(rows, (r) =>
    [r.reading_text_id, r.slot_index, r.option_index, r.part_index, r.display_ref].join('|'),
  );
  for (const group of groups.values()) {
    stored.set(JSON.stringify(group.map((r) => [r.display_ref, r.chapter, r.verse_start, r.verse_end, r.part_start, r.part_end])), group);
  }
});
afterAll(clearSeed);

describe('every reading shows the verses its address names', () => {
  test('each address in the database, looked up verse by verse', async () => {
    expect(stored.size).toBeGreaterThan(300);
    const wrong: { markup: string; shown: string; expected: string }[] = [];
    for (const rows of stored.values()) {
      const markup = rows[0]!.display_ref;
      const shown = (await shownVerses(rows)).join(' ');
      const expected = expectedVerses(markup)
        .filter((v) => !NOT_IN_OUR_TEXT.has(`${rows[0]!.book_id}:${v}`))
        .join(' ');
      if (shown !== expected) wrong.push({ markup, shown, expected });
    }
    expect(wrong).toEqual([]);
  });

  test('the verses listed as missing from our text are missing', () => {
    for (const address of NOT_IN_OUR_TEXT) {
      const [book, chapter, verse] = address.split(':').map(Number);
      expect(getChapterVerseCount(book!, chapter!), address).toBeLessThan(verse!);
    }
  });

  test('a psalm begins with its first verse, not with its title', async () => {
    const parsed = parseReadingRefMarkup('[ref:Sal 67,2-4@dnb2024]')!;
    expect(parsed.rows[0]).toMatchObject({ chapter: 67, verseStart: 1, partStart: 'b' });
  });

  // Addresses whose osmain form does not exist in osnb, so the pruning deleted
  // the whole reading and no stored row was left for the sweep above to see.
  test.each([
    ['[ref:Joel 3,1-2@dnb2024]', ['3:1', '3:2']],
    ['[ref:Mal 4,5-6@dnb2024]', ['3:23', '3:24']],
    ['[ref:3 Joh 11@dnb2024]', ['1:11']],
  ])('%s has its verses', async (markup, expected) => {
    const parsed = parseReadingRefMarkup(markup)!;
    const rows = parsed.rows.map((r) => ({
      display_ref: markup, book_id: parsed.bookId, chapter: r.chapter, verse_start: r.verseStart, verse_end: r.verseEnd,
      part_start: r.partStart, part_end: r.partEnd,
    })) as StoredRef[];
    expect(await shownVerses(rows)).toEqual(expected);
  });
});

describe('the repair rewrites rows parsed with an older numbering', () => {
  const MARKUP = '[ref:Jes 9,1a.2.6-7@dnb2024]';

  test('Christmas Eve gets its verses back, and the second run changes nothing', async () => {
    const sql = getSql();
    await clearSeed();
    await sql`INSERT INTO reading_texts (date, name, series, language) VALUES (${SEED_DATE}, '#325', 'I', 'nb')`;
    const [row] = (await sql`SELECT id FROM reading_texts WHERE date = ${SEED_DATE}`) as unknown as { id: number }[];
    // What production held on 2026-12-23.
    for (const [chapter, start, end, order] of [[8, 23, 23, 0], [9, 4, 5, 1]]) {
      await sql`
        INSERT INTO reading_text_refs
          (reading_text_id, slot_index, option_index, part_index, title, display_ref,
           book_id, chapter, verse_start, verse_end, part_start, part_end, sort_order)
        VALUES (${row!.id}, 0, 0, 0, 'Fredsfyrsten', ${MARKUP}, 23, ${chapter}, ${start}, ${end}, ${null}, ${null}, ${order})
      `;
    }

    const report = await repairReadingRefs(sql);
    expect(report.repaired.map((r) => r.displayRef)).toContain(MARKUP);

    const text = (await getReadingTextById(row!.id))!;
    const { verses } = await enrichWithVerseText(text, 'osnb', 'osnb');
    const shown = Object.values(verses)[0]!;
    expect(shown.map((v) => `${v.chapter}:${v.verse}`)).toEqual(['8:23', '9:1', '9:5', '9:6']);

    const html = await (await app.request(href('nb', `/lesetekster/${SEED_DATE}`))).text();
    expect(html).toContain('Folket som vandrer i mørket');
    expect(html).not.toContain('For hver støvel');

    expect((await repairReadingRefs(sql)).repaired).toEqual([]);
  });
});
