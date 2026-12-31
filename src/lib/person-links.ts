// Who belongs together, worked out from the people and the stories (#409) and
// kept in `db_meta`, so that no page has to read all the people:
//
//   families  the family read both ways: a person who names David as father is
//             one of David's children, whether David names them or not
//   chapters  «9-17» -> who is in 1 Samuel 17, the most important first, and
//             those who are only named there (Noah in Luke 17) after them.
//             God, the Spirit and Jesus are there when the text names them (#428)
//   stories   story -> up to three people, for its picture
//   events    person -> the other one in each event of the life, or null. For the
//             packs: the site has a picture of the event itself
//
// Only ids, so they are the same for every language. They are read out of the
// Norwegian text, which has every person and every story. The import makes them,
// and so does `runMigrations()`, because both can change what they are made of.

import type { SQL } from 'bun';
import type { PersonKind } from './bible.ts';
import { godInText, type InText } from './god-in-text.ts';

interface Ref { bookId: number; chapterId: number; verseId: number }
/** Without verses it is the whole chapter. */
interface EventRef { bookId: number; chapter: number; verses?: number[] }
export interface LinkedPerson {
  id: string;
  name: string;
  era?: string;
  /** A group (#418) is in a chapter as anybody, in a story only when its title or keywords name it. */
  kind?: PersonKind;
  references?: Ref[];
  family?: { father?: string | null; mother?: string | null; spouse?: string | null; siblings?: string[]; children?: string[] } | null;
  keyEvents?: { title: string; description: string; verses?: EventRef[] }[];
}
interface StoryRef { bookId: number; startChapter: number; startVerse: number; endChapter: number; endVerse: number }
export interface LinkedStory { slug: string; title: string; keywords: string[]; references: StoryRef[] }

/** `partners` is [id, their children together]. */
export interface Family { father?: string; mother?: string; partners?: [string, string[]][]; children?: string[]; siblings?: string[] }
export interface PersonLinks {
  families: Record<string, Family>;
  chapters: Record<string, string[]>;
  stories: Record<string, string[]>;
  events: Record<string, (string | null)[]>;
}

export const LINK_KINDS = ['families', 'chapters', 'stories', 'events'] as const satisfies (keyof PersonLinks)[];
/** The `db_meta` row each of them is kept in. */
export const personLinksKey = (kind: keyof PersonLinks) => `person_links/${kind}`;

/** «Israel» and the names of the tribes are the people, not the man, after the start of Exodus. */
const PEOPLES = new Set(['jakob-israel', 'ruben', 'simeon-leas-sonn', 'levi-leas-sonn', 'juda', 'dan', 'naftali', 'gad-silpas-sonn', 'asjer', 'jissakar', 'sebulon', 'josef-gt', 'benjamin', 'efraim-josefs-sonn', 'manasse-josefs-sonn', 'sikem']);
/** In nearly every story, and so in no picture of one. In a chapter they are when the text names them. */
const NEVER = new Set(['gud', 'den-hellige-and']);
const LAST_VERSE = 176;
const IN_CHAPTER = 12;
/** What a verse with a group counts for: 1 Samuel 17 is about David and Goliath, though it names the Philistines most. */
const GROUP = 0.25;
const IN_STORY = 3;

/** The periods in order, and the first that people in a book can be from: who lived before it is only named there. */
const PERIODS = ['creation', 'patriarchs', 'exodus', 'conquest', 'judges', 'united-kingdom', 'divided-kingdom', 'exile', 'return', 'intertestamental', 'jesus', 'early-church'];
const BOOK_FROM: [lastBook: number, period: string][] = [[1, 'creation'], [6, 'exodus'], [8, 'conquest'], [9, 'judges'], [12, 'united-kingdom'], [13, 'creation'], [14, 'united-kingdom'], [16, 'divided-kingdom'], [17, 'exile'], [22, 'creation'], [39, 'divided-kingdom'], [66, 'intertestamental']];
/** Moses and Elijah on the mountain, and the angels in every time. */
const THERE = new Set(['40-17', '41-9', '42-9'].flatMap((at) => [`${at} moses`, `${at} elia`]));
const TIMELESS = new Set(['englene', 'gabriel', 'mikael', 'herrens-engel', 'satan', 'gud', 'den-hellige-and']);

const plain = (text: string) => text.toLowerCase().replace(/[^a-zæøå0-9]/g, '');

