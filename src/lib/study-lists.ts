// The persons and the stories as the lists need them (#343): name, reference,
// period, and the text a search reads. The rows in the database carry the whole
// story of each (8 MB for the persons), so a list or a search that read them on
// every request would read them again for every letter typed.
//
// Kept per content language, and read again when an import has changed the
// content (`sync_version`), looked at no more often than every 30 seconds.

import { restOf, type Rest, type Told } from './lifetimes-rest.ts';
import { wordPattern } from './word-match.ts';
import { defaultBibleForLanguage, getAllPersonsData, getAllReadingPlansList, getAllStories, getReadingPlanChapterSets, type PersonKind, type StoryData, type StoryReference } from './bible.ts';
import { booksData } from './books-data.ts';
import { getSql } from './db.ts';
import { contentLanguageChain, currentContentLanguage } from './lang.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';
import { talesOf } from './tale-links.ts';
import { personBook } from './person-pictures.ts';
import { personLinksKey, type Family, type PersonLinks } from './person-links.ts';

/**
 * The roles a reader can choose. In the data a role is free text, in the
 * language of the row: 382 different ones in Norwegian. The words here are the
 * bokmål ones, and the roles are read from the bokmål rows for every language
 * (`rolesById`), so a new language needs no words here. The key is the address
 * (`/personer/rolle/konge`) and the dictionary has the label.
 */
export const ROLE_WORDS = {
  konge: ['konge'],
  profet: ['profet'],
  prest: ['prest', 'øversteprest', 'yppersteprest'],
  dommer: ['dommer'],
  disippel: ['disippel'],
  apostel: ['apostel'],
  patriark: ['patriark'],
  matriark: ['matriark'],
  // Not words in the data, but what the article is about (`KIND_ROLE`).
  gruppe: [],
  engel: [],
  avgud: [],
} as const;
export type RoleKey = keyof typeof ROLE_WORDS;
export const ROLE_KEYS = Object.keys(ROLE_WORDS) as RoleKey[];
/** Where the ones who are not one human being are found (#418, #449). God is in no list of them, and Satan is only himself. */
const KIND_ROLE: Partial<Record<PersonKind, RoleKey>> = { group: 'gruppe', angel: 'engel', idol: 'avgud' };
const roleOf = (word: string) => ROLE_KEYS.find((k) => (ROLE_WORDS[k] as readonly string[]).includes(word.toLowerCase()));

/** The periods in the order they came, which is not the alphabet's. */
export const ERAS = [
  'creation', 'patriarchs', 'exodus', 'conquest', 'judges', 'united-kingdom', 'divided-kingdom', 'exile', 'return',
  'intertestamental', 'jesus', 'early-church',
];

/** The stories most readers know, shown first on `/historier`. Twelve fill the rows on a phone and on a wide screen. */
export const KNOWN_STORIES = [
  'noahs-pakt-med-gud', 'isaks-binding', 'israelittene-gar-gjennom-rodehavet', 'rut-og-boas', 'samuel-kalles-av-gud', 'david-og-goliat',
  'ester-blir-dronning', 'daniel-i-lovehulen', 'jona-i-fiskens-buk', 'jesu-fodsel', 'den-fortapte-sonn', 'sakkeus',
];

/** The parts the stories are in, in the order of the Bible, the books each is about, the book whose cover it has, and the story whose picture stands for it. */
export const STORY_PARTS: { key: string; books: [number, number]; chapters?: [number, number]; cover: number; picture: string }[] = [
  { key: 'skapelsen', books: [1, 1], chapters: [1, 10], cover: 1, picture: 'adam-og-eva-i-eden' },
  { key: 'patriarkene', books: [1, 1], chapters: [4, 50], cover: 13, picture: 'jakobs-drom-i-betel' },
  { key: 'moses', books: [2, 5], cover: 2, picture: 'den-brennende-busken' },
  { key: 'oerkenvandringen', books: [2, 5], cover: 4, picture: 'speiderne-i-kanaan' },
  { key: 'landnaam', books: [6, 7], cover: 6, picture: 'jerikos-mur' },
  { key: 'dommerne', books: [7, 9], cover: 7, picture: 'gideons-seier' },
  { key: 'kongetiden', books: [9, 14], cover: 10, picture: 'dronningen-av-saba-besoker-salomo' },
  { key: 'visdomslitteratur', books: [18, 22], cover: 20, picture: 'salme-23' },
  { key: 'profetene', books: [23, 39], cover: 24, picture: 'elia-ved-bekken-kerit' },
  { key: 'eksil', books: [15, 27], cover: 27, picture: 'sjadrak-mesjak-abed-nego' },
  { key: 'jesus-liv', books: [40, 43], cover: 40, picture: 'vismennene-fra-osten' },
  { key: 'jesu-mirakler', books: [40, 43], cover: 41, picture: 'jesus-stiller-stormen' },
  { key: 'jesu-lignelser', books: [40, 42], cover: 42, picture: 'den-bortkomne-sauen' },
  { key: 'jesu-lidelse', books: [40, 43], cover: 43, picture: 'det-siste-maltidet' },
  { key: 'urkirken', books: [44, 66], cover: 44, picture: 'pinsedagen' },
  { key: 'paulus', books: [44, 57], cover: 55, picture: 'saulus-forkynter-i-damaskus-og-flykter' },
];

