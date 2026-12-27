// What a reader can mean by a word (#404): the word itself, another ending of it,
// a word that means the same, one that sounds the same, or one spelled nearly so.
//
// The names and the words that mean the same are written by hand in free-bible
// (`generate/search_words/`); the import keeps them in `db_meta`, one document per
// language. Without them the search still knows sounds and spelling.

import { getSql } from './db.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';
import { spaced } from './word-match.ts';
import type { WordList } from './word-list.ts';

export interface NamedPassage {
  book: number;
  chapter: number;
  from?: number;
  to?: number;
  /** The slug of the story about it. */
  story?: string;
  /** What it is called, the usual name first. */
  names: string[];
}

export interface SearchWords {
  endings: string[];
  common: string[];
  same: string[][];
  passages: NamedPassage[];
}

const NO_WORDS: SearchWords = { endings: [], common: [], same: [], passages: [] };

/** The `db_meta` row the import keeps the words of a language in. */
export const searchWordsKey = (language: string) => `search_words/${language}`;

export async function readSearchWords(language: string): Promise<SearchWords> {
  const rows = (await getSql()`SELECT value FROM db_meta WHERE \`key\` = ${searchWordsKey(language)}`) as { value: string }[];
  return rows[0] ? (JSON.parse(rows[0].value) as SearchWords) : NO_WORDS;
}

const SAME_LETTER: Record<string, string> = { ä: 'æ', ö: 'ø', ü: 'y', å: 'å' };

/** A word without case and marks; æ, ø and å are letters of their own, so «ånd» is not «and». */
export const plain = (text: string): string =>
  text.normalize('NFC').toLowerCase().replace(/[^\u0000-\u007fæøå]/gu, (c) => SAME_LETTER[c] ?? c.normalize('NFD').replace(/\p{M}/gu, ''));

/** The words of a text, plain, in order. */
export const plainWords = (text: string): string[] => plain(spaced(text)).split(' ').filter(Boolean);

// ---------- the sound ----------

type Rule = [RegExp, string];
/** For names, which are the words people spell in most ways: Zakkeus, Sakeus, Zacchaeus. */
const EVERYWHERE: Rule[] = [[/ph/g, 'f'], [/th/g, 't'], [/dt/g, 't'], [/ck/g, 'k'], [/ß/g, 's'], [/tz/g, 's'], [/œ/g, 'e']];
const LAST: Rule[] = [
  [/ch/g, 'k'], [/c(?=[eiyæø])/g, 's'], [/c/g, 'k'], [/qu/g, 'kv'], [/q/g, 'k'], [/x/g, 'ks'], [/z/g, 's'], [/w/g, 'v'],
  [/aa/g, 'a'], [/å/g, 'a'], [/ae|æ/g, 'e'], [/oe|ø/g, 'o'], [/(?<=.)h/g, ''], [/[yj]/g, 'i'], [/(.)\1+/g, '$1'],
];
const NORDIC: Rule[] = [
  [/^(hv|w)/, 'v'], [/^[hgdl]j/, 'j'], [/^(skj|stj|sch|sh|sj)/, 'S'], [/^sk(?=[iy]|ei|øy)/, 'S'], [/^[kt]j/, 'K'],
  [/ai|ei/g, 'e'], [/øy|oy/g, 'o'], [/nd(?=$|e)/g, 'n'], [/ld(?=$|e)/g, 'l'], [/rd$/, 'r'], [/ig$/, 'i'], [/gt/g, 'kt'], [/ou/g, 'o'],
];
const SOUNDS: Record<string, Rule[]> = {
  nb: NORDIC, nn: NORDIC, sv: NORDIC,
  en: [[/^kn/, 'n'], [/^wr/, 'r'], [/gh(?=t|$)/g, ''], [/sh/g, 'S'], [/ee|ea|ie|ei|ey/g, 'i'], [/oo|ou/g, 'u'], [/(?<=...)e$/, '']],
  de: [[/sch/g, 'S'], [/v/g, 'f'], [/ie/g, 'i'], [/ai/g, 'ei'], [/æu/g, 'eu'], [/d$/, 't']],
  fr: [
    [/ch/g, 'S'], [/qu/g, 'k'], [/eau|au/g, 'o'], [/ai|ei/g, 'e'], [/ou/g, 'u'], [/gu(?=[eiy])/g, 'g'], [/g(?=[eiy])/g, 'j'],
    [/^h/, ''], [/(?<=...)(ent|es|e|s|x|t|d)$/, ''],
  ],
  es: [[/h/g, ''], [/v/g, 'b'], [/ll/g, 'y'], [/qu/g, 'k'], [/g(?=[ei])/g, 'j']],
};

