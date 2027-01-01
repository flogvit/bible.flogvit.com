// The confessions of the churches (#668): free-bible's `generate/confessions/<language>/<id>.json`.

import type { VerseRef } from './bible.ts';
import { getSql } from './db.ts';
import { contentLanguageChain, currentContentLanguage } from './lang.ts';

/** What a sentence is about, in the order the confessions are put side by side. */
export const SUBJECTS = ['gud', 'utvelgelsen', 'jesus', 'fodsel', 'dod', 'dodsriket', 'oppstandelse', 'himmelfart', 'gjenkomst', 'anden', 'kirken', 'tilgivelse', 'de-dodes-oppstandelse', 'evig-liv', 'synden', 'frivilje', 'rettferdig', 'gjerninger', 'sakramentene', 'dapen', 'omvendelse', 'skriftemal', 'nattverden', 'budene', 'bonnen', 'skriften', 'embetet', 'skikker', 'helgener', 'hverdagen', 'ekteskapet', 'klosterliv', 'dagen', 'treenigheten', 'troen'] as const;
export type Subject = (typeof SUBJECTS)[number];

/** The churches the confessions belong to, in the order they are listed. */
export const TRADITIONS = ['felles', 'katolsk', 'ortodoks', 'luthersk', 'reformert', 'anglikansk', 'metodistisk', 'baptistisk', 'mennonittisk', 'pinse'] as const;
export type Tradition = (typeof TRADITIONS)[number];

export interface ConfessionPart {
  /** None in a preface, which is not put side by side with anything. */
  subject?: Subject;
  /** What stands above it: «The first commandment». */
  heading?: string;
  /** The question it answers, in a catechism. */
  question?: string;
  text: string;
  /** What is said in the West, where east and west differ. */
  west?: string;
  original: string;
  verses: VerseRef[];
}

export interface Confession {
  id: string;
  /** The language of the text. */
  language: string;
  title: string;
  alsoCalled: string[];
  tradition: Tradition;
  /** What they are in order by. `when` is what the reader sees. */
  year: number;
  when: string;
  original: { language: 'la' | 'el' | 'de' | 'en' | 'nl'; edition: string };
  introduction: string;
  /** `lead` stands under the title. A preface is folded, so the page opens with the text itself. */
  sections: { title: string; lead?: string; preface?: true; parts: ConfessionPart[] }[];
}

/** Every confession, the oldest first, each in the nearest language it is written in. */
export async function getConfessions(lang = currentContentLanguage()): Promise<Confession[]> {
  const chain = contentLanguageChain(lang);
  const rows = (await getSql().unsafe(
    `SELECT name, content, language FROM confessions WHERE language IN (${chain.map(() => '?').join(', ')})`,
    [...chain],
  )) as { name: string; content: string; language: string }[];
  rows.sort((a, b) => chain.indexOf(b.language) - chain.indexOf(a.language));
  return [...new Map(rows.map((r) => [r.name, r])).values()]
    .map((r) => ({ ...JSON.parse(r.content), id: r.name, language: r.language }) as Confession)
    .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
}

const plain = (s: string) => s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The confession that is called the query, also when it is not written quite like the title: «apostolisk trosbekjennelse». */
export async function findConfession(query: string, lang = currentContentLanguage()): Promise<Confession | undefined> {
  const asked = plain(query), words = asked.split(' ');
  if (!asked) return undefined;
  const all = await getConfessions(lang);
  const inTitle = (title: string) => words.some((w) => w.length > 4) && words.every((w) => plain(title).split(' ').some((own) => own.startsWith(w.slice(0, 8)) && Math.abs(own.length - w.length) < 3));
  return all.find((c) => [c.title, ...c.alsoCalled].some((name) => plain(name) === asked)) ?? all.find((c) => inTitle(c.title));
}