export interface PersonRow {
  id: string;
  name: string;
  title: string;
  era: string;
  kind?: PersonKind;
  roles: RoleKey[];
  /** The book that names the person most: its cover stands before the name. */
  book: number;
  /** How many places in the Bible name the person. */
  mentions: number;
  search: string;
  /** The ones we know by name in a group. */
  members?: string[];
}

export interface StoryRow {
  slug: string;
  title: string;
  category: string;
  /** Where the story begins; one story (Susanna) is not in our books. */
  ref: StoryReference | null;
  /** It is told on the walk through time, and can be watched on its page. */
  told: boolean;
  search: string;
}

const lists = new Map<string, { version: string | undefined; rows: Promise<unknown[]> }>();
let version: string | undefined;
let versionReadAt = 0;

async function contentVersion(): Promise<string | undefined> {
  if (Date.now() - versionReadAt > 30_000) {
    versionReadAt = Date.now();
    const rows = (await getSql()`SELECT value FROM db_meta WHERE \`key\` = 'sync_version'`) as { value: string }[];
    version = rows[0]?.value;
  }
  return version;
}

export async function keptPerLanguage<T>(name: string, load: (lang: string) => Promise<T[]>, lang = currentContentLanguage()): Promise<T[]> {
  const key = `${name}:${lang}`;
  const now = await contentVersion();
  const have = lists.get(key);
  if (have && have.version === now) return have.rows as Promise<T[]>;
  const rows = load(lang);
  lists.set(key, { version: now, rows });
  // A load that failed is not kept: the next request tries again.
  rows.catch(() => lists.get(key)?.rows === rows && lists.delete(key));
  return rows;
}

registrerMinnekilde('study-lists/lists', () => ({ oppforinger: lists.size }));

/** The language the people are read in: the first in the chain that has them. The lists are kept once for it, not once per reader's language. */
async function personLanguage(lang = currentContentLanguage()): Promise<string> {
  const have = await keptPerLanguage('person-languages', async () =>
    ((await getSql()`SELECT DISTINCT language FROM persons`) as { language: string }[]).map((r) => r.language), '');
  return contentLanguageChain(lang).find((l) => have.includes(l)) ?? lang;
}

// The driver gives a JSON value as it is written, or already read.
const read = (value: unknown) => { try { return typeof value === 'string' ? JSON.parse(value) : value; } catch { return value; } };

/** The roles of each person, the same for every language. */
async function rolesById(): Promise<Map<string, RoleKey[]>> {
  const rows = (await getSql()`
    SELECT JSON_EXTRACT(content, '$.id') AS id, JSON_EXTRACT(content, '$.roles') AS roles
    FROM persons WHERE language = 'nb'`) as Record<'id' | 'roles', unknown>[];
  return new Map(rows.map((row) => [read(row.id) as string, [...new Set(((read(row.roles) ?? []) as string[]).map(roleOf).filter((r) => r !== undefined))]]));
}

/** Every person, the most mentioned first. */
export const personRows = async () =>
  keptPerLanguage<PersonRow>('persons', async (lang) => {
    const roles = await rolesById();
    return (await getAllPersonsData(lang))
      .map((p) => ({
        id: p.id,
        name: p.name,
        title: p.title,
        era: p.era,
        ...(p.kind && { kind: p.kind }),
        roles: p.kind ? [KIND_ROLE[p.kind]].filter((r) => r !== undefined) : (roles.get(p.id) ?? []),
        ...(p.kind === 'group' && { members: p.members ?? [] }),
        book: personBook(p),
        mentions: p.references?.length ?? 0,
        search: [p.title, p.summary, ...p.roles, ...(p.aliases ?? [])].join(' ').toLowerCase(),
      }))
      .sort((a, b) => b.mentions - a.mentions || a.name.localeCompare(b.name, lang) || (a.id < b.id ? -1 : 1));
  }, await personLanguage());

