// One lookup for the search page and the quick search (#331): what a query
// names (a passage, a person, a theme, an original word), and the verses that
// have it.

import { getSql } from './db.ts';
import { bookName, booksData, getBookInfoById, type BookInfo } from './books-data.ts';
import {
  defaultBibleForLanguage, getVerse, getVerseCount, inLanguage, searchDictionary, themeTitle, type SearchResult, type Theme,
} from './bible.ts';
import { CONFESSIONS_PATH } from './confessions-path.ts';
import { findConfession } from './confessions.ts';
import { remembered } from './content-cache.ts';
import { contentLanguageChain, currentContentLanguage } from './lang.ts';
import { greekKey, hebrewKey, hebrewPattern, latinAsGreek, latinIsHebrew, plainGreek } from './original-letters.ts';
import { parseReference } from './reference-parser.ts';
import { IS_EXACT, named, remember, type Found as Known, type Place } from './search-index.ts';
import { verseRefName } from './verse-ref-label.ts';
import { queryWords, wordForms, wordIn, wordPattern } from './word-match.ts';

export type { Known, Place };

export type Testament = 'ot' | 'nt';
const TESTAMENTS: Record<Testament, [number, number]> = { ot: [1, 39], nt: [40, 66] };
export const inTestament = (bookId: number, t: Testament) => bookId >= TESTAMENTS[t][0] && bookId <= TESTAMENTS[t][1];

const same = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0;

// ---------- a passage ----------

export interface PassageHit {
  title: string;
  book: BookInfo;
  /** Missing when the query named only the book, or a chapter it does not have. */
  chapter?: number;
  verse?: number;
  url: string;
  verses: { verse: number; text: string }[];
  /** What was asked for does not exist: how far the book or the chapter goes. */
  tooFar?: 'chapter' | 'verse';
  verseCount?: number;
}

const MAX_PASSAGE = 5;

async function passage(bookId: number, chapter: number, from: number, to: number, bible: string): Promise<PassageHit['verses']> {
  const verses: PassageHit['verses'] = [];
  for (let v = from; v <= Math.min(to, from + MAX_PASSAGE - 1); v++) {
    const row = await getVerse(bookId, chapter, v, bible);
    if (row) verses.push({ verse: v, text: row.text });
  }
  return verses;
}

/** «joh 3 16», «rom 8» or «salmene». Null when the query is not a place in the Bible. */
export async function findPassage(query: string, bible?: string): Promise<PassageHit | null> {
  const parsed = parseReference(query);
  const found = parsed.reference?.book ?? (parsed.error && !parsed.suggestions ? parsed.partial?.book : undefined);
  const book = found && getBookInfoById(found.id);
  if (!book) return null;
  const slug = `/${book.short_name.toLowerCase()}`;
  if (!parsed.reference) {
    const tooFar = parsed.error?.key === 'ref.err.chapterCount' ? ('chapter' as const) : undefined;
    return { title: bookName(book), book, url: `${slug}/1`, verses: [], tooFar };
  }
  const { chapter, verseStart, verseEnd } = parsed.reference;
  const url = `${slug}/${chapter}`;
  if (!verseStart) return { title: verseRefName(book.id, chapter), book, chapter, url, verses: [] };
  const verses = await passage(book.id, chapter, verseStart, verseEnd ?? verseStart, bible ?? (await defaultBibleForLanguage()));
  if (!verses.length) {
    const verseCount = await getVerseCount(book.id, chapter);
    return { title: verseRefName(book.id, chapter), book, chapter, url, verses, tooFar: verseStart > verseCount ? 'verse' : undefined, verseCount };
  }
  return { title: verseRefName(book.id, chapter, verseStart, verseEnd), book, chapter, verse: verseStart, url: `${url}#v${verseStart}`, verses };
}

const JOHN = 43;
const FIRST_JOHN = 62;

/** «joh 3 16» can be meant for the letter: its verse at the same place, when it has one. */
export async function neighbour(hit: PassageHit, bible?: string): Promise<PassageHit | null> {
  if (hit.book.id !== JOHN || !hit.chapter || !hit.verse) return null;
  return findPassageIn(FIRST_JOHN, hit.chapter, hit.verse, bible);
}

