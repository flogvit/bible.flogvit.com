// What the search knows by heart (#404): the words of the editions people quote
// from, and the names of the passages, stories, persons and themes. With it the
// search finds «Den bortkomne sønnen», «Zakkeus» and a verse remembered in the
// words of another translation, which no condition on a text can.
//
// It is made in the background, a little at a time, and no search waits for it:
// without it the search finds what stands in the text as typed, as before. Only the
// web server makes it (`useSearchIndex`); MCP, with a third of the memory, does not.

import { COMMON_ALIAS } from './study-lists.ts';
import { getBibleEditions, readableBibleCandidates, themeTitle } from './bible.ts';
import { getBookInfoById } from './books-data.ts';
import { whenContentIsNew } from './content-cache.ts';
import { getSql, withRetryBudget } from './db.ts';
import { loggFeil } from './error-handler.ts';
import { contentLanguageChain, NEIGHBOUR_LANGUAGES } from './lang.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';
import { NEAR, plain, plainWords, readSearchWords, telling, understand, type NamedPassage, type SearchWords, type Term } from './search-words.ts';
// @ts-expect-error — shared client module without types (#91)
import { verseHash } from '../../public/js/verse-hash.js';
import { spaced } from './word-match.ts';
import { wordList, type WordList } from './word-list.ts';

export type Place = [book: number, chapter: number, verse: number];

export type ThingKind = 'passage' | 'story' | 'person' | 'theme' | 'word' | 'parallel' | 'prophecy' | 'timeline' | 'day' | 'plan';

export interface Thing {
  kind: ThingKind;
  title: string;
  line: string;
  url: string;
  /** Where a passage is. Its line is this, written in the reader's language. */
  at?: Pick<NamedPassage, 'book' | 'chapter' | 'from' | 'to'>;
  /** The story about a passage. */
  story?: string;
  /** Of one that has no page of its own. */
  id?: string | number;
  /** How many places tell about a person. */
  mentions?: number;
}

interface Things {
  things: Thing[];
  /** The telling words of each name a thing has. */
  names: string[][][];
  list: WordList;
}

interface Edition {
  places: Uint32Array;
  list: WordList;
}

// ---------- making it ----------

class Words {
  private readonly numbers = new Map<string, number>();
  private readonly perText: Uint32Array[] = [];
  /** The words of the next text. */
  add(text: string): void {
    this.perText.push(Uint32Array.from([...new Set(plainWords(text))], (word) => {
      const number = this.numbers.get(word) ?? this.numbers.size;
      this.numbers.set(word, number);
      return number;
    }));
  }
  list(): WordList {
    return wordList(this.perText.map((_, i) => i), this.perText, this.numbers);
  }
}

const packed = ([book, chapter, verse]: Place) => book * 1_000_000 + chapter * 1000 + verse;
const unpacked = (n: number): Place => [Math.floor(n / 1_000_000), Math.floor(n / 1000) % 1000, n % 1000];

// FORCE INDEX: reads the edition, not the whole table (#282).
const BOOK_SQL = 'SELECT v.book_id, chapter, verse, text FROM verses v FORCE INDEX (idx_verses_bible) WHERE v.bible = ? AND v.book_id BETWEEN ? AND ?';
const BOOKS_AT_A_TIME = 6;

/** A test has nobody else to leave the CPU to. */
let hurry = false;

/** Reads with a rest three times as long: at most a quarter of one CPU. */
async function resting<T>(read: () => Promise<T>): Promise<T> {
  const began = performance.now();
  const value = await read();
  if (!hurry) await Bun.sleep(3 * (performance.now() - began));
  return value;
}

async function makeEdition(bible: string): Promise<Edition> {
  const words = new Words();
  const places: number[] = [];
  for (let book = 1; book <= 66; book += BOOKS_AT_A_TIME) {
    await resting(async () => {
      const rows = (await getSql().unsafe(BOOK_SQL, [bible, book, book + BOOKS_AT_A_TIME - 1])) as unknown as
        { book_id: number; chapter: number; verse: number; text: string }[];
      for (const { at, text } of rows.map((r) => ({ at: packed([r.book_id, r.chapter, r.verse]), text: r.text })).sort((a, b) => a.at - b.at)) {
        places.push(at);
        words.add(text);
      }
    });
  }
  return { places: Uint32Array.from(places), list: words.list() };
}