/** How a word sounds, written the same way whatever letters it is spelled with. */
export function soundOf(word: string, language: string): string {
  let s = word;
  for (const rules of [EVERYWHERE, SOUNDS[language] ?? [], LAST]) for (const [from, to] of rules) s = s.replace(from, to);
  return s;
}

// ---------- the spelling ----------

/** How many letters are wrong, left out, too many or in the wrong order; `most + 1` when it is more than `most`. */
export function lettersWrong(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (same ? 0 : 1));
      if (!same && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j]!, before[j - 2]! + 1);
    }
    if (Math.min(...next) > most) return most + 1;
    before = row;
    row = next;
  }
  return row[b.length]!;
}

// ---------- the meaning ----------

/** How near a word is to the one typed. */
export const NEAR = { typed: 1, longer: 0.75, ending: 0.92, sound: 0.85, same: 0.8, spelling: 0.75 } as const;

export interface Term {
  /** As typed, plain. */
  word: string;
  /** It says nothing about what is looked for. */
  common: boolean;
  /** The words it can stand for, and how near each is. */
  ways: Map<string, number>;
  /** It is no word that is there: what it stands for is a guess from the sound or the spelling. */
  guess?: 'sound' | 'spelling';
}

/** The shortest a word can be without its ending: «mann» is not «ma» + «nn». */
const stemMin = (ending: string) => (ending.length === 1 ? 4 : 3);

/** What is left of a word without each ending it can have, and itself. */
const stemsOf = (word: string, endings: string[]): string[] =>
  [word, ...endings.filter((e) => word.endsWith(e) && word.length - e.length >= stemMin(e)).map((e) => word.slice(0, -e.length))];

const MOST_LONGER = 400;
const MOST_NEAR = 4;
/** To find what an unknown word is meant to be, every word there is must be looked at. */
const MOST_GUESSES = 8;

/** «fader vaar», «naade», «Oesterreich»: how å, æ, ø and ü are typed without them. */
const respelled = (word: string) => word.replace(/aa/g, 'å').replace(/ae/g, 'æ').replace(/oe/g, 'ø').replace(/ue/g, 'y');
const HAS_THOSE = new Set(['nb', 'nn', 'sv', 'fi', 'de']);