/** `text` is «35-1» -> the verses that name God, the Spirit and Jesus. */
export function personLinks(people: LinkedPerson[], stories: LinkedStory[], text: ReadonlyMap<string, Map<InText, number[]>> = new Map()): PersonLinks {
  const known = new Map(people.map((p) => [p.id, p]));
  const mentions = new Map(people.map((p) => [p.id, p.references?.length ?? 0]));
  const most = (a: string, b: string) => mentions.get(b)! - mentions.get(a)! || a.localeCompare(b, 'en');
  const shortName = new Map(people.map((p) => [p.id, plain(p.name.replace(/\s*\(.*$/, ''))]));
  const isNamed = (word: string, id: string) => word === shortName.get(id) || word === `${shortName.get(id)}s`;

  // ── families ──
  const childrenOf = new Map<string, Set<string>>();
  const married = new Map<string, Set<string>>();
  const add = (map: Map<string, Set<string>>, key: string | null | undefined, id: string | null | undefined) => {
    if (key && id && known.has(key) && known.has(id)) (map.get(key) ?? map.set(key, new Set()).get(key)!).add(id);
  };
  for (const { id, family } of people) {
    add(childrenOf, family?.father, id);
    add(childrenOf, family?.mother, id);
    for (const child of family?.children ?? []) add(childrenOf, id, child);
    add(married, family?.spouse, id);
    add(married, id, family?.spouse);
  }
  const parent = (id: string, which: 'father' | 'mother') => {
    const p = known.get(id)!.family?.[which];
    return p && known.has(p) ? p : undefined;
  };
  const families: PersonLinks['families'] = {};
  for (const { id, family } of people) {
    const [father, mother] = [parent(id, 'father'), parent(id, 'mother')];
    const children = [...(childrenOf.get(id) ?? [])].sort(most);
    const parentsOf = (child: string) => [parent(child, 'father'), parent(child, 'mother')];
    const partners = new Set(married.get(id));
    for (const child of children) for (const p of parentsOf(child)) if (p && p !== id) partners.add(p);
    const pairs = [...partners].sort(most).map((p): [string, string[]] => [p, children.filter((c) => parentsOf(c).includes(p))]);
    const placed = new Set(pairs.flatMap(([, together]) => together));
    const rest = children.filter((c) => !placed.has(c));
    const siblings = new Set((family?.siblings ?? []).filter((s) => known.has(s)));
    for (const p of [father, mother]) for (const s of (p && childrenOf.get(p)) || []) siblings.add(s);
    siblings.delete(id);
    const all: Family = {
      ...(father && { father }),
      ...(mother && { mother }),
      ...(pairs.length && { partners: pairs }),
      ...(rest.length && { children: rest }),
      ...(siblings.size && { siblings: [...siblings].sort(most) }),
    };
    if (Object.keys(all).length) families[id] = all;
  }

  // ── who is in the text ──
  const inVerse = new Map<string, Map<string, number>>();
  for (const p of people) {
    for (const { bookId, chapterId, verseId } of p.references ?? []) {
      const at = `${bookId}-${chapterId}-${verseId}`;
      const here = inVerse.get(at) ?? inVerse.set(at, new Map()).get(at)!;
      here.set(p.id, (here.get(p.id) ?? 0) + 1);
    }
  }
  /** How much each person belongs to these verses: how often they are named, and more when most of what is said of them is here. */
  const weights = (ranges: StoryRef[]) => {
    const count = new Map<string, number>();
    for (const { bookId, startChapter, startVerse, endChapter, endVerse } of ranges) {
      for (let chapter = startChapter; chapter <= endChapter; chapter++) {
        for (let verse = chapter === startChapter ? startVerse : 1; verse <= (chapter === endChapter ? endVerse : LAST_VERSE); verse++) {
          for (const [id, n] of inVerse.get(`${bookId}-${chapter}-${verse}`) ?? []) {
            if (!NEVER.has(id) && !(bookId > 2 && PEOPLES.has(id))) count.set(id, (count.get(id) ?? 0) + n);
          }
        }
      }
    }
    return new Map([...count].map(([id, n]) => [id, n * (1 + n / Math.max(1, mentions.get(id)!)) * (known.get(id)!.kind === 'group' ? GROUP : 1)]));
  };
  const byWeight = (w: Map<string, number>) => [...w].sort((a, b) => b[1] - a[1] || most(a[0], b[0]));

  const onlyNamed = (id: string, bookId: number, chapter: number) => {
    const era = PERIODS.indexOf(known.get(id)!.era ?? '');
    const from = PERIODS.indexOf(BOOK_FROM.find(([last]) => bookId <= last)![1]);
    return era >= 0 && era < from && !TIMELESS.has(id) && !THERE.has(`${bookId}-${chapter} ${id}`);
  };

  const chapters: PersonLinks['chapters'] = {};
  for (const at of new Set([...[...inVerse.keys()].map((k) => k.slice(0, k.lastIndexOf('-'))), ...text.keys()])) {
    const [bookId, chapter] = at.split('-').map(Number) as [number, number];
    const w = weights([{ bookId, startChapter: chapter, startVerse: 1, endChapter: chapter, endVerse: LAST_VERSE }]);
    const ids = byWeight(w).slice(0, IN_CHAPTER).map(([id]) => id);
    const there = ids.filter((id) => !onlyNamed(id, bookId, chapter));
    // God and the Spirit after the one the chapter is most about. Jesus is one of
    // the people, and the first where he speaks without being named.
    for (const [id, verses] of text.get(at) ?? []) {
      if (ids.includes(id) || !known.has(id)) continue;
      const weight = id !== 'jesus' ? verses.length * GROUP : verses.length || Infinity;
      w.set(id, weight);
      const after = there.findIndex((other, i) => w.get(other)! < weight && (i > 0 || id === 'jesus'));
      there.splice(after < 0 ? there.length : after, 0, id);
    }
    const all = [...there, ...ids.filter((id) => onlyNamed(id, bookId, chapter))];
    if (all.length) chapters[at] = all;
  }

  const casts: PersonLinks['stories'] = {};
  for (const { slug, title, keywords, references } of stories) {
    const said = [...keywords, ...title.split(/\s+/)].map(plain);
    const w = weights(references);
    for (const [id, n] of w) {
      if (said.some((word) => isNamed(word, id))) w.set(id, n + 12);
      else if (known.get(id)!.kind === 'group') w.delete(id);
    }
    const ranked = byWeight(w);
    const least = Math.min(3, (ranked[0]?.[1] ?? 0) * 0.08);
    const cast = ranked.filter(([, n]) => n >= least).slice(0, IN_STORY);
    if (cast.length) casts[slug] = cast.map(([id]) => id);
  }

  // The first other person the event names, among those its verses are about, and
  // else among those in the chapter: the verses say «the Philistine», not «Goliath».
  const inChapter = new Map<string, Set<string>>();
  for (const [at, here] of inVerse) {
    const chapter = at.slice(0, at.lastIndexOf('-'));
    const all = inChapter.get(chapter) ?? inChapter.set(chapter, new Set()).get(chapter)!;
    for (const id of here.keys()) all.add(id);
  }
  const events: PersonLinks['events'] = {};
  for (const { id, keyEvents } of people) {
    if (!keyEvents?.length) continue;
    const others = keyEvents.map(({ title, description, verses = [] }) => {
      const words = `${title} ${description}`.split(/[\s–-]+/).map(plain);
      const near = verses.flatMap((v) => (v.verses ?? []).flatMap((n) => [...(inVerse.get(`${v.bookId}-${v.chapter}-${n}`)?.keys() ?? [])]));
      const around = verses.flatMap((v) => [...(inChapter.get(`${v.bookId}-${v.chapter}`) ?? [])]);
      for (const there of [near, around]) {
        for (const word of words) {
          const [found] = there.filter((other) => other !== id && isNamed(word, other)).sort(most);
          if (found) return found;
        }
      }
      return null;
    });
    if (others.some(Boolean)) events[id] = others;
  }
  return { families, chapters, stories: casts, events };
}

/** Makes them again and writes those that changed; the names of the ones written. */
export async function syncPersonLinks(sql: SQL): Promise<string[]> {
  const people = (await sql`SELECT content FROM persons WHERE language = 'nb' ORDER BY id`) as { content: string }[];
  const stories = (await sql`SELECT slug, title, keywords, content FROM stories WHERE language = 'nb' ORDER BY slug`) as { slug: string; title: string; keywords: string | null; content: string }[];
  const verses = (await sql`SELECT book_id, chapter, verse, text FROM verses WHERE bible = 'osnb' ORDER BY book_id, chapter, verse`) as { book_id: number; chapter: number; verse: number; text: string }[];
  const text = new Map([...Map.groupBy(verses, (v) => `${v.book_id}-${v.chapter}`)].map(([at, all]) => [at, godInText(all[0]!.book_id, all)]));
  const links = personLinks(
    people.map((r) => JSON.parse(r.content) as LinkedPerson),
    stories.map(({ slug, title, keywords, content }) => ({
      slug, title,
      keywords: (keywords ?? '').split(','),
      references: (JSON.parse(content) as { references?: StoryRef[] }).references ?? [],
    })),
    text,
  );
  const written: string[] = [];
  for (const kind of LINK_KINDS) {
    const value = JSON.stringify(links[kind]);
    const [have] = (await sql`SELECT value FROM db_meta WHERE \`key\` = ${personLinksKey(kind)}`) as { value: string }[];
    if (have?.value === value) continue;
    await sql`REPLACE INTO db_meta (\`key\`, value) VALUES (${personLinksKey(kind)}, ${value})`;
    written.push(kind);
  }
  return written;
}
