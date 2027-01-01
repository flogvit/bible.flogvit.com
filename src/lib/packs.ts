// What the native apps fetch (#406): which table goes in which pack, and how an
// app decides what a language needs. `scripts/build-packs.ts` writes the files.

/** Raised when an app must be changed to read the packs. An app leaves a higher one alone. */
export const PACK_FORMAT = 1;

/** One number per verse, in reading order: Genesis 1:1 is 1001001. */
export const verseKey = (book: number, chapter: number, verse: number) => book * 1_000_000 + chapter * 1000 + verse;

/** The study material of a language: table → the columns the apps read. JSON columns are written without spaces. */
export const STUDY_TABLES: Record<string, { columns: string[]; order: string; index?: string }> = {
  book_summaries: { columns: ['book_id', 'summary'], order: 'book_id' },
  book_context: { columns: ['book_id', 'context'], order: 'book_id' },
  chapter_summaries: { columns: ['book_id', 'chapter', 'summary'], order: 'book_id, chapter', index: 'book_id, chapter' },
  chapter_context: { columns: ['book_id', 'chapter', 'context'], order: 'book_id, chapter', index: 'book_id, chapter' },
  chapter_insights: { columns: ['book_id', 'chapter', 'type', 'content'], order: 'book_id, chapter', index: 'book_id, chapter' },
  important_words: { columns: ['book_id', 'chapter', 'word', 'explanation', 'article', 'person'], order: 'book_id, chapter, id', index: 'book_id, chapter' },
  verse_prayers: { columns: ['book_id', 'chapter', 'verse', 'prayer'], order: 'book_id, chapter, verse', index: 'book_id, chapter' },
  verse_sermons: { columns: ['book_id', 'chapter', 'verse', 'sermon'], order: 'book_id, chapter, verse', index: 'book_id, chapter' },
  themes: { columns: ['name', 'content'], order: 'name', index: 'name' },
  dictionary_articles: { columns: ['name', 'content'], order: 'name', index: 'name' },
  confessions: { columns: ['name', 'content'], order: 'name', index: 'name' },
  persons: { columns: ['name', 'content', 'ref_books'], order: 'name', index: 'name' },
  stories: { columns: ['slug', 'title', 'keywords', 'description', 'category', 'content'], order: 'id', index: 'slug' },
  timeline_periods: { columns: ['id', 'timeline_type', 'name', 'color', 'description', 'sort_order'], order: 'timeline_type, sort_order, id' },
  timeline_events: {
    columns: ['id', 'title', 'description', 'year', 'year_display', 'period_id', 'importance', 'sort_order', 'timeline_type', 'region', 'book_id', 'section_id'],
    order: 'timeline_type, sort_order, id',
  },
  timeline_references: { columns: ['event_id', 'book_id', 'chapter', 'verse_start', 'verse_end'], order: 'event_id, id', index: 'event_id' },
  timeline_book_sections: { columns: ['id', 'book_id', 'title', 'chapter_start', 'chapter_end', 'description', 'sort_order'], order: 'book_id, sort_order, id' },
  prophecy_categories: { columns: ['id', 'name', 'description'], order: 'seq' },
  prophecies: {
    columns: ['id', 'category_id', 'title', 'explanation', 'prophecy_book_id', 'prophecy_chapter', 'prophecy_verse_start', 'prophecy_verse_end'],
    order: 'seq',
  },
  prophecy_fulfillments: { columns: ['prophecy_id', 'book_id', 'chapter', 'verse_start', 'verse_end'], order: 'prophecy_id, id', index: 'prophecy_id' },
  gospel_parallel_sections: { columns: ['id', 'name', 'description', 'sort_order'], order: 'sort_order, id' },
  gospel_parallels: { columns: ['id', 'section_id', 'title', 'notes', 'sort_order'], order: 'sort_order, id' },
  gospel_parallel_passages: { columns: ['parallel_id', 'gospel', 'book_id', 'chapter', 'verse_start', 'verse_end', 'reference'], order: 'parallel_id, id', index: 'parallel_id' },
  days: { columns: ['id', 'name', 'content'], order: 'id' },
  daily_verses: { columns: ['date', 'book_id', 'chapter', 'verse_start', 'verse_end', 'note'], order: 'date', index: 'date' },
  number_symbolism: { columns: ['number', 'content'], order: 'number' },
  reading_plans: { columns: ['id', 'name', 'description', 'category', 'days', 'content'], order: 'seq' },
  reading_texts: { columns: ['id', 'date', 'name', 'series'], order: 'date, id', index: 'date' },
};

/** Tables that are read into a pack in another way than `STUDY_TABLES`, and which. */
export const OTHER_PACKS: Record<string, string> = {
  verses: 'bible/<edition>',
  bible_editions: 'the description of bible/<edition> in index.json',
  word4word: 'words/<language>, one file per book',
  references_: 'references/<language>',
  commentary_works: 'the description of commentary/<work>/<language> in index.json',
  commentary_sections: 'commentary/<work>/<language>, one file per book',
  reading_text_refs: 'study/<language>, through reading_texts',
  db_meta: 'search/<language>: the words the search knows are the same, and what passages are called; study/<language>, table person_links: who belongs together, and table how_are_you: the page «How are you?»',
};

/** Tables no pack has, and why. */
export const NOT_IN_PACKS: Record<string, string> = {
  books: 'the 66 books are part of the app',
  content_hashes: "the import's own bookkeeping",
  works: 'empty; the build stops when it is not',
  work_verse_refs: 'empty; the build stops when it is not',
};

export interface PackPart {
  /** The book, for a pack that is split. */
  book?: number;
  /** The same content has the same version. */
  version: string;
  /** Relative to index.json. */
  path: string;
  /** To download, and on the device. */
  bytes: number;
  size: number;
  /** Of the file as downloaded. */
  sha256: string;
  /** How many of each it holds: what an app tells about when there are more. */
  counts: Record<string, number>;
}

export interface Pack {
  id: string;
  kind: 'bible' | 'study' | 'references' | 'commentary' | 'words' | 'search' | 'media';
  /** `mul` for the one of the songs and films, which every language has a part in. */
  language: string;
  title?: string;
  about?: Record<string, unknown>;
  parts: PackPart[];
}

export interface PackIndex {
  format: number;
  /** Per language of the apps: the edition that is suggested, and the languages of its study material, nearest first. */
  languages: Record<string, { edition: string; study: string[] }>;
  packs: Pack[];
}

/**
 * The languages that need no other beside them: they have every table English,
 * the last of every chain, has. A language is translated table by table, so
 * having the stories says nothing about the timeline (#526).
 */
export function completeLanguages(tables: Set<string>[]): Set<string> {
  const needed = tables.filter((languages) => languages.has('en'));
  return new Set([...(needed[0] ?? [])].filter((language) => needed.every((languages) => languages.has(language))));
}

/** The study languages for a reader: down the chain until one that has everything. */
export function studyLanguages(chain: string[], complete: Set<string>, some: Set<string>): string[] {
  const out: string[] = [];
  for (const language of chain) {
    if (some.has(language)) out.push(language);
    if (complete.has(language)) break;
  }
  return out;
}
