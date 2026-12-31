// What can be put into a text (#582): everything that has a name and a page, and the words that
// are explained. A search among names, so what is named like the query comes first, and what only
// mentions it is left out.

import {
  getImportantWordsNamed, searchDays, searchGospelParallels, searchNumberSymbolism, searchPersons, searchProphecies, searchStories, searchThemes,
} from './bible.ts';
import { searchFold } from './search-fold.ts';

export interface ContentHit { kind: string; id: string; title: string; line: string }

const PER_KIND = 5;
const LINE = 140;

/** 0: the name is the query, 1: it begins with it, 2: a word in it does, 3: it is somewhere in it. */
function nearness(title: string, query: string): number {
  const name = searchFold(title);
  if (name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(query))) return 2;
  return name.includes(query) ? 3 : 4;
}

export async function searchContent(written: string): Promise<ContentHit[]> {
  const query = searchFold(written.trim());
  const [stories, themes, persons, words, prophecies, parallels, numbers, days] = await Promise.all([
    searchStories(written), searchThemes(written), searchPersons(written), getImportantWordsNamed(written),
    searchProphecies(written), searchGospelParallels(written), searchNumberSymbolism(written), searchDays(written),
  ]);
  const hits = [
    stories.map((s) => ({ kind: 'historie', id: s.slug, title: s.title, line: s.description ?? '' })),
    themes.map((s) => ({ kind: 'tema', id: s.name, title: (JSON.parse(s.content) as { title?: string }).title ?? s.name, line: '' })),
    persons.map((p) => ({ kind: 'person', id: p.id, title: p.name, line: p.title })),
    words.map((w) => ({ kind: 'ord', id: w.word, title: w.word, line: w.explanation })),
    prophecies.map((p) => ({ kind: 'profeti', id: String(p.id), title: p.title, line: p.explanation ?? '' })),
    parallels.map((p) => ({ kind: 'parallell', id: String(p.id), title: p.title, line: p.section_name ?? '' })),
    numbers.map((n) => ({ kind: 'tall', id: String(n.number), title: String(n.number), line: n.meaning })),
    days.map((d) => ({ kind: 'dag', id: d.id, title: d.name, line: d.description ?? '' })),
  ].flatMap((kind) =>
    kind
      .map((hit) => ({ hit, near: nearness(hit.title, query) }))
      .filter(({ near }) => near < 4)
      .sort((a, b) => a.near - b.near)
      .slice(0, PER_KIND));
  return hits
    .sort((a, b) => a.near - b.near)
    .map(({ hit }) => ({ ...hit, line: hit.kind === 'ord' || hit.line.length <= LINE ? hit.line : `${hit.line.slice(0, LINE).trimEnd()}…` }));
}