/** `names` are what it can be called, `text` what else is told about it. */
type Named = Thing & { names: string[]; text?: string | null };

function makeThings(all: Named[], words: SearchWords): Things {
  const list = new Words();
  const common = new Set(words.common);
  for (const { names, text } of all) list.add([...names, text ?? ''].join(' '));
  return {
    things: all.map(({ names: _, text: __, ...thing }) => thing),
    names: all.map(({ names }) => names.map((name) => {
      const each = [...new Set(plainWords(name))];
      const some = each.filter((w) => !common.has(w) && w.length > 1);
      return some.length ? some : each;
    })),
    list: list.list(),
  };
}

/** The prophecies are on one page, and so are the events outside the Bible. */
const sharesUrl = (kind: ThingKind) => kind === 'prophecy' || kind === 'timeline';

const joined = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ');

const passageThings = (words: SearchWords): Things =>
  makeThings(words.passages.filter((p) => getBookInfoById(p.book)).map((p) => ({
    kind: 'passage',
    title: p.names[0]!,
    names: p.names,
    line: '',
    at: { book: p.book, chapter: p.chapter, from: p.from, to: p.to },
    url: `/${getBookInfoById(p.book)!.short_name.toLowerCase()}/${p.chapter}${verseHash(p.from, p.to)}`,
    story: p.story,
  })), words);

const THINGS_SQL: [ThingKind, string][] = [
  ['story', 'SELECT slug AS id, title, keywords AS more, description AS line FROM stories WHERE language = ? ORDER BY title'],
  ['person', `SELECT content->>'$.id' AS id, content->>'$.name' AS title, content->>'$.title' AS more, content->>'$.summary' AS line, content->'$.aliases' AS aliases, JSON_LENGTH(content->'$.references') AS mentions
     FROM persons WHERE language = ? AND JSON_VALID(content) ORDER BY persons.id`],
  ['theme', `SELECT name AS id, content AS more, IF(JSON_VALID(content), content->'$.alsoCalled', NULL) AS aliases FROM themes WHERE language = ? ORDER BY name`],
  ['word', `SELECT name AS id, content->>'$.title' AS title, content->>'$.introduction' AS line FROM dictionary_articles WHERE language = ? ORDER BY name`],
  ['parallel', `SELECT p.id, p.title, p.notes AS more, s.name AS line FROM gospel_parallels p
     LEFT JOIN gospel_parallel_sections s ON p.section_id = s.id AND s.language = p.language WHERE p.language = ? ORDER BY p.sort_order`],
  ['prophecy', 'SELECT id, title, explanation AS line FROM prophecies WHERE language = ? ORDER BY title'],
  ['timeline', `SELECT id, title, year_display AS more, description AS line, IF(timeline_type = 'bible', period_id, NULL) AS period
     FROM timeline_events WHERE language = ? ORDER BY sort_order, seq`],
  ['day', `SELECT content->>'$.id' AS id, content->>'$.name' AS title, content->>'$.description' AS line FROM days WHERE language = ? ORDER BY name`],
  ['plan', 'SELECT id, name AS title, category AS more, description AS line FROM reading_plans WHERE language = ? ORDER BY name'],
];
interface ThingRow { id: string | number; title: string; more: string | null; line: string | null; period?: string | null; aliases?: unknown; mentions?: number | null }

