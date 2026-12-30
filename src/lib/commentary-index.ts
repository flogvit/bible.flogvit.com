// Which sections of the commentaries a word can stand in (#382).
//
// Every search read all of the commentary text, 64 MB, to find the few sections
// with the word: more than everything else a search asks for, together. This is a
// list of the words in each section, held in memory and made in the background.
// It gives CANDIDATES in reading order and nothing more: the database decides,
// with the same condition as before (`word-match.ts`). It may name a section too
// many, never one too few.
//
// While there is no list, the search reads the text as before. No request waits.

import { whenContentIsNew } from './content-cache.ts';
import { getSql, withRetryBudget } from './db.ts';
import { loggFeil } from './error-handler.ts';
import { registrerMinnekilde, type Minnemaaling } from './minne-regnskap.ts';
import { wordList, wordsOf, type WordList } from './word-list.ts';

const SECTIONS_SQL = `
  SELECT id, language FROM commentary_sections
  WHERE language NOT LIKE '%-old'
  ORDER BY book_id, osnb_chapter_from, osnb_verse_from, section_no, id`;
const TEXTS_SQL = `
  SELECT s.id, s.paragraphs
  FROM JSON_TABLE(?, '$[*]' COLUMNS (id INT PATH '$')) wanted JOIN commentary_sections s ON s.id = wanted.id`;
const AT_A_TIME = 50;

/** Reads the text a little at a time, with a rest three times as long: at most a quarter of one CPU. */
async function read(wanted: () => boolean): Promise<Map<string, WordList> | null> {
  const made = new Map<string, WordList>();
  const all = (await getSql().unsafe(SECTIONS_SQL)) as unknown as { id: number; language: string }[];
  for (const [language, rows] of Map.groupBy(all, (row) => row.language)) {
    const ids = rows.map((row) => row.id);
    const numbers = new Map<string, number>();
    const numberOf = (word: string): number => {
      const known = numbers.get(word) ?? numbers.size;
      numbers.set(word, known);
      return known;
    };
    const perSection: Uint32Array[] = [];
    for (let i = 0; i < ids.length; i += AT_A_TIME) {
      const began = performance.now();
      const batch = ids.slice(i, i + AT_A_TIME);
      const texts = (await getSql().unsafe(TEXTS_SQL, [JSON.stringify(batch)])) as unknown as { id: number; paragraphs: string }[];
      const byId = new Map(texts.map((row) => [row.id, row.paragraphs]));
      for (const id of batch) perSection.push(Uint32Array.from([...new Set(wordsOf(byId.get(id) ?? ''))], numberOf));
      if (!hurry) await Bun.sleep(3 * (performance.now() - began));
      if (!wanted()) return null;
    }
    made.set(language, wordList(ids, perSection, numbers));
  }
  return made;
}

let use = false;
let lists: Map<string, WordList> | null = null;
/** The reading in progress. One that is not this one any more is thrown away. */
let reading: Promise<void> | null = null;

registrerMinnekilde('commentary-index/lists', (): Minnemaaling => {
  const sizes = [...(lists?.values() ?? [])].map((list) => list.size());
  return { oppforinger: sizes.reduce((n, s) => n + s.oppforinger, 0), byte: sizes.reduce((n, s) => n + s.byte, 0) };
});

function letGo(): void {
  lists = null;
  reading = null;
}
whenContentIsNew(letGo);

/** A test has nobody else to leave the CPU to. */
let hurry = false;

/** Whether to make the list. The web server does; MCP, with a third of the memory, does not. */
export function useCommentaryIndex(on: boolean, inHurry = false): void {
  hurry = inHurry;
  use = on;
  letGo();
}

/** Makes the list if it is wanted and missing. When it fails, the next search tries again. */
export function makeCommentaryIndex(): Promise<void> {
  if (!use || lists) return Promise.resolve();
  if (reading) return reading;
  // A retry budget of its own: this goes on after the request that began it (#107).
  const mine: Promise<void> = withRetryBudget(() => read(() => reading === mine))
    .then((made) => {
      if (reading === mine) lists = made;
    })
    .catch((err) => loggFeil('[commentary-index] not made', err))
    .finally(() => {
      if (reading === mine) reading = null;
    });
  reading = mine;
  return mine;
}

/** The ids of the sections the query can stand in, in reading order. Null when the list cannot tell. */
export function commentaryCandidates(query: string, language: string): number[] | null {
  void makeCommentaryIndex();
  if (!lists) return null;
  const list = lists.get(language);
  return list ? list.candidates(query) : [];
}
