// What an entry in the open catalogue is found by (#647): its words, the books of the Bible it has
// references to, and the language it is written in. Worked out from the text when it is
// approved and kept beside it, so a search never reads the texts themselves.

import type { SQL } from 'bun';
import { collectionAsText, type SharedCollection } from './shared-collection.ts';
import { findBook } from './books-data.ts';
import { LOCALES } from './i18n.ts';
import { findPlainRefs } from './plain-refs.ts';
import type { Published } from './publications.ts';
import { searchFold } from './search-fold.ts';
import type { SharedPlan } from './shared-plan.ts';
import { languageOf } from './text-language.ts';
import { parseData } from './user-data.ts';

export interface FoundBy {
  language: string | null;
  /** `,42,43,`: with a comma on both sides of each, one is looked for as `,4,`. */
  books: string;
  /** Folded, with a space in front of every word. */
  words: string;
}

/** A manuscript, or all the parts of a collection. */
const textOf = (dataType: Published, content: string) => (dataType === 'collections' ? collectionAsText(parseData<SharedCollection>(content)!) : content);

/** The text as it is read, without the signs it is written with. */
export function readText(dataType: Published, content: string): string {
  const plan = dataType === 'readingPlans' ? parseData<SharedPlan>(content) : null;
  const written = plan ? [plan.description, ...plan.readings.map((day) => day.text)].filter(Boolean).join('\n') : textOf(dataType, content);
  return written
    .replace(/!?\[([^\]]*)\]\(https?:[^)]*\)/g, '$1')
    .replace(/\[[a-z]+:(?:[^\]|]*\|)?([^\]|]*)\]/g, '$1')
    .replace(/^\s*(?:#{1,6}|[-*>])\s*/gm, '')
    .replace(/\*+/g, '')
    .trim();
}

/** `[ref:Høysangen 2,1|…]`: what stands before the chapter is the name, in the language of its author. */
const REFERENCE = /\[ref:\s*(\d?[^\d\]|]+?)\s*\d/g;

function booksIn(dataType: Published, content: string, language: string | null): number[] {
  const plan = dataType === 'readingPlans' ? parseData<SharedPlan>(content) : null;
  const text = plan ? plan.readings.map((day) => day.text ?? '').join('\n') : textOf(dataType, content);
  const named = [...text.matchAll(REFERENCE)].flatMap(([, name]) =>
    [language ?? 'en', ...LOCALES].map((lang) => findBook(name!, lang)).find(Boolean)?.id ?? []);
  const written = findPlainRefs(text, language ?? 'en').map((ref) => ref.bookId);
  const read = plan?.readings.flatMap((day) => day.chapters?.map((place) => place.bookId) ?? []) ?? [];
  return [...new Set([...named, ...written, ...read])].sort((a, b) => a - b);
}

export function foundBy(dataType: Published, title: string, content: string, author: string | null): FoundBy {
  const text = readText(dataType, content);
  const language = languageOf(`${title}\n${text}`);
  const books = booksIn(dataType, content, language);
  return {
    language,
    books: books.length ? `,${books.join(',')},` : '',
    words: ` ${searchFold([title, author, text].filter(Boolean).join('\n'))}`,
  };
}

/** What was approved before this was kept. */
export async function addFoundBy(sql: SQL): Promise<void> {
  const rows = (await sql`SELECT slug, data_type, title, content, author_name FROM published_texts WHERE words IS NULL`) as
    { slug: string; data_type: Published; title: string; content: string; author_name: string | null }[];
  for (const row of rows) {
    const { language, books, words } = foundBy(row.data_type, row.title, String(row.content), row.author_name);
    await sql`UPDATE published_texts SET language = ${language}, books = ${books}, words = ${words} WHERE slug = ${row.slug}`;
  }
}

const AROUND = 90;
/** The place in the text that has one of the words, for the one who wonders why it was found. */
export function placeIn(text: string, query: string): string | null {
  const words = [...text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)].map((word) => ({ at: word.index, end: word.index + word[0].length, folded: searchFold(word[0]) }));
  // The longest word says the most: «the good shepherd» is about the shepherd.
  for (const asked of searchFold(query).split(' ').filter(Boolean).sort((a, b) => b.length - a.length)) {
    const word = words.find(({ folded }) => folded.startsWith(asked));
    if (!word) continue;
    const from = word.at < AROUND ? 0 : Math.min(text.indexOf(' ', word.at - AROUND) + 1, word.at);
    const to = word.at + AROUND >= text.length ? text.length : Math.max(text.lastIndexOf(' ', word.at + AROUND), word.end);
    return `${from > 0 ? '… ' : ''}${text.slice(from, to).replace(/\s+/g, ' ').trim()}${to < text.length ? ' …' : ''}`;
  }
  return null;
}

export interface FoundPlace { text: string | null; /** The number of the part of a collection it is in, 0 for none. */ part: number }
/** Why an entry was found, and for a book or a series which part of it to open (#688). */
export function foundIn({ dataType, content }: { dataType: Published; content: string }, query: string): FoundPlace {
  if (dataType !== 'collections') return { text: placeIn(readText(dataType, content), query), part: 0 };
  const { description, parts } = parseData<SharedCollection>(content)!;
  const asked = searchFold(query).split(' ').filter(Boolean);
  const read = parts.map((part) => readText('devotionals', `${part.title}\n${part.content}`));
  const has = (text: string) => {
    const words = ` ${searchFold(text)}`;
    return asked.filter((word) => words.includes(` ${word}`)).length;
  };
  // The part with the most of the words, and the first of those.
  const hits = read.map(has);
  const most = Math.max(...hits);
  if (most === 0) return { text: placeIn(description, query), part: 0 };
  const at = hits.indexOf(most);
  return { text: placeIn(read[at]!, query), part: at + 1 };
}