async function findPassageIn(bookId: number, chapter: number, verse: number, bible?: string): Promise<PassageHit | null> {
  const book = getBookInfoById(bookId)!;
  const verses = await passage(bookId, chapter, verse, verse, bible ?? (await defaultBibleForLanguage()));
  const url = `/${book.short_name.toLowerCase()}/${chapter}#v${verse}`;
  return verses.length ? { title: verseRefName(bookId, chapter, verse), book, chapter, verse, url, verses } : null;
}

// ---------- a name ----------

export interface NamedHit {
  title: string;
  line: string;
  url: string;
}

interface PersonName {
  id: string;
  name: string;
  title: string | null;
  summary: string | null;
}

// The rows are 7 MB per language with the name inside them: read once, not for every search (#382).
const PERSON_NAMES_SQL = `
  SELECT content->>'$.id' AS id, content->>'$.name' AS name, content->>'$.title' AS title, content->>'$.summary' AS summary
  FROM persons WHERE language = ? AND JSON_VALID(content) ORDER BY persons.id`;
const personNames = (language: string) =>
  remembered(`person-names/${language}`, async () => [
    ...((await getSql().unsafe(PERSON_NAMES_SQL, [language])) as unknown as PersonName[]),
  ]);

/** As the tables compare: å is a letter of its own, so «ånd» is not «And (King of Bashan)». */
const danish = new Intl.Collator('da', { sensitivity: 'base' });

