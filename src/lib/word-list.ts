// The words of some texts, and which of the texts each stands in. Held in memory
// by the commentaries (commentary-index.ts, #382) and the search (search-index.ts, #404).

import { queryWords, spaced, startsWord } from './word-match.ts';

/** Letters the tables' collation (utf8mb4_danish_ci) holds equal, though neither is the other with a mark. */
const SAME_LETTER: Record<string, string> = { ä: 'æ', ö: 'ø', ő: 'ø', ü: 'y', ű: 'y' };

/** One form for all that the database holds equal: case, marks, and the pairs above. */
export const fold = (text: string): string =>
  text.normalize('NFC').toLowerCase().replace(/[äöőüű]/g, (c) => SAME_LETTER[c]!).normalize('NFD').replace(/\p{M}/gu, '');

export const wordsOf = (text: string): string[] => fold(spaced(text)).split(' ').filter(Boolean);

/** The words of one language, sorted. Word `i` stands in `sections[from[i]]` up to `sections[from[i + 1]]`. */
export class WordList {
  constructor(
    private readonly ids: number[],
    readonly words: string[],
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

  /** Where word `i` stands: places in the list of ids. */
  sectionsOf(i: number): Uint16Array | Uint32Array {
    return this.sections.subarray(this.from[i]!, this.from[i + 1]!);
  }

  /** Which word it is, or -1. */
  indexOf(word: string): number {
    const i = this.firstFrom(word);
    return this.words[i] === word ? i : -1;
  }

  /** The first word that is not before `part`. */
  firstFrom(part: string): number {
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
export function wordList(ids: number[], perSection: Uint32Array[], numbers: Map<string, number>): WordList {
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
  // Written and read again: a word cut out of a text keeps all of that text in memory.
  return new WordList(ids, JSON.parse(JSON.stringify(sorted.map(([word]) => word))) as string[], from, sections);
}