/** The address and the line of each kind are those of the search page (routes/pages/search.tsx). */
const THING: Record<Exclude<ThingKind, 'passage'>, (row: ThingRow) => { url: string; line: string; title?: string }> = {
  story: (r) => ({ url: `/historier/${r.id}`, line: r.line ?? '' }),
  person: (r) => ({ url: `/personer/${r.id}`, line: joined(r.more, r.line) }),
  theme: (r) => ({ url: `/temaer/${encodeURIComponent(r.id)}`, line: '', title: themeTitle({ name: String(r.id), content: r.more ?? '' }) }),
  word: (r) => ({ url: `/viktige-ord/${r.id}`, line: r.line ?? '' }),
  parallel: (r) => ({ url: `/paralleller/${r.id}`, line: r.line ?? '' }),
  prophecy: (r) => ({ url: `/profetier#${r.id}`, line: r.line ?? '' }),
  timeline: (r) => ({ url: r.period ? `/tidslinje/${r.period}#${r.id}` : '/tidslinje', line: joined(r.more, r.line) }),
  day: (r) => ({ url: `/dager/${r.id}`, line: r.line ?? '' }),
  plan: (r) => ({ url: `/leseplan/${r.id}`, line: joined(r.more, r.line) }),
};

type ContentRow = ThingRow & { kind: Exclude<ThingKind, 'passage'> };

async function contentRows(language: string): Promise<ContentRow[]> {
  const all: ContentRow[] = [];
  for (const [kind, sql] of THINGS_SQL) {
    let rows: ThingRow[] = [];
    // A kind that is not there in the language yet is read in the next one, as on its pages.
    for (const each of contentLanguageChain(language)) {
      rows = await resting(async () => (await getSql().unsafe(sql, [each])) as unknown as ThingRow[]);
      if (rows.length) break;
    }
    all.push(...rows.map((row) => ({ ...row, kind: kind as ContentRow['kind'] })));
  }
  return all;
}

const titled = (row: ContentRow) => {
  const thing = THING[row.kind](row);
  return { ...thing, title: thing.title ?? row.title };
};

