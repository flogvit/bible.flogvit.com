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
  /** Where the sizes are from, when it is not the chapter of the verse. */
  sizedIn: Place | null;
  note: { key: string; verse: Place | null } | null;
}
export interface InsidePlace {
  /** The name of its file, public/js/inside/<id>.js. */
  id: string;
  /** Its address after /rom-for-rom/. */
  slug: string;
  /** The chapter to read. */
  chapter: { book: number; chapter: number };
  /** The verse on its card, and the stop that is its picture. */
  verse: Place;
  picture: string;
  /** What is known from elsewhere is from these. */
  sources: (keyof typeof INSIDE_SOURCES)[];
  stops: InsideStop[];
  /** Where else it is told of: whole chapters, and verses with the stop they lead to. */
  chapters: { book: number; from: number; to: number }[];
  told: { at: Place; stop: InsideStop }[];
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
  const [id, slug, chapter, verse, picture, elsewhere] = head.split('|').map((v) => v.trim()) as [string, string, string, string, string, string];
  const [book, number] = chapter.split('.').map(Number) as [number, number];
  const stops = lines.filter((line) => line.trim()).map((line) => {
    const [stop, room, at, sizes = '', note = ''] = line.split('|').map((v) => v.trim()) as [string, string, string, string?, string?];
    const [key, from] = note.split('@') as [string, string?];
    const [its, other] = sizes.split('@') as [string, string?];
    return {
      id: stop, room, verse: need(verseAt(at), line),
      sizes: [...its.matchAll(/([lwh])([\d.]+)/g)].map((m): [Measure, number] => [m[1] as Measure, Number(m[2])]),
      sizedIn: other ? need(verseAt(other), line) : null,
      note: key ? { key, verse: from ? need(verseAt(from), line) : null } : null,
    };
  });
  const [chapters, told] = [elsewhere.split(' ').filter((it) => !it.includes('#')), elsewhere.split(' ').filter((it) => it.includes('#'))];
  return {
    id, slug, chapter: { book, chapter: number }, verse: need(verseAt(verse), head), picture: need(picture, head), sources: SOURCES_OF[id] ?? ['siloam'], stops,
    chapters: chapters.map((it) => {
      const [, its, from, to] = need(/^(\d+)\.(\d+)-(\d+)$/.exec(it), it);
      return { book: Number(its), from: Number(from), to: Number(to) };
    }),
    told: told.map((it) => {
      const [at, stop] = it.split('#') as [string, string];
      return { at: need(verseAt(at), it), stop: need(stops.find((s) => s.id === stop), it) };
    }),
  };
});
export const insideBy = (slug: string) => INSIDE_PLACES.find((it) => it.slug === slug);

/** Something that is read: a chapter or a part of one, or a story. */
export interface Passage { bookId: number; startChapter: number; startVerse?: number; endChapter?: number; endVerse?: number }
export interface InsideDoor { place: InsidePlace; stop: InsideStop | null }
const order = (chapter: number, verse: number) => chapter * 1000 + verse;
/** A verse is among what is read. */
export const isRead = (passages: readonly Passage[], { book, chapter, from }: Place): boolean =>
  passages.some((p) => p.bookId === book && order(chapter, from) >= order(p.startChapter, p.startVerse ?? 1) && order(chapter, from) <= order(p.endChapter ?? p.startChapter, p.endVerse ?? 999));
/** The way in from what is read: the place it tells of, and the first stop there that is from it. */
export function doorFrom(passages: readonly Passage[]): InsideDoor | null {
  const has = (place: Place) => isRead(passages, place);
  for (const place of INSIDE_PLACES) {
    const stop = place.stops.find(({ verse }) => has(verse)) ?? place.told.find(({ at }) => has(at))?.stop;
    if (stop) return { place, stop };
  }
  const place = INSIDE_PLACES.find(({ chapters }) => chapters.some(({ book, from, to }) => passages.some((p) => p.bookId === book && p.startChapter >= from && p.startChapter <= to)));
  return place ? { place, stop: null } : null;
}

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

const label = (at: Place) => verseRefLabel(at.book, at.chapter, at.from, at.to);

function measured({ sizes, sizedIn }: InsideStop, t: Translator, locale: string): Pick<InsideStopWords, 'measure' | 'metres'> {
  if (!sizes.length) return { measure: null, metres: null };
  const metre = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  return {
    measure: t('inside.cubits', { sizes: sizes.map(([kind, v]) => t(MEASURES[kind], { n: cubits(v) })).join(', ') }),
    metres: `${sizes.map(([, v]) => metre.format(v * CUBIT)).join(' × ')} m${sizedIn ? `, ${label(sizedIn)}` : ''}`,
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
      ...stop, ...words, ...measured(stop, t, locale),
      title: tEnum(t, 'inside.at.', stop.id),
      roomName: tEnum(t, 'inside.room.', stop.room),
      says: note && tEnum(t, 'inside.note.', note.key).replace('{ref}', note.verse ? label(note.verse).replaceAll(' ', '\u00a0') : ''),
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
