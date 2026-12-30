// «How are you?»: what the reader can answer, and what each answer gives (#523).
//
// Everything that is written is in how-are-you/<language>.json, one file for each
// language that has the page. The helplines are of one country, so a language gets the
// page when somebody has written the prayers and found the numbers there, and not
// before. The verses are only named in the file: the words come from the Bible.

import nb from './how-are-you/nb.json' with { type: 'json' };
import { getStoryBySlug, getThemeByName, themeTitle } from './bible.ts';
import { getBookInfoById } from './books-data.ts';
import type { Locale } from './i18n.ts';
import { chapterReader, passageSpan, type PassageVerse } from './passages.ts';
import { songIndex, songPageUrl } from './songs.ts';
import { themeBook } from './theme-pictures.ts';
import { verseRefName } from './verse-ref-label.ts';
import { verseUrl } from '../views/verse-display.tsx';

export type Ref = [book: number, chapter: number, from?: number, to?: number];
export type More = { theme: string } | { story: string } | { chapter: Ref } | { song: string };
export interface Helpline { name: string; about: string; number: string; tel: string; chat?: [label: string, url: string] }
export interface AnswerText {
  sky: string;
  title: string;
  /** `story:<slug>`, `theme:<id>`, `weather:<name>`, or `answer:<name>` for one that is drawn for this page. */
  picture: string;
  /** For `answer:`: the verse it is drawn from, and whether it is night there. */
  drawnFrom?: Ref;
  night?: true;
  who: string;
  verse: Ref;
  prayer: string[];
  breathe?: true;
  /** The helplines: a row that opens, a box, or before everything else. */
  talk: 'row' | 'box' | 'first';
  /** Somebody may be a danger to the reader: one more helpline, and the police. */
  unsafe?: true;
  more: More[];
}
type Urgent = [text: string, number: string, tel: string, after?: string];
export interface Texts {
  words: typeof nb.words;
  talk: Omit<typeof nb.talk, 'lines' | 'unsafeLine' | 'urgent' | 'urgentUnsafe' | 'young'> & { lines: Helpline[]; unsafeLine: Helpline; urgent: Urgent; urgentUnsafe: Urgent; young: Urgent };
  skies: Record<string, { name: string; about: string; book: number; week: Ref[] }>;
  answers: Record<string, AnswerText>;
}

const TEXTS: Partial<Record<Locale, Texts>> = { nb: nb as unknown as Texts };
export const HOW_ARE_YOU_PATH = '/hvordan-har-du-det';
export const HOW_ARE_YOU_LOCALES = Object.keys(TEXTS) as Locale[];
export const howAreYouTexts = (locale: Locale): Texts | undefined => TEXTS[locale];

/** What stands over a psalm, «A psalm of David.», is not what the reader is to meet first. */
const HEADING = /^(?:Til korlederen\. )?(?:En (?:salme|sang|miktam)[^.]*\. )?(?:Av [A-ZÆØÅ][a-zæøå]+\. )?/;
export const withoutHeading = (text: string) => text.replace(HEADING, '');

export interface Row { kind: 'theme' | 'story' | 'chapter' | 'song'; id: string; name: string; path: string; book: number }
export interface Quote { ref: string; path: string; verses: PassageVerse[] }

const pathOf = ([book, chapter, from, to]: Ref) => verseUrl(getBookInfoById(book)!.short_name, chapter, from, to);

/** Everything on the page that is not in the file: the verses, and the names of what the reader can go on to. */
export async function howAreYouContent(texts: Texts, locale: Locale) {
  const [read, songs] = await Promise.all([chapterReader(), songIndex()]);
  const quote = async (ref: Ref): Promise<Quote> => {
    const [book, chapter, from = 1, to = from] = ref;
    return { ref: verseRefName(book, chapter, from, to), path: pathOf(ref), verses: await passageSpan(book, { startChapter: chapter, startVerse: from, endChapter: chapter, endVerse: to }, read) };
  };
  /** Null for what is not there (any more): the row is left out. */
  const row = async (more: More): Promise<Row | null> => {
    if ('theme' in more) {
      const theme = await getThemeByName(more.theme);
      return theme ? { kind: 'theme', id: theme.name, name: themeTitle(theme).split(' - ')[0]!, path: `/temaer/${encodeURIComponent(theme.name)}`, book: themeBook(theme.content) } : null;
    }
    if ('story' in more) {
      const story = await getStoryBySlug(more.story);
      return story ? { kind: 'story', id: story.slug, name: story.title, path: `/historier/${encodeURIComponent(story.slug)}`, book: 0 } : null;
    }
    if ('song' in more) {
      const song = songs?.songs.find((s) => s.id === more.song);
      return song ? { kind: 'song', id: song.id, name: song.title, path: songPageUrl(song, locale), book: 0 } : null;
    }
    const [book, chapter] = more.chapter;
    return { kind: 'chapter', id: `${book}-${chapter}`, name: verseRefName(book, chapter), path: pathOf(more.chapter), book };
  };
  const [answers, weeks] = await Promise.all([
    Promise.all(Object.entries(texts.answers).map(async ([id, answer]) => ({ id, ...answer, quote: await quote(answer.verse), rows: (await Promise.all(answer.more.map(row))).filter((r) => r !== null) }))),
    Promise.all(Object.entries(texts.skies).map(async ([sky, { week }]) => [sky, await Promise.all(week.map(quote))] as const)),
  ]);
  return { answers, weeks: Object.fromEntries(weeks) };
}
export type Answer = Awaited<ReturnType<typeof howAreYouContent>>['answers'][number];
