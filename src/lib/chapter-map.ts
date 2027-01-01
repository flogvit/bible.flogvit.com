// The map of one chapter (#409): its places with the names the reader's text has.
//
// places.json has the Norwegian and the English name of each. Nynorsk, Swedish,
// Finnish, Spanish, French and German are read out of our editions (scripts/make-place-names.ts).
// Where a language has no name of its own, the place has the English one.
import type { Locale } from './i18n.ts';
import { mapOf, placesIn, spelled, type Base, type Kind, type Names, type PlaceLine, type Route } from './map.ts';
import base from './map-base.json';
import quietNames from './map-names.json';
import lines from './places.json';
import placeNames from './place-names.json';

const round = (x: number) => Math.round(x * 10) / 10;
const PLACES = lines as unknown as PlaceLine[];
const QUIET = quietNames as unknown as Record<Locale, Names>;
const NAMES = placeNames as Record<string, Record<string, string>>;

const byChapter = new Map<string, PlaceLine[]>();
for (const line of PLACES)
  for (const key of new Set(line[7].map(([book, chapter]) => `${book}-${chapter}`))) byChapter.set(key, [...(byChapter.get(key) ?? []), line]);

export const hasMap = (book: number, chapter: number): boolean => byChapter.has(`${book}-${chapter}`);
export const mappedChapters = (): [book: number, chapter: number][] => [...byChapter.keys()].map((k) => k.split('-').map(Number) as [number, number]);

/** Jonah flees from Joppa to Tarshish (Jonah 1:3): Joppa, Tarshish. */
const ROUTES: Record<string, Route[]> = { '32-1': [{ points: ['ae023a9', 'a5f43dd'], bend: 0.14 }] };

/** The name of a place in `locale`; `english` when that is all there is. */
export function placeName(line: PlaceLine, locale: Locale, text: string): { name: string; english: boolean } {
  const [id, norwegian, english, lon, lat, sure, kind, verses, also = []] = line;
  const own = NAMES[locale]?.[id];
  if (locale === 'nb') return { name: spelled(line, text), english: false };
  if (locale === 'nn') return { name: spelled([id, own ?? norwegian, english, lon, lat, sure, kind, verses, [norwegian, ...also]], text), english: false };
  if (own) return { name: own, english: false };
  // Rome and Damascus have a name in every language, also those without an edition of ours.
  const known = QUIET.en.known.findIndex(([name]) => name === english);
  if (known >= 0) return { name: QUIET[locale].known[known]![0], english: false };
  return { name: english, english: locale !== 'en' };
}

export interface MapPlace { name: string; verses: number[]; english: boolean; sure: boolean }

/**
 * `large` is for large text on a small screen: the same map on fewer units, so
 * the names grow with the rest of the text. `text` is the chapter in the Norwegian of the page.
 */
export function chapterMap(book: number, chapter: number, locale: Locale, { large = false, text = '', km = 'km', label }: { large?: boolean; text?: string; km?: string; label: (names: string) => string }): { svg: string; places: MapPlace[] } {
  const here = byChapter.get(`${book}-${chapter}`) ?? [];
  const names = new Map(here.map((line) => [line[0], placeName(line, locale, text)]));
  const places = placesIn(here, book, chapter, ([id]) => names.get(id)!.name);
  const svg = mapOf(places, base as unknown as Base, {
    ...(large ? { width: 230, height: 230 } : { width: 358, height: 268 }),
    routes: ROUTES[`${book}-${chapter}`],
    book,
    names: QUIET[locale],
    label: label(places.map((p) => p.name).join(', ')),
    km,
  });
  return { svg, places: places.map((p) => ({ name: p.name, verses: p.verses, english: names.get(p.id)!.english, sure: p.sure === 1 })) };
}

/** What `mapOf` needs of a figure's map; `large` as in `chapterMap`. */
interface FigureMap { large: boolean; label: string }
const sizeOf = (large: boolean) => (large ? { width: 230, height: 230 } : { width: 366, height: 300 });