/** The person the query is the name of: the one called that, or the only one whose name begins with it. */
export async function findPerson(query: string, lang = currentContentLanguage()): Promise<NamedHit | null> {
  const own = await inLanguage(lang, personNames);
  // Found by an English name too, and shown with the reader's own (#463).
  const called = async (language: string) => {
    const people = (await personNames(language)).filter((p) => danish.compare(p.name.slice(0, query.length), query) === 0);
    const exact = people.filter((p) => same(p.name, query));
    const first = people.filter((p) => same(p.name.split(/[\s,(]/)[0]!, query));
    return exact[0] ?? (first.length === 1 ? first[0] : undefined);
  };
  let hit: PersonName | undefined;
  for (const language of contentLanguageChain(lang)) {
    const found = await called(language);
    if (found) hit = own.find((p) => p.id === found.id) ?? found;
    if (hit) break;
  }
  return hit ? { title: hit.name, line: [hit.title, hit.summary].filter(Boolean).join('. '), url: `/personer/${hit.id}` } : null;
}

/** The theme with the query as its title. */
export async function findTheme(query: string, lang = currentContentLanguage()): Promise<NamedHit | null> {
  const rows = await inLanguage(lang, (language) => getSql()`
    SELECT name, content FROM themes WHERE language = ${language}
  ` as Promise<Pick<Theme, 'name' | 'content'>[]>);
  const hit = rows.find((th) => same(themeTitle(th), query) || same(th.name, query));
  return hit ? { title: themeTitle(hit), line: '', url: `/temaer/${encodeURIComponent(hit.name)}` } : null;
}

/** The article of the dictionary on just this word (#614). */
export async function findArticle(query: string): Promise<NamedHit | null> {
  const hit = (await searchDictionary(query)).find((a) => same(a.title, query));
  return hit ? { title: hit.title, line: hit.introduction, url: `/viktige-ord/${hit.id}` } : null;
}

/** The confession that is called this (#668). */
export async function findCreed(query: string): Promise<NamedHit | null> {
  const hit = await findConfession(query);
  return hit ? { title: hit.title, line: hit.when, url: `${CONFESSIONS_PATH}/${hit.id}` } : null;
}

// ---------- what people call it ----------

export interface Called {
  /** The passages and stories the query is a name of, best first. */
  known: Known[];
  person: NamedHit | null;
  theme: NamedHit | null;
  /** The first of them is called just that, and no person is. */
  exact: boolean;
}

const MOST_KNOWN = 3;

/** What the query is a name of, in all the ways people say and spell it (#404). */
export function calledThat(query: string, person: NamedHit | null, theme: NamedHit | null, lang = currentContentLanguage()): Called {
  const all = named(query, lang);
  const passages = all.filter((k) => k.kind === 'passage' || k.kind === 'story');
  // The story about a passage that is there already is a link on it.
  const told = new Set(passages.map((k) => k.story && `/historier/${k.story}`));
  const isCalled = (passages[0]?.score ?? 0) >= IS_EXACT;
  const known = passages
    .filter((k) => !told.has(k.url))
    // «Jesus» is the person: that he also is in the name of a passage is a word on the side.
    .slice(0, isCalled || !person ? MOST_KNOWN : 1)
    .map((k) => (k.at ? { ...k, line: verseRefName(k.at.book, k.at.chapter, k.at.from, k.at.to) } : k));
  const first = (kind: Known['kind']) => all.find((k) => k.kind === kind) ?? null;
  // «Barn» is the theme, not the beginning of Barnabas.
  const like = first('person');
  const isTheme = (theme ? 1 : (first('theme')?.score ?? 0)) >= IS_EXACT;
  return { known, person: person ?? (isTheme && like && like.score < IS_EXACT ? null : like), theme: theme ?? first('theme'), exact: isCalled && !person };
}

export interface Recalled {
  title: string;
  url: string;
  text: string;
  /** Where it stands in the words typed, when that is another edition than the reader's. */
  other?: { bible: string; text: string };
}

/** The verse someone remembers the words of, in whatever translation. */
export async function recall(query: string, bible: string, lang = currentContentLanguage()): Promise<Recalled | null> {
  const hit = await remember(query, lang);
  if (!hit) return null;
  const [book, chapter, verse] = hit.place;
  const own = await getVerse(book, chapter, verse, bible);
  return {
    title: verseRefName(book, chapter, verse),
    url: `/${getBookInfoById(book)!.short_name.toLowerCase()}/${chapter}#v${verse}`,
    text: own?.text ?? hit.text,
    other: hit.bible === bible || !own || own.text === hit.text ? undefined : { bible: hit.bible, text: hit.text },
  };
}

// ---------- the quick search ----------

export interface TopHit {
  kind: 'passage' | 'story' | 'person' | 'theme' | 'word' | 'confession' | OriginalWord['language'];
  title: string;
  line?: string;
  /** How many verses an original word is in. */
  verses?: number;
  url: string;
}

/** What the query names, best first. The verses that mention it are the search page's work. */
export async function topHits(query: string, bible?: string): Promise<TopHit[]> {
  const passage = await findPassage(query, bible);
  const hits: TopHit[] = passage
    ? [{ kind: 'passage', title: passage.title, line: passage.verses.map((v) => v.text).join(' '), url: passage.url }]
    : [];
  if (passage?.chapter) {
    const near = await neighbour(passage, bible);
    if (near) hits.push({ kind: 'passage', title: near.title, line: near.verses[0]!.text, url: near.url });
    return hits;
  }
  if (query.length < 2) return hits;
  const person = await findPerson(query);
  const theme = await findTheme(query);
  const [article, creed] = [await findArticle(query), await findCreed(query)];
  const called = calledThat(query, person, theme);
  const known = called.known.map((k): TopHit => ({ kind: k.kind === 'story' ? 'story' : 'passage', title: k.title, line: k.line, url: k.url }));
  const names: TopHit[] = [
    ...(called.person ? [{ kind: 'person', ...called.person } as const] : []),
    ...(called.theme ? [{ kind: 'theme', ...called.theme } as const] : []),
    ...(article ? [{ kind: 'word', ...article } as const] : []),
    ...(creed ? [{ kind: 'confession', ...creed } as const] : []),
  ];
  hits.push(...(called.exact ? [...known, ...names] : [...names, ...known]));
  if (!called.exact && !names.length) {
    const recalled = await recall(query, bible ?? (await defaultBibleForLanguage(currentContentLanguage())));
    if (recalled) hits.unshift({ kind: 'passage', title: recalled.title, line: recalled.text, url: recalled.url });
  }
  // «agape» names a Greek word, as on the search page: only when it is not a word of the text itself.
  if (!hits.length) {
    const word = await findOriginalWord(query);
    if (word && (isOriginalScript(query) || !(await placesWith(query, bible ?? (await defaultBibleForLanguage(currentContentLanguage())))).places.length)) {
      hits.push({ kind: word.language, title: word.word, verses: word.verses, url: `/sok?q=${encodeURIComponent(word.word)}` });
    }
  }
  return hits;
}

// ---------- a word in the original ----------

export interface OriginalWord {
  /** As it is written most often. */
  word: string;
  language: 'greek' | 'hebrew';
  /** Every spelling in the text that is this word. */
  forms: string[];
  verses: number;
}

const EDITION = {
  greek: { words: 'sblgnt-nb', text: 'sblgnt' },
  hebrew: { words: 'tanach-nb', text: 'tanach' },
} as const;

const HEBREW_LETTER = /[\u0590-\u05FF]/;
const GREEK_LETTER = /[\u0370-\u03FF\u1F00-\u1FFF]/;
const consonants = (s: string) => s.replace(/[\u0591-\u05C7]/g, '');
export const isOriginalScript = (s: string) => HEBREW_LETTER.test(s) || GREEK_LETTER.test(s);

/** A word on its own has no grave accent: λόγος, not λόγὸς. */
const acute = (word: string) => word.normalize('NFD').replace(/\u0300/g, '\u0301').normalize('NFC');

interface GreekEntry { word: string; forms: string[]; verses: number }
let greekWords: Promise<Map<string, GreekEntry>> | undefined;

/** Every Greek word by its plain letters, read once: 17,000 of them. */
function greekIndex(): Promise<Map<string, GreekEntry>> {
  greekWords ??= (async () => {
    const rows = await getSql()`
      SELECT word, COUNT(DISTINCT book_id, chapter, verse) AS verses FROM word4word
      WHERE bible = ${EDITION.greek.words} GROUP BY word
    ` as { word: string; verses: number | bigint }[];
    const spellings = await getSql()`
      SELECT word COLLATE utf8mb4_bin AS word, COUNT(*) AS n FROM word4word
      WHERE bible = ${EDITION.greek.words} GROUP BY 1 ORDER BY n DESC
    ` as { word: string }[];
    // The most frequent spelling, before one with the mark of the dative: ἀγάπη, not ἀγάπῃ.
    const shown = new Map<string, string>();
    for (const dative of [false, true]) {
      for (const { word } of spellings) {
        const key = plainGreek(word);
        if (!shown.has(key) && (dative || !word.normalize('NFD').includes('\u0345'))) shown.set(key, acute(word));
      }
    }
    const index = new Map<string, GreekEntry>();
    for (const row of rows) {
      if (!GREEK_LETTER.test(row.word)) continue;
      const key = plainGreek(row.word);
      const entry = index.get(key);
      if (entry) {
        entry.forms.push(row.word);
        entry.verses += Number(row.verses);
      } else index.set(key, { word: shown.get(key) ?? row.word, forms: [row.word], verses: Number(row.verses) });
    }
    return index;
  })().catch((error) => {
    greekWords = undefined; // Ask again next time instead of remembering the failure.
    throw error;
  });
  return greekWords;
}

const greekHit = (e: GreekEntry): OriginalWord => ({ word: e.word, language: 'greek', forms: e.forms, verses: e.verses });

/** The Hebrew word: as typed, or the most frequent word our letters can stand for. */
async function hebrewWord(query: string): Promise<OriginalWord | null> {
  const typed = HEBREW_LETTER.test(query);
  const pattern = typed ? '.' : hebrewPattern(query);
  if (!pattern) return null;
  const rows = await getSql()`
    SELECT word COLLATE utf8mb4_bin AS word, COUNT(*) AS n FROM word4word
    WHERE bible = ${EDITION.hebrew.words} AND word REGEXP ${pattern} GROUP BY 1
  ` as { word: string; n: number | bigint }[];
  const want = consonants(query);
  const isIt = latinIsHebrew(query);
  const groups = new Map<string, { forms: string[]; n: number; top: number; word: string }>();
  for (const { word, n } of rows) {
    // A typed word also counts with its prefixes: «and», «the» and «in» are written on to it.
    const bare = consonants(word).replace(/[^\u05D0-\u05EA]/g, '');
    if (typed ? !bare.endsWith(want) : !isIt(hebrewKey(word))) continue;
    const key = typed ? want : bare;
    const g = groups.get(key) ?? { forms: [], n: 0, top: 0, word };
    g.forms.push(word);
    g.n += Number(n);
    if (Number(n) > g.top) Object.assign(g, { top: Number(n), word });
    groups.set(key, g);
  }
  const best = [...groups.values()].sort((a, b) => b.n - a.n)[0];
  if (!best) return null;
  const hit = { language: 'hebrew', forms: best.forms } as const;
  const word = typed ? query : best.word.replace(/[\u0591-\u05AF\u05BD\u05C0\u05C3]/g, '');
  return { ...hit, word, verses: (await placesOf(hit)).length };
}

/** Shorter words in our letters are nearly always our own: «men» is not μέν. */
const MIN_LATIN = 4;

/** The original word the query writes, in its own letters or in ours. */
export async function findOriginalWord(query: string): Promise<OriginalWord | null> {
  if (HEBREW_LETTER.test(query)) return hebrewWord(query);
  const index = await greekIndex();
  if (GREEK_LETTER.test(query)) {
    const entry = index.get(plainGreek(query));
    return entry ? { ...greekHit(entry), word: query } : null;
  }
  if (query.length < MIN_LATIN || !/^\p{L}+$/u.test(query)) return null;
  const key = latinAsGreek(query);
  let best: GreekEntry | undefined;
  for (const [plain, entry] of index) {
    if (greekKey(plain) === key && (!best || entry.verses > best.verses)) best = entry;
  }
  return best ? greekHit(best) : hebrewWord(query);
}

const RELATED_MIN = 0.4;
const RELATED_MAX_VERSES = 700;

const GREEK_BESIDE_SQL = `
  SELECT w.word, COUNT(DISTINCT w.book_id, w.chapter, w.verse) AS n
  FROM JSON_TABLE(?, '$[*]' COLUMNS (book INT PATH '$[0]', chapter INT PATH '$[1]', verse INT PATH '$[2]')) p
  JOIN word4word w ON w.book_id = p.book AND w.chapter = p.chapter AND w.verse = p.verse AND w.bible = ?
  GROUP BY w.word`;

/**
 * The Greek word that stands in the same verses as the query: ἀγάπη for
 * «kjærlighet», in any language. The measure is Dice: 1 when the two are always
 * together. Below RELATED_MIN it is more often a neighbour than the word itself.
 */
export async function relatedGreek(query: string, places: Place[]): Promise<OriginalWord | null> {
  const inNt = places.filter(([book]) => inTestament(book, 'nt'));
  const ntVerses = inNt.length;
  if (ntVerses < 5 || ntVerses > RELATED_MAX_VERSES || !/^\p{L}+$/u.test(query)) return null;
  const index = await greekIndex();
  const rows = (await getSql().unsafe(GREEK_BESIDE_SQL, [JSON.stringify(inNt), EDITION.greek.words])) as unknown as { word: string; n: number | bigint }[];
  let best: { entry: GreekEntry; dice: number } | undefined;
  for (const row of rows) {
    const entry = index.get(plainGreek(row.word));
    if (!entry) continue;
    const dice = (2 * Number(row.n)) / (ntVerses + entry.verses);
    if (dice >= RELATED_MIN && (!best || dice > best.dice)) best = { entry, dice };
  }
  return best ? greekHit(best.entry) : null;
}

// ---------- verses ----------

export interface VerseHit extends SearchResult {
  original?: string;
}

const placeOf = (row: { book_id: number; chapter: number; verse: number }): Place => [row.book_id, row.chapter, row.verse];

const PLACES_SQL_HEAD = 'SELECT v.book_id, v.chapter, v.verse, ';
// FORCE INDEX: reads the edition, not the whole table (#282). Sorted in JS for the same reason.
const PLACES_SQL_FROM = ' FROM verses v FORCE INDEX (idx_verses_bible) WHERE v.bible = ? AND ';

const inOrder = (places: Place[]) => places.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);