const byId = new WeakMap<PersonRow[], Map<string, PersonRow>>();

/** When those lived who have no years written by hand. The same for every language, and read out of the Norwegian text, as the families are. */
export const restOfLives = async (): Promise<Rest> =>
  (await keptPerLanguage<Rest>('lifetimes-rest', async () => {
    const rows = (await getSql()`
      SELECT JSON_EXTRACT(content, '$.id') AS id, JSON_EXTRACT(content, '$.era') AS era, JSON_EXTRACT(content, '$.lifespan') AS lifespan,
        JSON_EXTRACT(content, '$.kind') AS kind, JSON_EXTRACT(content, '$.family') AS family
      FROM persons WHERE language = 'nb'`) as Record<'id' | 'era' | 'lifespan' | 'kind' | 'family', unknown>[];
    return [restOf(rows.filter((row) => !read(row.kind)).map((row) => ({ ...read(row.family), id: read(row.id), era: read(row.era), lifespan: read(row.lifespan) }) as Told))];
  }, ''))[0]!;

/** Look people up by id; an id nobody has is left out. */
export async function people(): Promise<(ids: readonly string[]) => PersonRow[]> {
  const rows = await personRows();
  const index = byId.get(rows) ?? new Map(rows.map((p) => [p.id, p]));
  byId.set(rows, index);
  return (ids) => ids.map((id) => index.get(id)).filter((p) => p !== undefined);
}

/** The groups somebody is in. */
export const groupsOf = async (id: string): Promise<PersonRow[]> => (await personRows()).filter((p) => p.members?.includes(id));