/** What each word of the query can stand for, among the words that are there. */
export function understand(query: string, words: SearchWords, lists: WordList[], language: string): Term[] {
  const endings = new Set(['', ...words.endings]);
  const common = new Set(words.common);
  let guesses = 0;
  const isThere = (word: string) => common.has(word) || lists.some((list) => list.indexOf(word) >= 0);
  return plainWords(query).map((typed) => {
    // Both when both are there: 1930 has one «Vaar», and «Baal» is not «bål».
    const other = HAS_THOSE.has(language) ? respelled(typed) : typed;
    const isOther = other !== typed && isThere(other);
    const word = isOther && !isThere(typed) ? other : typed;
    const ways = new Map<string, number>();
    const add = (found: string, near: number) => {
      if ((ways.get(found) ?? 0) < near) ways.set(found, near);
    };
    // Lone letters are what is left of «brother's» and «l'amour».
    if (common.has(word) || /^\D$/.test(word)) return { word, common: true, ways: new Map([[word, NEAR.typed]]) };

    if (isOther) add(other, NEAR.typed);
    for (const list of lists) {
      if (/^\d+$/.test(word)) {
        if (list.indexOf(word) >= 0) add(word, NEAR.typed);
        continue; // 10 is not the beginning of 1000.
      }
      const first = list.firstFrom(word);
      for (let i = first; i < Math.min(list.words.length, first + MOST_LONGER) && list.words[i]!.startsWith(word); i++) {
        const rest = list.words[i]!.slice(word.length);
        add(list.words[i]!, !rest ? NEAR.typed : endings.has(rest) ? NEAR.ending : NEAR.longer);
      }
    }
    const withEndings = (stem: string, near: number, shortToo = true) => {
      for (const ending of endings) {
        if (ending && (stem.length < stemMin(ending) || (!shortToo && ending.length === 1))) continue;
        for (const list of lists) if (list.indexOf(stem + ending) >= 0) add(stem + ending, near);
      }
    };
    const stems = stemsOf(word, words.endings);
    // One letter for another is as often another word: «Jesus» is not «Jesua».
    for (const stem of stems.slice(1)) withEndings(stem, NEAR.ending, word.length - stem.length > 1);

    // The group a word stands in as it is comes before those only a form of it stands in: «sinne» is not «sinn».
    const own = words.same.filter((group) => group.includes(word));
    const groups = own.length ? own : words.same.filter((group) => group.some((w) => stems.includes(w) || stemsOf(w, words.endings).includes(word)));
    for (const group of groups) for (const w of group) withEndings(w, NEAR.same);

    // A word that is there is spelled right.
    let guess: Term['guess'];
    if (!ways.size && word.length >= 4 && !/\d/.test(word) && guesses++ < MOST_GUESSES) {
      const nearest = nearestTo(word, lists, language);
      guess = nearest.how;
      for (const found of nearest.words) {
        add(found, NEAR[nearest.how]);
        for (const stem of stemsOf(found, words.endings)) withEndings(stem, NEAR[nearest.how] * NEAR.ending);
      }
      if (!ways.size) guess = undefined;
    }
    return { word, common: false, ways, guess };
  });
}

interface Nearest { how: 'sound' | 'spelling'; words: string[] }
/** One search asks about the same word several times, and typing on asks again. */
const asked = new Map<string, Nearest>();
const MOST_ASKED = 200;
registrerMinnekilde('search-words/asked', () => ({ oppforinger: asked.size }));

function nearestTo(word: string, lists: WordList[], language: string): Nearest {
  const key = `${language}/${lists.reduce((n, l) => n + l.words.length, 0)}/${word}`;
  const known = asked.get(key) ?? lookForNearest(word, lists, language);
  asked.delete(key);
  asked.set(key, known);
  if (asked.size > MOST_ASKED) asked.delete(asked.keys().next().value!);
  return known;
}

/** The words that sound like it; without any, those with a letter or two wrong. */
function lookForNearest(word: string, lists: WordList[], language: string): Nearest {
  const most = word.length >= 8 ? 2 : 1;
  const sound = soundOf(word, language);
  const sounds = new Map<string, { wrong: number; often: number }>();
  const spelled = new Map<string, { wrong: number; often: number }>();
  for (const list of lists) {
    list.words.forEach((w, i) => {
      if (Math.abs(w.length - word.length) > 4) return;
      const often = () => list.sectionsOf(i).length;
      if (soundOf(w, language) === sound) sounds.set(w, { wrong: lettersWrong(word, w, 6), often: often() + (sounds.get(w)?.often ?? 0) });
      const wrong = lettersWrong(word, w, most);
      if (wrong <= most) spelled.set(w, { wrong, often: often() + (spelled.get(w)?.often ?? 0) });
    });
  }
  const best = (found: typeof sounds) => {
    const sorted = [...found].sort(([, a], [, b]) => a.wrong - b.wrong || b.often - a.often);
    return sorted.filter(([, f]) => f.wrong === sorted[0]![1].wrong).slice(0, MOST_NEAR).map(([w]) => w);
  };
  return sounds.size ? { how: 'sound', words: best(sounds) } : { how: 'spelling', words: best(spelled) };
}

/** The words that carry the query; all of them when every word is a common one. */
export const telling = (terms: Term[]): Term[] => {
  const some = terms.filter((t) => !t.common);
  return some.length ? some : terms;
};
