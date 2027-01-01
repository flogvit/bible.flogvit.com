// The confessions of the churches (#668): free-bible's `generate/confessions/<language>/<id>.json`.

import type { VerseRef } from './bible.ts';
import { getSql } from './db.ts';
import { contentLanguageChain, currentContentLanguage } from './lang.ts';

/** What a sentence is about, in the order the confessions are put side by side. */
export const SUBJECTS = ['gud', 'jesus', 'fodsel', 'dod', 'dodsriket', 'oppstandelse', 'himmelfart', 'gjenkomst', 'anden', 'kirken', 'tilgivelse', 'de-dodes-oppstandelse', 'evig-liv', 'treenigheten', 'troen'] as const;
export type Subject = (typeof SUBJECTS)[number];

export interface ConfessionPart {
  subject: Subject;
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
  tradition: 'felles';
  /** What they are in order by. `when` is what the reader sees. */
  year: number;
  when: string;
  original: { language: 'la' | 'el'; edition: string };
  introduction: string;
  sections: { title: string; parts: ConfessionPart[] }[];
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