/** «Simeon (Leah's son)» under a face is Simeon. */
export const faceName = (name: string) => name.replace(/\s*\(.*$/, '');

const kept = async <K extends keyof PersonLinks>(kind: K): Promise<PersonLinks[K]> =>
  (await keptPerLanguage<PersonLinks[K]>(`person-links/${kind}`, async () => {
    const rows = (await getSql()`SELECT value FROM db_meta WHERE \`key\` = ${personLinksKey(kind)}`) as { value: string }[];
    return [rows[0] ? (JSON.parse(rows[0].value) as PersonLinks[K]) : ({} as PersonLinks[K])];
  }, ''))[0]!;

export const familyOf = async (id: string): Promise<Family> => (await kept('families'))[id] ?? {};
/** Who is in a chapter, the most important first. */
export const chapterCast = async (book: number, chapter: number): Promise<string[]> => (await kept('chapters'))[`${book}-${chapter}`] ?? [];
/** Who is in each story, by its slug: three at most, and nobody in many. */
export const storyCasts = (): Promise<PersonLinks['stories']> => kept('stories');

export interface PlanRow {
  id: string;
  /** The books it reads the most of, in the order of the Bible. */
  books: number[];
  /** Chapters a day. */
  pace: number;
}

/** What each reading plan goes through. The plans are 680 kB of JSON, so it is kept. */
export const planRows = () =>
  keptPerLanguage<PlanRow>('plans', async (lang) => {
    const days = new Map((await getAllReadingPlansList(lang)).map((p) => [p.id, p.days]));
    return (await getReadingPlanChapterSets(lang)).map((p) => ({
      id: p.id,
      books: [...Map.groupBy(p.chapters, (ch) => ch.bookId)]
        .sort((a, b) => b[1].length - a[1].length || a[0] - b[0]).slice(0, 3).map(([id]) => id).sort((a, b) => a - b),
      pace: p.chapters.length / (days.get(p.id) || 1),
    }));
  });

/** Every story, in the order of the Bible. */
export const storyRows = () =>
  keptPerLanguage<StoryRow>('stories', async (lang) =>
    (await getAllStories(lang))
      .map((s) => {
        const { references } = JSON.parse(s.content) as StoryData;
        return {
          slug: s.slug,
          title: s.title,
          category: s.category,
          ref: references[0] ?? null,
          told: talesOf(references).length > 0,
          search: `${s.keywords} ${s.description ?? ''}`.toLowerCase(),
        };
      })
      .sort((a, b) => place(a) - place(b) || (a.slug < b.slug ? -1 : 1)));

const place = ({ ref }: StoryRow) => (ref ? ref.bookId * 1e6 + ref.startChapter * 1e3 + ref.startVerse : Infinity);

const NAMES_SQL = {
  persons: "SELECT content->>'$.id' AS id, content->>'$.name' AS name, content->'$.aliases' AS aliases FROM persons WHERE language <> ? AND JSON_VALID(content)",
  stories: 'SELECT slug AS id, title AS name, NULL AS aliases FROM stories WHERE language <> ?',
  number_symbolism: "SELECT number AS id, content->>'$.meaning' AS name, NULL AS aliases FROM number_symbolism WHERE language <> ? AND JSON_VALID(content)",
  // The site asks for these through its search index; the packs of the apps have them from here (#465).
  themes: "SELECT name AS id, IF(JSON_VALID(content), content->>'$.title', name) AS name, NULL AS aliases FROM themes WHERE language <> ?",
  prophecies: 'SELECT id, title AS name, NULL AS aliases FROM prophecies WHERE language <> ?',
  gospel_parallels: 'SELECT id, title AS name, NULL AS aliases FROM gospel_parallels WHERE language <> ?',
  timeline_events: 'SELECT id, title AS name, NULL AS aliases FROM timeline_events WHERE language <> ?',
  days: "SELECT content->>'$.id' AS id, content->>'$.name' AS name, NULL AS aliases FROM days WHERE language <> ?",
  reading_plans: 'SELECT id, name, NULL AS aliases FROM reading_plans WHERE language <> ?',
};
export const NAMED_TABLES = Object.keys(NAMES_SQL) as (keyof typeof NAMES_SQL)[];

/** «Kongen» is an other name of David, and of everybody else who was king. */
export const COMMON_ALIAS = /^(kongen|the king|dronningen|the queen|profeten|the prophet|presten|the priest)$/iu;

/** What people, stories or numbers are called in the other languages we have them in (#463). */
export async function namesElsewhere(table: keyof typeof NAMES_SQL, lang = currentContentLanguage()): Promise<(id: string | number) => string[]> {
  const [names] = await keptPerLanguage(`names-elsewhere/${table}`, async () => {
    const rows = (await getSql().unsafe(NAMES_SQL[table], [lang])) as unknown as { id: string | number; name: string | null; aliases: unknown }[];
    const byId = new Map<string, Set<string>>();
    for (const { id, name, aliases } of rows) {
      const also = (typeof aliases === 'string' ? JSON.parse(aliases) : aliases) as string[] | null;
      const all = byId.get(String(id)) ?? new Set<string>();
      for (const n of [name, ...(also ?? [])]) if (n && !COMMON_ALIAS.test(n)) all.add(n.toLowerCase());
      byId.set(String(id), all);
    }
    return [new Map([...byId].map(([id, all]) => [id, [...all]]))];
  }, lang);
  return (id) => names?.get(String(id)) ?? [];
}

/**
 * The rows a search finds, best first: the name itself, a name that begins with
 * it, a name that has it, then the rows whose text has every word. A word is
 * found from its start (#360): «noa» is not in «Manoah». Rows that are equally
 * good keep the order they came in. `alsoCalled` are its names in other languages:
 * found like the name, after it (#463).
 */
export function find<T>(rows: readonly T[], query: string, nameOf: (row: T) => string, textOf: (row: T) => string, alsoCalled: (row: T) => string[] = () => []): T[] {
  const q = query.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const phrase = wordPattern([q], 'u');
  const each = words.map((w) => wordPattern([w], 'u'));
  const rank = (row: T) => {
    const name = nameOf(row).toLowerCase();
    if (name === q) return 0;
    if (name.startsWith(q)) return 1;
    if (phrase.test(name)) return 2;
    const also = alsoCalled(row);
    if (also.includes(q)) return 1;
    if (also.some((n) => phrase.test(n))) return 2;
    const text = `${name} ${textOf(row)}`;
    return each.every((w) => w.test(text)) ? 3 : -1;
  };
  return rows
    .map((row) => ({ row, rank: rank(row) }))
    .filter((r) => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((r) => r.row);
}

/** The first verse of every book, in the edition the reader reads. The list is kept for each edition: a reader must never get another's (#182). */
export async function getBookStarts(language?: string): Promise<Map<number, string>> {
  const bible = await defaultBibleForLanguage(language);
  const rows = await keptPerLanguage(`book-starts:${bible}`, async () => {
    const sql = getSql();
    // The books by number, so that the unique key is used: without them it reads the whole edition.
    return (await sql`
      SELECT book_id, text FROM verses
      WHERE book_id IN ${sql(booksData.map((b) => b.id))} AND chapter = 1 AND verse = 1 AND bible = ${bible}
    `) as { book_id: number; text: string }[];
  }, language);
  return new Map(rows.map((r) => [r.book_id, r.text]));
}
