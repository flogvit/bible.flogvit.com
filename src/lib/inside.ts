// The places the reader walks into (docs/claude/go-inside.md): what is chosen by hand in
// inside-stops.ts, with the words of the reader's edition and the measures in metres.

// @ts-expect-error — shared client module without types
import { CUBIT } from '../../public/js/inside-world.js';
import { tEnum, type Translator } from './i18n.ts';
import { INSIDE } from './inside-stops.ts';
import { verseRefLabel } from './verse-ref-label.ts';
import { place as verseAt, type Place } from './walk.ts';
import { readerOf } from './walk-words.ts';

type Measure = 'l' | 'w' | 'h';
const MEASURES: Record<Measure, 'inside.length' | 'inside.width' | 'inside.height'> = { l: 'inside.length', w: 'inside.width', h: 'inside.height' };

export interface InsideStop {
  id: string;
  room: string;
  verse: Place;
  sizes: [Measure, number][];
  note: { key: string; verse: Place | null } | null;
}
export interface InsidePlace {
  /** The name of its file, public/js/inside/<id>.js. */
  id: string;
  /** Its address after /gaa-inn/. */
  slug: string;
  chapter: { book: number; chapter: number };
  /** The verse on its card, and the stop that is its picture. */
  verse: Place;
  picture: string;
  /** What is known from elsewhere is from these. */
  sources: (keyof typeof INSIDE_SOURCES)[];
  stops: InsideStop[];
}

/** Where the reader can look up what the text does not say. */
export const INSIDE_SOURCES = {
  siloam: 'https://www.livius.org/sources/content/anet/321-the-siloam-inscription/',
  josephus: 'https://lexundria.com/j_bj/5.184-5.247/wst',
  'mishnah-court': 'https://www.mishnah.org/?p=2663',
  'mishnah-altar': 'https://www.mishnah.org/?p=2665',
  'mishnah-chests': 'https://www.mishnah.org/?p=821',
  'mishnah-curtain': 'https://www.mishnah.org/?p=834',
  warning: 'https://en.wikipedia.org/wiki/Temple_Warning_inscription',
  grey: 'https://rsc.byu.edu/ministry-peter-chief-apostle/simon-peter-capernaum-archaeological-survey-first-century-village',
  'peters-house': 'https://www.bibleodyssey.org/articles/peters-house/',
} as const;
const SOURCES_OF: Record<string, (keyof typeof INSIDE_SOURCES)[]> = {
  temple: ['josephus', 'mishnah-court', 'mishnah-altar', 'mishnah-chests', 'mishnah-curtain', 'warning', 'siloam'],
  capernaum: ['grey', 'peters-house'],
};

const need = <T>(value: T | null | undefined, line: string): T => {
  if (value === null || value === undefined) throw new Error(`inside-stops.ts: «${line}»`);
  return value;
};

export const INSIDE_PLACES: InsidePlace[] = INSIDE.trim().split(/^> /m).slice(1).map((text) => {
  const [head, ...lines] = text.trim().split('\n') as [string, ...string[]];
  const [id, slug, chapter, verse, picture] = head.split('|').map((v) => v.trim()) as [string, string, string, string, string];
  const [book, number] = chapter.split('.').map(Number) as [number, number];
  return {
    id, slug, chapter: { book, chapter: number }, verse: need(verseAt(verse), head), picture: need(picture, head), sources: SOURCES_OF[id] ?? ['siloam'],
    stops: lines.filter((line) => line.trim()).map((line) => {
      const [stop, room, at, sizes = '', note = ''] = line.split('|').map((v) => v.trim()) as [string, string, string, string?, string?];
      const [key, from] = note.split('@') as [string, string?];
      return {
        id: stop, room, verse: need(verseAt(at), line),
        sizes: [...sizes.matchAll(/([lwh])([\d.]+)/g)].map((m): [Measure, number] => [m[1] as Measure, Number(m[2])]),
        note: key ? { key, verse: from ? need(verseAt(from), line) : null } : null,
      };
    }),
  };
});
export const INSIDE_PATH = '/gaa-inn';
export const insideBy = (slug: string) => INSIDE_PLACES.find((it) => it.slug === slug);

export interface InsideStopWords extends InsideStop {
  title: string;
  roomName: string;
  /** «Lengde 5, bredde 5, høyde 3 alen», and the same in metres. */
  measure: string | null;
  metres: string | null;
  says: string | null;
  text: string;
  lang?: string;
}

/** 1.5 is «1½»: the text has halves, and no decimals. */
const cubits = (v: number) => `${Math.floor(v) || ''}${v % 1 ? '½' : ''}`;

function measured(sizes: InsideStop['sizes'], t: Translator, locale: string): Pick<InsideStopWords, 'measure' | 'metres'> {
  if (!sizes.length) return { measure: null, metres: null };
  const metre = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  return {
    measure: t('inside.cubits', { sizes: sizes.map(([kind, v]) => t(MEASURES[kind], { n: cubits(v) })).join(', ') }),
    metres: `${sizes.map(([, v]) => metre.format(v * CUBIT)).join(' × ')} m`,
  };
}

/** A place with everything that is said in it. */
export async function insideWords(place: InsidePlace, t: Translator, locale: string): Promise<InsideStopWords[]> {
  const read = await readerOf(place.stops.map(({ verse }) => verse));
  return place.stops.flatMap((stop) => {
    const words = read(stop.verse);
    if (!words) return [];
    const { note } = stop;
    return {
      ...stop, ...words, ...measured(stop.sizes, t, locale),
      title: tEnum(t, 'inside.at.', stop.id),
      roomName: tEnum(t, 'inside.room.', stop.room),
      says: note && tEnum(t, 'inside.note.', note.key).replace('{ref}', note.verse ? verseRefLabel(note.verse.book, note.verse.chapter, note.verse.from, note.verse.to) : ''),
    };
  });
}

/** The verse on the card of each place. */
export async function insideCards(t: Translator): Promise<{ place: InsidePlace; name: string; from: string; text: string; lang?: string }[]> {
  const read = await readerOf(INSIDE_PLACES.map(({ verse }) => verse));
  return INSIDE_PLACES.map((place) => ({
    place, name: tEnum(t, 'inside.', place.id), from: tEnum(t, 'inside.', `${place.id}.from`), ...(read(place.verse) ?? { text: '' }),
  }));
}
