// The map of one chapter (#409): its places with the names the reader's text has.
//
// places.json has the Norwegian and the English name of each. Nynorsk, Spanish,
// French and German are read out of our editions (scripts/make-place-names.ts).
// Where a language has no name of its own, the place has the English one.
import type { Locale } from './i18n.ts';
import { mapOf, placesIn, spelled, type Base, type Names, type PlaceLine, type Route } from './map.ts';
import base from './map-base.json';
import quietNames from './map-names.json';
import lines from './places.json';
import placeNames from './place-names.json';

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
    names: QUIET[locale],
    label: label(places.map((p) => p.name).join(', ')),
    km,
  });
  return { svg, places: places.map((p) => ({ name: p.name, verses: p.verses, english: names.get(p.id)!.english, sure: p.sure === 1 })) };
}