/** The four journeys of Paul in Acts. An island on the way is a point the line goes by, without a name. */
export const JOURNEYS: { from: [number, number]; to: [number, number]; km: number; people: string[]; routes: Route[] }[] = [
  {
    from: [13, 1], to: [14, 28], km: 2000, people: ['paulus', 'barnabas'],
    routes: [
      { points: ['ae41ab4', 'a6d306d', 'afa863b', 'a314765', 'aff04b8', 'a6c704a', 'ae425aa', 'af0719d', 'aa401a9'], bend: 0.12 },
      { points: ['aa401a9', 'af0719d', 'ae425aa', 'a6c704a', 'aff04b8', 'ac744c1', 'ae41ab4'], bend: [0.12, 0.12, 0.12, 0.12, 0.12, -0.32], back: true },
    ],
  },
  {
    from: [15, 36], to: [18, 22], km: 3500, people: ['paulus', 'silas', 'lydia'],
    routes: [
      { points: ['ae41ab4', 'aa401a9', 'af0719d', 'a91c509', [25.58, 40.45], 'a6a7150', 'a49e1d0', 'a4bdea7', 'ab20df9', 'afa9d8e', 'a62fe31', 'a1fe6e7', 'a6f437a'], bend: 0.12 },
      { points: ['a6f437a', 'a5feb15', 'a58735e', 'ae41ab4'], bend: [0.12, -0.2, 0.12], back: true },
    ],
  },
  {
    from: [18, 23], to: [21, 17], km: 3600, people: ['paulus', 'timoteus', 'priskilla'],
    routes: [
      { points: ['ae41ab4', 'aa401a9', 'ae425aa', 'a5feb15', 'a91c509', 'a49e1d0', 'afa9d8e', 'a6f437a'], bend: 0.12 },
      // Acts 21:3: they leave Cyprus on their left and go south of it.
      { points: ['a6f437a', 'afa9d8e', 'a49e1d0', 'a91c509', 'a0a2ca7', 'a33910d', 'a55027d', [27.11, 36.82], [28.21, 36.44], 'ade301b', 'a160272', 'abc2af0', 'a58735e', 'a15257a'], bend: [-0.12, -0.12, 0.12, 0.13, 0.12, 0.12, 0.12, 0.12, 0.12, -0.12, 0.12, 0.12, 0.12], back: true },
    ],
  },
  {
    from: [27, 1], to: [28, 31], km: 3000, people: ['paulus', 'julius', 'lukas'],
    // Acts 27:4: they go in the lee of Cyprus, north of it.
    routes: [{ points: ['a58735e', 'a98e4d7', 'aa4b3e2', 'ab793ce', [26.5, 35.15], 'aae626a', 'a57835d', 'a1e3697', 'a63bb26', 'a4488e9', 'afc8e7a'], bend: [0.12, -0.42, 0.12, 0.12, 0.12, 0.12, 0.12, -0.2, 0.12, 0.12] }],
  },
];

/** The journey a chapter of Acts tells of; the prison years (22–26) end in the one to Rome. */
export const journeyOf = (chapter: number): number => (chapter < 15 ? 0 : chapter < 19 ? 1 : chapter < 22 ? 2 : 3);

export function journeyMap(journey: number, locale: Locale, { large, label }: FigureMap): string {
  const { routes } = JOURNEYS[journey]!;
  const ids = [...new Set(routes.flatMap((r) => r.points.filter((p) => typeof p === 'string')))];
  const places = ids.map((id) => {
    const line = PLACES.find((l) => l[0] === id)!;
    // Acts writes «Tyros», not «Tyrus».
    return { id, name: placeName(line, locale, 'Tyros').name, lon: line[3], lat: line[4], sure: line[5], kind: 't' as const, verses: [] };
  });
  return mapOf(places, base as unknown as Base, { ...sizeOf(large), routes, names: QUIET[locale], label, km: 'km', book: 44 });
}

/** The city of Revelation 21:16, twelve thousand stadia on each side, over Jerusalem, with its twelve gates. */
export const CITY_KM = 2220;
export function cityMap(locale: Locale, { large, label }: FigureMap): string {
  const line = PLACES.find((l) => l[0] === 'a15257a')!;
  const [, , , lon, lat] = line;
  const tall = CITY_KM / 2 / 111.2, wide = tall / Math.cos((lat * Math.PI) / 180);
  return mapOf([{ id: 'city', name: placeName(line, locale, '').name, lon, lat, sure: 1, kind: 't', verses: [] }], base as unknown as Base, {
    ...sizeOf(large), names: QUIET[locale], label, km: 'km', minSpan: 4100, focus: [[lon - 1.7, lat]], book: 66, square: [lon - wide, lat + tall, lon + wide, lat - tall],
    over: (px) => {
      const [x0, y0] = px(lon - wide, lat + tall), [x1, y1] = px(lon + wide, lat - tall);
      const along = [1 / 6, 1 / 2, 5 / 6];
      const gates = along.flatMap((f) => [[x0 + (x1 - x0) * f, y0], [x0 + (x1 - x0) * f, y1], [x0, y0 + (y1 - y0) * f], [x1, y0 + (y1 - y0) * f]]);
      return `<rect x="${round(x0)}" y="${round(y0)}" width="${round(x1 - x0)}" height="${round(y1 - y0)}" rx="3" class="map-city"/>${gates.map(([x, y]) => `<circle cx="${round(x!)}" cy="${round(y!)}" r="5" class="map-gate"/>`).join('')}`;
    },
  });
}