/** The verses with a word, and how it stands there. */
export interface WordPlaces {
  /** Where a word begins with it. */
  places: Place[];
  /** The ones of them that have it as a word of its own. */
  whole: Place[];
  /** Where it only stands inside another word. */
  inside: Place[];
  /** What to mark in the text. */
  marks: string[];
}

/**
 * Every verse with the query as it stands; without any, every verse with all of
 * its words. The edition is read once (#382).
 */
export async function placesWith(query: string, bible: string): Promise<WordPlaces> {
  const { anywhere, words, text } = wordForms('v.text', query);
  const several = queryWords(query);
  if (several.length < 2) {
    if (!words) return { places: await placesWhere('v.text LIKE ?', [anywhere], bible), whole: [], inside: [], marks: [query] };
    const rows = (await getSql().unsafe(
      `${PLACES_SQL_HEAD}${text} LIKE ? AS starts, ${text} LIKE ? AS whole${PLACES_SQL_FROM}v.text LIKE ?`,
      [`% ${words}%`, `% ${words} %`, bible, anywhere],
    )) as unknown as { book_id: number; chapter: number; verse: number; starts: number | bigint; whole: number | bigint }[];
    const only = (keep: (row: (typeof rows)[number]) => boolean) => inOrder(rows.filter(keep).map(placeOf));
    return {
      places: only((row) => Number(row.starts) === 1),
      whole: only((row) => Number(row.whole) === 1),
      inside: only((row) => Number(row.starts) === 0),
      marks: [query],
    };
  }
  // A verse with the query as it stands has all of its words.
  const each = several.map((word) => wordIn('v.text', word));
  const rows = (await getSql().unsafe(
    // «frykt ikke for jeg» also stands in «Frykt ikke, for jeg».
    `${PLACES_SQL_HEAD}${words ? `${text} LIKE ?` : 'v.text LIKE ?'} AS whole${PLACES_SQL_FROM}${each.map((w) => w.where).join(' AND ')}`,
    [words ? `% ${words}%` : anywhere, bible, ...each.flatMap((w) => w.params)],
  )) as unknown as { book_id: number; chapter: number; verse: number; whole: number | bigint }[];
  const asItStands = rows.filter((row) => Number(row.whole) === 1);
  return {
    places: inOrder((asItStands.length ? asItStands : rows).map(placeOf)),
    whole: [],
    inside: [],
    marks: asItStands.length ? [query] : several,
  };
}

