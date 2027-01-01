// The confessions of the churches (#668): free-bible's `generate/confessions/<language>/<id>.json`.

import type { VerseRef } from './bible.ts';
import { remembered } from './content-cache.ts';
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

/** Where a sentence stands on the page of its confession: the first part of the second section is «del-2-1». */
export const partId = (section: number, part: number) => `del-${section + 1}-${part + 1}`;
/** A number alone, as «3.1», is no name to find anything by. */
export const isNamed = (heading?: string) => heading !== undefined && /\p{L}/u.test(heading);

/** A sentence in a confession that refers to the Bible. */
export interface Cited {
  confession: string;
  title: string;
  /** What it stands under, and its `partId`. */
  under: string;
  at: string;
  question?: string;
  text: string;
  verses: VerseRef[];
}

/** Every sentence that refers to the Bible, in the language itself only: no English among the rows of a German chapter (#675). */
const citedIn = (lang: string) =>
  remembered(`confessions/cited/${lang}`, async (): Promise<Cited[]> =>
    (await getConfessions(lang)).filter((c) => c.language === lang).flatMap((c) => c.sections.flatMap((s, i) => s.parts.flatMap((p, j) => (p.verses.length ? [{
      confession: c.id, title: c.title, under: isNamed(p.heading) ? `${s.title}: ${p.heading}` : s.title, at: partId(i, j), question: p.question, text: p.text, verses: p.verses,
    }] : [])))));

/** What the confessions build on a chapter, or on one verse in it: each sentence with the verses it refers to there. */
export async function citedOn(bookId: number, chapter: number, lang = currentContentLanguage(), verse?: number): Promise<(Omit<Cited, 'verses'> & { verses: number[] })[]> {
  return (await citedIn(lang)).flatMap((one) => {
    const verses = one.verses.filter((r) => r.bookId === bookId && r.chapter === chapter).flatMap((r) => r.verses ?? (r.verse ? [r.verse] : []));
    return verses.length && (verse === undefined || verses.includes(verse)) ? [{ ...one, verses }] : [];
  });
}

/** What a theme is called among the subjects of the confessions. A theme they do not speak of by itself is not here. */
const THEME_SUBJECT: Record<string, Subject> = {
  arbeid: 'hverdagen', bonn: 'bonnen', dapen: 'dapen', 'de-dodes-oppstandelse': 'de-dodes-oppstandelse', 'de-ti-bud': 'budene',
  'den-hellige-and': 'anden', ekteskap: 'ekteskapet', 'evig-liv': 'evig-liv', fadervar: 'bonnen', 'guds-ord': 'skriften', himmelfarten: 'himmelfart',
  'jesu-gjenkomst': 'gjenkomst', 'jesus-messias': 'jesus', jul: 'fodsel', korset: 'dod', loven: 'budene', menigheten: 'kirken', nattverden: 'nattverden',
  omvendelse: 'omvendelse', oppstandelsen: 'oppstandelse', ovrigheten: 'hverdagen', rettferdiggjort: 'rettferdig', soningen: 'dod', syndefallet: 'synden', synden: 'synden',
  tilgivelse: 'tilgivelse', treenigheten: 'treenigheten', tro: 'troen',
};
export const subjectOfTheme = (theme: string): Subject | undefined => THEME_SUBJECT[theme];

/** The confessions that speak of a subject, by name, in the language itself only. */
export const speakOf = (subject: Subject, lang = currentContentLanguage()) =>
  remembered(`confessions/on/${subject}/${lang}`, async () =>
    (await getConfessions(lang)).filter((c) => c.language === lang && c.sections.some((s) => s.parts.some((p) => p.subject === subject))).map(({ id, title }) => ({ id, title })));

const plain = (s: string) => s.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The confession that is called the query, also when it is not written quite like the title: «apostolisk trosbekjennelse». */
export async function findConfession(query: string, lang = currentContentLanguage()): Promise<Confession | undefined> {
  const asked = plain(query), words = asked.split(' ');
  if (!asked) return undefined;
  const all = await getConfessions(lang);
  const inTitle = (title: string) => words.some((w) => w.length > 4) && words.every((w) => plain(title).split(' ').some((own) => own.startsWith(w.slice(0, 8)) && Math.abs(own.length - w.length) < 3));
  return all.find((c) => [c.title, ...c.alsoCalled].some((name) => plain(name) === asked)) ?? all.find((c) => inTitle(c.title));
}
