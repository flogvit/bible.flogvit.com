// What can be put into a text (#581, #582): everything that has a name and a page, and the words that
// are explained. A search among names, so what is named like the query comes first, and what only
// mentions it is left out. The kinds are those in public/js/content-refs.js.

import {
  getAllDays, getDictionaryList, getGospelParallels, getAllNumberSymbolism, getAllPersonsData, getAllReadingPlansList, getAllStories, getAllThemes, getBibleTimeline,
  getImportantWordsNamed, getProphecies, themeTitle, type DayData, type NumberSymbolismData,
} from './bible.ts';
import { booksData, bookName } from './books-data.ts';
import { atlas, hasMap } from './chapter-map.ts';
import { remembered } from './content-cache.ts';
import { currentLocale, tCtx } from './i18n.ts';
import { currentContentLanguage } from './lang.ts';
import { searchFold } from './search-fold.ts';
import { parseStandardRef } from './standard-ref-parser.ts';
import { verseRefName } from './verse-ref-label.ts';
import { walkWords } from './walk-words.ts';

/** `plain`: an important word without an article. It has no page, and goes in as its explanation. */
export interface ContentHit { kind: string; id: string; title: string; line: string; plain?: true }

/** Of each kind, when all are asked for; and of one, when it alone is. */
const PER_KIND = 5;
const OF_ONE = 100;
const MOST = 1000;
const LINE = 140;

const short = (line: string) => (line.length <= LINE ? line : `${line.slice(0, LINE).trimEnd()}…`);

/** Every name there is in this language, in the order each kind is shown on its own page. */
const names = (): Promise<ContentHit[]> => remembered(`content-names/${currentLocale()}/${currentContentLanguage()}`, async () => {
  const [persons, stories, themes, days, prophecies, parallels, numbers, plans, { periods, events }, { stops }, articles] = await Promise.all([
    getAllPersonsData(), getAllStories(), getAllThemes(), getAllDays(), getProphecies(), getGospelParallels(), getAllNumberSymbolism(), getAllReadingPlansList(),
    getBibleTimeline(), walkWords(tCtx()), getDictionaryList(),
  ]);
  return [
    persons.map((p) => ({ kind: 'person', id: p.id, title: p.name, line: p.title })).sort((a, b) => a.title.localeCompare(b.title, currentLocale())),
    stories.map((s) => ({ kind: 'historie', id: s.slug, title: s.title, line: s.description ?? '' })),
    themes.map((s) => ({ kind: 'tema', id: s.name, title: themeTitle(s).split(' - ')[0]!, line: '' })),
    articles.map((a) => ({ kind: 'ord', id: a.id, title: a.title, line: a.introduction })).sort((a, b) => a.title.localeCompare(b.title, currentLocale())),
    atlas(currentLocale()).places.map(([id, name]) => ({ kind: 'kart', id: `all/${id}`, title: name, line: '' })),
    periods.flatMap((period) => [
      { kind: 'tid', id: period.id, title: period.name, line: period.description ?? '' },
      ...events.filter((e) => e.period_id === period.id).map((e) => ({ kind: 'tid', id: `${period.id}/${e.id}`, title: e.title, line: e.year_display ?? '' })),
    ]),
    stops.map((stop) => ({ kind: 'vandring', id: stop.id, title: stop.title, line: stop.when })),
    days.map((d) => ({ kind: 'dag', id: d.id, title: d.name, line: (JSON.parse(d.content) as DayData).description ?? '' })),
    prophecies.map((p) => ({ kind: 'profeti', id: String(p.id), title: p.title, line: p.explanation ?? '' })),
    parallels.map((p) => ({ kind: 'parallell', id: String(p.id), title: p.title, line: p.section?.name ?? '' })),
    numbers.map((n) => ({ kind: 'tall', id: String(n.number), title: String(n.number), line: (JSON.parse(n.content) as NumberSymbolismData).meaning })),
    plans.map((p) => ({ kind: 'plan', id: p.id, title: p.name, line: p.description ?? '' })),
    booksData.map((b) => ({ kind: 'bok', id: String(b.id), title: bookName(b), line: '' })),
  ].flat().map((hit) => ({ ...hit, line: short(hit.line) }));
});

/** 0: the name is the query, 1: it begins with it, 2: a word in it does, 3: it is somewhere in it. */
function nearness(title: string, query: string): number {
  const name = searchFold(title);
  if (name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(query))) return 2;
  return name.includes(query) ? 3 : 4;
}

/** «Acts 13»: the map of that chapter. */
function chapterMapHit(written: string): ContentHit[] {
  const { bookId, chapter } = parseStandardRef(written)[0] ?? {};
  return bookId && chapter && hasMap(bookId, chapter) ? [{ kind: 'kart', id: `${bookId}.${chapter}`, title: `${tCtx()('fig.map')}: ${verseRefName(bookId, chapter)}`, line: '' }] : [];
}

/** `kind`: only that one. Without a query it is all there is of it. */
export async function searchContent(written: string, kind?: string): Promise<ContentHit[]> {
  const query = searchFold(written.trim());
  const isAsked = (one: string) => !kind || one === kind;
  if (!query) return kind ? (await names()).filter((hit) => hit.kind === kind).slice(0, MOST) : [];
  const [named, words] = await Promise.all([names(), isAsked('ord') ? getImportantWordsNamed(written) : []]);
  const articles = new Set(named.filter((hit) => hit.kind === 'ord').map((hit) => searchFold(hit.title)));
  const explained = words.filter((w) => !articles.has(searchFold(w.word))).map((w): ContentHit => ({ kind: 'ord', id: w.word, title: w.word, line: w.explanation, plain: true }));
  const near = [...named, ...explained]
    // Of a number the number itself, not every name with the digit in it.
    .filter((hit) => isAsked(hit.kind) && (hit.kind !== 'tall' || hit.id === query))
    .map((hit) => ({ hit, near: nearness(hit.title, query) }))
    .filter(({ near }) => near < 4)
    .sort((a, b) => a.near - b.near);
  const seen = new Map<string, number>();
  const hits = near.filter(({ hit }) => {
    const n = (seen.get(hit.kind) ?? 0) + 1;
    seen.set(hit.kind, n);
    return n <= (kind ? OF_ONE : PER_KIND);
  });
  return [...(isAsked('kart') ? chapterMapHit(written) : []), ...hits.map(({ hit }) => hit)];
}