async function placesWhere(where: string, params: string[], bible: string): Promise<Place[]> {
  const rows = (await getSql().unsafe(`${PLACES_SQL_HEAD}1 AS hit${PLACES_SQL_FROM}${where}`, [bible, ...params])) as unknown as
    { book_id: number; chapter: number; verse: number }[];
  return inOrder(rows.map(placeOf));
}

/** Every verse with an original word. Hebrew is compared letter by letter with its vowels: Saul is not Sheol. */
export async function placesOf({ language, forms }: Pick<OriginalWord, 'language' | 'forms'>): Promise<Place[]> {
  const word = language === 'hebrew' ? 'word COLLATE utf8mb4_bin' : 'word';
  const rows = (await getSql().unsafe(
    `SELECT DISTINCT book_id, chapter, verse FROM word4word WHERE bible = ? AND ${word} IN (${forms.map(() => '?').join(',')})
     ORDER BY book_id, chapter, verse`,
    [EDITION[language].words, ...forms],
  )) as unknown as { book_id: number; chapter: number; verse: number }[];
  return rows.map(placeOf);
}

const VERSES_AT_SQL = `
  SELECT p.book, p.chapter, p.verse, v.text, o.text AS original
  FROM JSON_TABLE(?, '$[*]' COLUMNS (n FOR ORDINALITY, book INT PATH '$[0]', chapter INT PATH '$[1]', verse INT PATH '$[2]')) p
  LEFT JOIN verses v ON v.book_id = p.book AND v.chapter = p.chapter AND v.verse = p.verse AND v.bible = ?
  LEFT JOIN verses o ON o.book_id = p.book AND o.chapter = p.chapter AND o.verse = p.verse AND o.bible = ?
  ORDER BY p.n`;

