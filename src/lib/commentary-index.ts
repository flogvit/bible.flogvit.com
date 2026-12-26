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
import { queryWords, spaced, startsWord } from './word-match.ts';

/** Letters the tables' collation (utf8mb4_danish_ci) holds equal, though neither is the other with a mark. */
const SAME_LETTER: Record<string, string> = { ä: 'æ', ö: 'ø', ő: 'ø', ü: 'y', ű: 'y' };

/** One form for all that the database holds equal: case, marks, and the pairs above. */
export const fold = (text: string): string =>
  text.normalize('NFC').toLowerCase().replace(/[äöőüű]/g, (c) => SAME_LETTER[c]!).normalize('NFD').replace(/\p{M}/gu, '');

const wordsOf = (text: string): string[] => fold(spaced(text)).split(' ').filter(Boolean);

/** The words of one language, sorted. Word `i` stands in `sections[from[i]]` up to `sections[from[i + 1]]`. */
class WordList {
  constructor(
    private readonly ids: number[],
    private readonly words: string[],
    private readonly from: Uint32Array,
    private readonly sections: Uint16Array | Uint32Array,
  ) {}

  size(): { oppforinger: number; byte: number } {
    return { oppforinger: this.words.length, byte: this.from.byteLength + this.sections.byteLength };
  }

  /** The sections with all the words of the query, or null when it has none to look for. */
  candidates(query: string): number[] | null {
    const parts = queryWords(query).flatMap((word) => {
      const anywhere = !startsWord(word);
      return wordsOf(word).map((part) => ({ part, anywhere }));
    });
    if (!parts.length) return null;
    /** How many of the parts, from the first on, each section has. */
    const has = new Uint16Array(this.ids.length);
    parts.forEach(({ part, anywhere }, n) => {
      for (let i = anywhere ? 0 : this.firstFrom(part); i < this.words.length; i++) {
        const word = this.words[i]!;
        if (!anywhere && !word.startsWith(part)) break;
        if (anywhere && !word.includes(part)) continue;
        for (let at = this.from[i]!; at < this.from[i + 1]!; at++) {
          const section = this.sections[at]!;
          if (has[section] === n) has[section] = n + 1;
        }
      }
    });
    return this.ids.filter((_, section) => has[section] === parts.length);
  }

  /** The first word that is not before `part`. */
  private firstFrom(part: string): number {
    let low = 0;
    let high = this.words.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.words[middle]! < part) low = middle + 1;
      else high = middle;
    }
    return low;
  }
}

/** `numbers` gives each word the number it has in `perSection`. */
function wordList(ids: number[], perSection: Uint32Array[], numbers: Map<string, number>): WordList {
  const sorted = [...numbers].sort(([a], [b]) => (a < b ? -1 : 1));
  const place = new Uint32Array(sorted.length);
  sorted.forEach(([, number], i) => (place[number] = i));
  const from = new Uint32Array(sorted.length + 1);
  for (const section of perSection) for (const number of section) from[place[number]! + 1]!++;
  for (let i = 0; i < sorted.length; i++) from[i + 1]! += from[i]!;
  const next = from.slice();
  const total = from[sorted.length]!;
  const sections = ids.length <= 0xffff ? new Uint16Array(total) : new Uint32Array(total);
  perSection.forEach((section, n) => {
    for (const number of section) sections[next[place[number]!]!++] = n;
  });
  return new WordList(ids, sorted.map(([word]) => word), from, sections);
}

const SECTIONS_SQL = `
  SELECT id, language FROM commentary_sections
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
      await Bun.sleep(3 * (performance.now() - began));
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

/** Whether to make the list. The web server does; MCP, with a third of the memory, does not. */
export function useCommentaryIndex(on: boolean): void {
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