/** What the large map needs (public/js/atlas.js): every place, by how often it is named, and the coast. */
export interface Atlas {
  base: Base;
  quiet: Names;
  /** [id, name, lon, lat, sure, kind, where, the name is English, other spellings]; `where` is «6:10.1,12.10;7:1.7»: book, chapter and first verse. */
  places: [string, string, number, number, 0 | 1, Kind, string, 0 | 1, string[]][];
}

const byWeight = [...PLACES].sort((a, b) => b[7].length - a[7].length);

function whereOf(verses: PlaceLine[7]): string {
  const books = new Map<number, Map<number, number>>();
  for (const [book, chapter, verse] of verses) {
    const chapters = books.get(book) ?? books.set(book, new Map()).get(book)!;
    chapters.set(chapter, Math.min(verse, chapters.get(chapter) ?? verse));
  }
  return [...books].map(([book, chapters]) => `${book}:${[...chapters].map(([c, v]) => `${c}.${v}`).join(',')}`).join(';');
}

export function atlas(locale: Locale): Atlas {
  return {
    base: base as unknown as Base,
    quiet: QUIET[locale],
    places: byWeight.map((line) => {
      const [id, norwegian, , lon, lat, sure, kind, verses, also = []] = line;
      const { name, english } = placeName(line, locale, '');
      const other = locale === 'nb' || locale === 'nn' ? [norwegian, ...also].filter((n) => n !== name) : [];
      return [id, name, lon, lat, sure, kind, whereOf(verses), english ? 1 : 0, other];
    }),
  };
}

/** What the title alone gets wrong: the northern Mount Hor, the Shiloh that is a ruler, the tribe of Dan. */
const WORD_PLACE: Record<string, string | null> = { 'hor-fjellet-i-nord': 'a62fa2d', 'sjilo-herskeren': null, 'dan-stamme': null };

/** The place an article of the dictionary is about: it has the name of the title, and most of the chapters the article shows. */
export function placeOfWord(id: string, title: string, language: Locale, passages: { bookId: number; chapter: number }[]): PlaceLine | undefined {
  if (id in WORD_PLACE) return PLACES.find((line) => line[0] === WORD_PLACE[id]);
  const name = title.replace(/ \(.*\)$/, '');
  const chapters = new Set(passages.map((p) => `${p.bookId}-${p.chapter}`));
  const shared = (line: PlaceLine) => new Set(line[7].map(([book, chapter]) => `${book}-${chapter}`).filter((key) => chapters.has(key))).size;
  return byWeight
    .filter((line) => placeName(line, language, '').name === name || (/^n[bn]$/.test(language) && [line[1], ...(line[8] ?? [])].includes(name)))
    .map((line) => ({ line, n: shared(line), own: line[1] === name }))
    .filter(({ n }) => n > 0)
    .sort((a, b) => b.n - a.n || Number(b.own) - Number(a.own))[0]?.line;
}

/** One place with the land around it, or, far from Israel, with Jerusalem too, so that the reader sees where it is. */
export function placeMap(line: PlaceLine, locale: Locale, label: (name: string) => string): { svg: string; sure: boolean } {
  const [id, , , lon, lat, sure, kind] = line;
  const { name } = placeName(line, locale, '');
  const near = lon > 34.2 && lon < 36.6 && lat > 29.4 && lat < 33.7;
  const svg = mapOf([{ id, name, lon, lat, sure, kind, verses: [], weight: 1 }], base as unknown as Base, {
    width: 358, height: 268, minSpan: near ? 200 : 500, pad: 0.25, focus: near ? undefined : [[lon, lat], [35.23, 31.78]],
    names: QUIET[locale], label: label(name), km: 'km',
  });
  return { svg, sure: sure === 1 };
}

/** The lands of the Bible with the places named most, for the page of the map. */
export function overviewMap(locale: Locale, label: string): { svg: string; named: { id: string; name: string; english: boolean; first: [book: number, chapter: number, verse: number] }[] } {
  const seen = new Set<string>();
  const most = byWeight.filter(({ 3: lon, 4: lat }) => !seen.has(`${lon} ${lat}`) && seen.add(`${lon} ${lat}`)).slice(0, 40);
  const places = most.map((line) => ({ id: line[0], ...placeName(line, locale, ''), lon: line[3], lat: line[4], sure: line[5], kind: line[6], verses: [], weight: line[7].length }));
  const svg = mapOf(places, base as unknown as Base, { width: 358, height: 268, focus: [[28, 37], [46, 28]], names: QUIET[locale], label, km: 'km' });
  return { svg, named: places.map(({ id, name, english }, i) => ({ id, name, english, first: most[i]![7][0]! })) };
}