/** What a row can be called: its title, the other names of a person, and what people say when they look for a theme. */
export function namesOf(row: ContentRow): string[] {
  const aliases = typeof row.aliases === 'string' ? (JSON.parse(row.aliases) as unknown) : row.aliases;
  return [titled(row).title, ...(Array.isArray(aliases) ? (aliases as string[]).filter((name) => !COMMON_ALIAS.test(name)) : [])].filter(Boolean).map((name) => name.replace(/\s*\(.*/, ''));
}

async function contentThings(language: string, words: SearchWords): Promise<Things> {
  return makeThings((await contentRows(language)).flatMap((row) => {
    const { url, line, title } = titled(row);
    return title ? [{ kind: row.kind, title, url, line, ...(sharesUrl(row.kind) && { id: row.id }), ...(row.mentions && { mentions: Number(row.mentions) }), names: namesOf(row), text: row.kind === 'theme' ? null : `${title} ${row.more ?? ''} ${row.line ?? ''}` }] : [];
  }), words);
}

const placeOf = ({ book, chapter, from, to }: NonNullable<Thing['at']>) => [book, chapter, from, to].join('/');

/** Things by what they are called in another language (#463): shown and opened in the reader's own. */
const calledSo = (all: { thing: Thing | undefined; names: string[] }[], words: SearchWords): Things =>
  makeThings(all.flatMap(({ thing, names }) => (thing ? [{ ...thing, names }] : [])), words);

function passagesAsCalledIn(words: SearchWords, own: Things): Things {
  const shown = new Map(own.things.map((t) => [placeOf(t.at!), t]));
  return calledSo(words.passages.map((p) => ({ thing: shown.get(placeOf(p)), names: p.names })), words);
}

async function contentAsCalledIn(other: string, words: SearchWords, own: Things): Promise<Things> {
  const key = (kind: ThingKind, url: string, id?: string | number) => `${kind} ${url}${sharesUrl(kind) ? id : ''}`;
  const shown = new Map(own.things.map((t) => [key(t.kind, t.url, t.id), t]));
  return calledSo((await contentRows(other)).map((row) => ({ thing: shown.get(key(row.kind, titled(row).url, row.id)), names: namesOf(row) })), words);
}

// ---------- keeping it ----------

let use = false;
const made = new Map<string, unknown>();
const making = new Map<string, Promise<unknown>>();
/** One at a time: together they would be all of the database. */
let last: Promise<unknown> = Promise.resolve();
/** Four editions of a language with eight languages is what is kept in use; more are those readers have chosen. */
const MOST_EDITIONS = 24;

/** What was made from the content before the last import: used until it is made again. */
const old = new Set<string>();
/** Goes up each time something is made. */
let version = 0;

whenContentIsNew(() => {
  for (const key of made.keys()) old.add(key);
  making.clear(); // What it reads may be from before the import.
});

registrerMinnekilde('search-index/made', () => {
  const sizes = [...made.values()].flatMap((v) => (v && typeof v === 'object' && 'list' in v ? [(v as Edition).list.size()] : []));
  return { oppforinger: sizes.reduce((n, s) => n + s.oppforinger, 0), byte: sizes.reduce((n, s) => n + s.byte, 0) };
});

/** Whether to make the index. The web server does. */
export function useSearchIndex(on: boolean, inHurry = false): void {
  use = on;
  hurry = inHurry;
  made.clear();
  making.clear();
  old.clear();
  version++;
}

/** What is kept under a name. When it is not there, or is from before an import, it is being made. */
function kept<T>(key: string, make: () => Promise<T>): T | undefined {
  if (!use) return undefined;
  const value = made.get(key) as T | undefined;
  if (made.has(key)) {
    made.delete(key);
    made.set(key, value);
  }
  if ((!made.has(key) || old.has(key)) && !making.has(key)) {
    // A retry budget of its own: this goes on after the request that began it (#107).
    const mine: Promise<unknown> = last
      .then(() => (making.get(key) === mine ? withRetryBudget(make) : undefined))
      .then((value) => {
        if (value === undefined || making.get(key) !== mine) return;
        made.set(key, value);
        old.delete(key);
        version++;
        const editions = [...made.keys()].filter((k) => k.startsWith('edition/'));
        for (const least of editions.slice(0, -MOST_EDITIONS)) made.delete(least);
      })
      .catch((err) => loggFeil(`[search-index] ${key} not made`, err))
      .finally(() => {
        if (making.get(key) === mine) making.delete(key);
      });
    making.set(key, mine);
    last = mine;
  }
  return value;
}

/** What a found answer depends on besides the query: the same search finds more when more is made. */
export const searchIndexStamp = (): number => version;

const wordsOfLanguage = (language: string) => kept(`words/${language}`, () => readSearchWords(language));
const editionOf = (bible: string) => kept(`edition/${bible}`, () => makeEdition(bible));

/** So many editions of a language are looked in for a verse someone remembers. */
const EDITIONS = 4;

/** The editions a reader of the language can remember a verse from: bokmål and nynorsk are read by the same people. */
const editionsOf = (language: string) => kept(`editions/${language}`, async () => {
  const candidates = await readableBibleCandidates(language);
  const own = [language, ...(NEIGHBOUR_LANGUAGES[language] ?? [])];
  const some = candidates.filter((c) => own.includes(c.lang));
  return (some.length ? some : candidates.filter((c) => c.lang === candidates[0]?.lang)).slice(0, EDITIONS).map((c) => c.id);
});

const editionLanguages = () => kept('languages', async () => new Map((await getBibleEditions()).map((e) => [e.id, e.lang_iso639_1 ?? ''])));

/** The languages the content is in: people first, then the rest (#467). */
const languagesOfContent = async () =>
  ((await getSql()`SELECT DISTINCT language FROM persons UNION SELECT DISTINCT language FROM stories`) as { language: string }[]).map((r) => r.language);

const contentLanguage = (language: string) => kept(`content-language/${language}`, async () => {
  const have = await languagesOfContent();
  return contentLanguageChain(language).find((l) => have.includes(l)) ?? null;
});

const passagesOf = (language: string) => kept(`passages/${language}`, async () => passageThings(await readSearchWords(language)));
const contentOf = (content: string) => kept(`things/${content}`, async () => contentThings(content, await readSearchWords(content)));

/** The things of a language: its own names of passages, and the content in the first language of the chain that has it. */
function thingsOf(language: string): Things[] {
  const content = contentLanguage(language);
  return [passagesOf(language), content ? contentOf(content) : undefined].filter((t) => t !== undefined);
}

const contentLanguages = () => kept('content-languages', languagesOfContent);

/** The things of a language by their names in the others we have them in. The content is made once for all who read it in the same language. */
function thingsElsewhere(language: string): { other: string; words: SearchWords; things: Things[] }[] {
  const passages = passagesOf(language);
  const content = contentLanguage(language);
  const own = content ? contentOf(content) : undefined;
  return (contentLanguages() ?? []).filter((l) => l !== language).flatMap((other) => {
    const words = wordsOfLanguage(other);
    const things = [
      passages && kept(`passages/${language}/${other}`, async () => passagesAsCalledIn(await readSearchWords(other), passages)),
      own && other !== content ? kept(`names/${content}/${other}`, async () => contentAsCalledIn(other, await readSearchWords(other), own)) : undefined,
    ].filter((t) => t !== undefined);
    return words && things.length ? [{ other, words, things }] : [];
  });
}

/** Makes all that a search in the language uses, and waits for it. */
export async function makeSearchIndex(language: string): Promise<void> {
  const ask = () => {
    wordsOfLanguage(language);
    thingsOf(language);
    thingsElsewhere(language);
    editionLanguages();
    for (const bible of editionsOf(language) ?? []) editionOf(bible);
    return making.size;
  };
  // What is made can be what the next thing needs: the list of editions before the editions. When the database is away, it ends.
  for (let round = 0; round < 10 && use && ask(); round++) await last;
}

// ---------- asking it ----------

/** What the words of the query can stand for in the things and the editions of a language. */
function termsIn(query: string, language: string, more: Edition[] = []): Term[] | null {
  const words = wordsOfLanguage(language);
  if (!words) return null;
  const editions = (editionsOf(language) ?? []).map(editionOf).filter((e) => e !== undefined);
  return understand(query, words, [...new Set([...thingsOf(language), ...editions, ...more])].map((l) => l.list), language);
}

export interface Found extends Thing {
  score: number;
}

/** Below this a name only has a word in common with the query. */
const IS_NAMED = 0.75;

/** Those of the things the query is the name of. */
function calledIn({ things, names }: Things, asked: Term[]): Found[] {
  return things.flatMap((thing, i) => {
    let score = 0;
    for (const name of names[i]!) {
      let sum = 0;
      const covered = new Set<string>();
      for (const { ways } of asked) {
        let best = 0;
        for (const word of name) {
          const near = ways.get(word) ?? 0;
          if (near) covered.add(word);
          if (near > best) best = near;
        }
        sum += best;
      }
      score = Math.max(score, (sum / asked.length) * (0.6 + 0.4 * (covered.size / name.length)));
    }
    return score >= IS_NAMED ? [{ ...thing, score }] : [];
  });
}

/** The words of the name itself, but for an ending. */
export const IS_EXACT = 0.9;
/** A name in another language is as good as one, but after the reader's own. */
const ELSEWHERE = 0.95;

/** What the query is the name of in another language, when nothing is called that in the reader's: «gift» is not a present in Norwegian. */
function namedElsewhere(query: string, language: string, own: Found[]): Found[] {
  if (own.some((f) => f.score >= IS_EXACT)) return [];
  const best = new Map<string, Found>();
  for (const { other, words, things } of thingsElsewhere(language)) {
    const asked = telling(understand(query, words, things.map((t) => t.list), other));
    for (const hit of things.flatMap((t) => calledIn(t, asked))) {
      const key = `${hit.kind} ${hit.url} ${hit.title}`;
      const score = hit.score * ELSEWHERE;
      if (score > (best.get(key)?.score ?? 0)) best.set(key, { ...hit, score });
    }
  }
  return [...best.values()];
}

/** What the query is the name of, best first: «den bortkomne sønnen», «zakkeus», «juleevangeliet». */
export function named(query: string, language: string): Found[] {
  const terms = termsIn(query, language);
  if (!terms) return [];
  const own = thingsOf(language).flatMap((things) => calledIn(things, telling(terms)));
  const elsewhere = namedElsewhere(query, language, own);
  const better = new Map(elsewhere.map((f) => [f.url + f.title, f.score]));
  const found = [...own.filter((f) => f.score >= (better.get(f.url + f.title) ?? 0)), ...elsewhere.filter((e) => !own.some((f) => f.url === e.url && f.title === e.title && f.score >= e.score))];
  // A passage has the names people use; of two people the one told most about; then the shortest name, which has the least else in it.
  return found.sort((a, b) => b.score - a.score || Number(b.kind === 'passage') - Number(a.kind === 'passage') || (b.mentions && a.mentions ? b.mentions - a.mentions : 0) || a.title.length - b.title.length);
}

/** How near each text comes to the query: 0 where one of the words is missing. */
function scores(terms: Term[], list: WordList, texts: number): Float32Array {
  const total = new Float32Array(texts).fill(1);
  for (const { ways } of terms) {
    const best = new Float32Array(texts);
    for (const [word, near] of ways) {
      const i = list.indexOf(word);
      if (i < 0) continue;
      for (const at of list.sectionsOf(i)) if (near > best[at]!) best[at] = near;
    }
    for (let i = 0; i < texts; i++) total[i]! *= best[i]!;
  }
  return total;
}

/** The things that have every telling word of the query, in one of its senses. */
export function thingsLike(query: string, language: string): Found[] {
  const terms = termsIn(query, language);
  if (!terms) return [];
  const asked = telling(terms);
  const own = thingsOf(language).flatMap(({ things, list }) => {
    const near = scores(asked, list, things.length);
    return things.flatMap((thing, i) => (near[i] ? [{ ...thing, score: near[i]! }] : []));
  });
  const there = new Set(own.map((f) => f.url + f.title));
  return [...own, ...named(query, language).filter((f) => !there.has(f.url + f.title))].sort((a, b) => b.score - a.score);
}

export interface LikeVerses {
  places: Place[];
  /** The other words they have, the most used first. */
  words: string[];
  /** A word of the query is not there, and was taken for one that is. */
  guess?: Term['guess'];
}

/** The verses of an edition that have the query in other words: other endings, the same meaning, the same sound. */
export function versesLike(query: string, bible: string): LikeVerses | null {
  const language = editionLanguages()?.get(bible);
  const edition = editionOf(bible);
  if (!language || !edition) return null;
  const terms = termsIn(query, language, [edition]);
  if (!terms) return null;
  const asked = telling(terms);
  const near = scores(asked, edition.list, edition.places.length);
  const places: Place[] = [];
  near.forEach((n, i) => {
    if (n) places.push(unpacked(edition.places[i]!));
  });
  const used = asked.flatMap(({ word, ways }) => [...ways.keys()].filter((w) => !w.startsWith(word)));
  const often = (word: string) => {
    const i = edition.list.indexOf(word);
    let n = 0;
    if (i >= 0) for (const at of edition.list.sectionsOf(i)) if (near[at]) n++;
    return n;
  };
  return { places, guess: asked.find((t) => t.guess)?.guess, words: [...new Set(used)].map((w) => [w, often(w)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([w]) => w) };
}

/** The text cut at the words the query can stand for. */
export function likeParts(text: string, query: string, bible: string): { text: string; hit: boolean }[] {
  const language = editionLanguages()?.get(bible);
  const edition = editionOf(bible);
  const terms = language && edition ? termsIn(query, language, [edition]) : null;
  if (!terms) return [{ text, hit: false }];
  const hits = new Set(telling(terms).flatMap((t) => [...t.ways.keys()]));
  return text.split(/([\p{L}\p{M}\p{N}]+)/u).filter(Boolean).map((part) => ({ text: part, hit: hits.has(plain(part)) }));
}

// ---------- a verse someone remembers ----------

export interface Remembered {
  place: Place;
  /** The edition it stands nearest to what was typed in, and how. */
  bible: string;
  text: string;
  score: number;
}

const FEWEST_WORDS = 4;
const FROM_EACH = 12;
/** Below this it is another verse with some of the words. */
const IS_REMEMBERED = 0.62;
/** Few words are as often what someone wants to read about. */
const FEW_WORDS = 5;
const IS_REMEMBERED_FEW = 0.8;

const TEXTS_SQL = `
  SELECT p.n, v.text
  FROM JSON_TABLE(?, '$[*]' COLUMNS (n FOR ORDINALITY, bible VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_danish_ci PATH '$[0]', book INT PATH '$[1]', chapter INT PATH '$[2]', verse INT PATH '$[3]')) p
  JOIN verses v ON v.book_id = p.book AND v.chapter = p.chapter AND v.verse = p.verse AND v.bible = p.bible`;

/** The most words of the query that stand in the text in the same order, counted by how near they are. */
function inOrder(terms: Term[], text: string[]): number {
  let row = new Float32Array(text.length + 1);
  for (const { ways } of terms) {
    const next = new Float32Array(text.length + 1);
    text.forEach((word, j) => {
      next[j + 1] = Math.max(row[j + 1]!, next[j]!, row[j]! + (ways.get(word) ?? 0));
    });
    row = next;
  }
  return row[text.length]!;
}

/** The verse the query is a memory of, in any of the editions of the language, or in English. */
export async function remember(query: string, language: string): Promise<Remembered | null> {
  if (plainWords(query).length < FEWEST_WORDS) return null;
  for (const tried of new Set([language, 'en'])) {
    const hit = await rememberIn(query, tried);
    if (hit) return hit;
  }
  return null;
}

async function rememberIn(query: string, language: string): Promise<Remembered | null> {
  const terms = termsIn(query, language);
  // «Frykt ikke, for jeg er med deg» has one telling word, and is still a verse.
  if (!terms || (telling(terms).length < 2 && terms.length < 6)) return null;
  const candidates: { bible: string; at: number; share: number }[] = [];
  for (const bible of editionsOf(language) ?? []) {
    const edition = editionOf(bible);
    if (!edition) continue;
    const { list, places } = edition;
    const sum = new Float32Array(places.length);
    let most = 0;
    for (const { ways } of terms) {
      const best = new Map<number, number>();
      for (const [word, near] of ways) {
        const i = list.indexOf(word);
        if (i >= 0) for (const at of list.sectionsOf(i)) if (near > (best.get(at) ?? 0)) best.set(at, near);
      }
      // A word in few verses says more than one in many; one in none, as much as the rarest.
      const often = [...best.values()].filter((near) => near >= NEAR.ending).length;
      const weight = Math.log(places.length / Math.max(1, often || best.size));
      most += weight;
      for (const [at, near] of best) sum[at]! += weight * near;
    }
    const first = [...sum.keys()].filter((i) => sum[i]! > 0.35 * most).sort((a, b) => sum[b]! - sum[a]!).slice(0, FROM_EACH);
    for (const i of first) candidates.push({ bible, at: places[i]!, share: sum[i]! / most });
  }
  if (!candidates.length) return null;
  const rows = (await getSql().unsafe(TEXTS_SQL, [JSON.stringify(candidates.map((c) => [c.bible, ...unpacked(c.at)]))])) as unknown as
    { n: number | bigint; text: string }[];
  let best: Remembered | null = null;
  for (const { n, text } of rows) {
    const { bible, at, share } = candidates[Number(n) - 1]!;
    const words = plain(spaced(text)).split(' ').filter(Boolean);
    const score = 0.55 * share + 0.45 * (inOrder(terms, words) / terms.length);
    // Of two as near, the one that has the least else.
    if (score >= (terms.length < FEW_WORDS ? IS_REMEMBERED_FEW : IS_REMEMBERED) && (!best || score > best.score + 0.001 || (score > best.score - 0.001 && text.length < best.text.length))) {
      best = { place: unpacked(at), bible, text, score };
    }
  }
  return best;
}