/** The verses at some places, in the reader's edition, with the original beside it when they are an original word's. */
export async function versesAt(places: Place[], word: OriginalWord | null, bible: string): Promise<VerseHit[]> {
  if (!places.length) return [];
  const rows = (await getSql().unsafe(VERSES_AT_SQL, [JSON.stringify(places), bible, word ? EDITION[word.language].text : ''])) as unknown as
    { book: number; chapter: number; verse: number; text: string | null; original: string | null }[];
  return rows.map((row) => {
    const book = getBookInfoById(row.book)!;
    return {
      book_id: book.id, book_name_no: book.name_no, book_short_name: book.short_name, chapter: row.chapter, verse: row.verse,
      text: row.text ?? '', original: row.original ?? undefined,
    };
  });
}

/** The text cut at what was searched for, so it can be marked. */
export function markedParts(text: string, marks: string[], inside = false): { text: string; hit: boolean }[] {
  if (!marks.length) return [{ text, hit: false }];
  return text.split(wordPattern(marks, 'giu', inside)).map((part, i) => ({ text: part, hit: i % 2 === 1 })).filter((p) => p.text);
}

export const bookBySlug = (slug: string | undefined): BookInfo | undefined =>
  slug ? booksData.find((b) => b.short_name.toLowerCase() === slug.toLowerCase()) : undefined;

/** Whether a word in the original text is the one found, whatever its accents. */
export function originalMatcher(hit: OriginalWord): (word: string) => boolean {
  const plain = hit.language === 'greek'
    ? (s: string) => plainGreek(s).replace(/[^\u03B1-\u03C9]/g, '')
    : (s: string) => consonants(s).replace(/[^\u05D0-\u05EA]/g, '');
  const forms = new Set(hit.forms.map(plain));
  return (word) => forms.has(plain(word));
}
