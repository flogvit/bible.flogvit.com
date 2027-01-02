// The walk through time (docs/claude/vandring.md): the stops, what each of them
// shows and what it says. What is chosen by hand is walk-stops.ts.

import { drawn } from './chapter-pictures.ts';
import { WALK } from './walk-stops.ts';
import { WEEK } from './week-stops.ts';
import { TALES } from './walk-tales.ts';

export interface Place {
  book: number;
  chapter: number;
  from: number;
  to: number;
}

export interface Stop {
  /** The address on the page: the event's id, or the period's at its gate. */
  id: string;
  period: string;
  gate: boolean;
  /** In osnb's numbering. */
  verse: Place | null;
  picture: string;
  sky: string;
  land: string;
  /** Weather, and what stands far off. */
  also: string[];
  /** What happened elsewhere about then: an event on the world's timeline, with the id it has in the database. */
  world: string | null;
  left: boolean;
  /** The file its story is in, and the first beat that is told here. In Holy Week several stops tell a part each of the same one. */
  tale: { id: string; from: number };
  /** The verses its story is told with, one for each beat, where it unfolds into one. Null is a beat without a verse. */
  told: (Place | null)[];
  /** The same for each gospel that has it, the first first. */
  tellings: (Place | null)[][];
  /** The page that names it, where the story is told without a stop. */
  story: string | null;
  /** Which psalm it is, where it is one: its words are read while it is shown. */
  psalm: number | null;
  /** In Holy Week: the hour the sun or the moon stands at, counted from the first midnight of the week. */
  hour?: number;
  /** What the gospels call that hour, where they do. */
  called?: string;
  /** Where they do not tell it the same way. */
  note?: string;
  /** On the road the book came: its year, which is not on the timeline, and the languages it is told in, where not all. */
  dated?: { year: number; from?: number; about: boolean };
  only?: string[];
}

export function place(ref: string): Place | null {
  const [, book, chapter, from, to] = /^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(ref) ?? [];
  return book ? { book: Number(book), chapter: Number(chapter), from: Number(from), to: Number(to ?? from) } : null;
}

const places = (refs: string) => refs.split(' ').flatMap((ref) => place(ref) ?? []);
/** In this book, or where it is told first. */
const inBook = (its: Place[], book?: number) => its.find((p) => p.book === book) ?? its[0] ?? null;

/** The book a telling is from. What only another gospel has is borrowed from it, so it is the one most of the beats are in. */
export function bookOf(told: (Place | null)[]): number | undefined {
  const beats = new Map<number, number>();
  for (const at of told) if (at) beats.set(at.book, (beats.get(at.book) ?? 0) + 1);
  return [...beats].sort((a, b) => b[1] - a[1])[0]?.[0];
}

function toldOf(id: string, from = 0, to?: number): Pick<Stop, 'tale' | 'told' | 'tellings'> {
  const beats = TALES[id]?.beats.slice(from, to).map(({ verse }) => places(verse ?? '')) ?? [];
  const books = new Set(beats.flatMap((its) => (its.length > 1 ? its.map((p) => p.book) : [])));
  const tellings = [...(books.size ? books : [undefined])].map((book) => beats.map((its) => inBook(its, book)));
  return { tale: { id, from }, told: tellings[0]!, tellings };
}

/** The list as it is written: what the words in a line mean is at the top of walk-stops.ts, week-stops.ts and book-road.ts. */
export function readStops(text: string): Stop[] {
  const stops: Stop[] = [];
  let period = '';
  let day = -1;
  let left = true;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    if (line.startsWith('# ')) {
      period = line.slice(2);
      day++;
      continue;
    }
    const [name, ref, picture, sky, land, ...rest] = line.split(' ') as [string, string, string, string, string, ...string[]];
    const gate = picture === '=';
    if (!gate) left = !left;
    const [hour, called] = rest.find((word) => /^\d/.test(word))?.split(':') ?? [];
    const id = name === 'gate' ? period : name;
    const [tale, part] = rest.find((word) => word.startsWith('>'))?.slice(1).split(':') ?? [id];
    const [first, last] = part?.split('-').map(Number) ?? [];
    const [, sign, from, year] = rest.map((word) => /^([=~])(?:(\d+)\.\.)?(-?\d+)$/.exec(word)).find(Boolean) ?? [];
    const only = rest.find((word) => word.startsWith('%'))?.slice(1).split(',');
    stops.push({
      id, period, gate, verse: place(ref), picture, sky, land, left,
      also: rest.filter((word) => /^[a-z]/.test(word)),
      world: rest.find((word) => word.startsWith('@'))?.replace('@', 'world.') ?? null,
      ...toldOf(tale!, first && first - 1, last ?? first), story: null, psalm: null,
      ...(hour && { hour: day * 24 + Number(hour), called }), note: rest.find((word) => word.startsWith('!'))?.slice(1),
      ...(year && { dated: { year: Number(year), ...(from && { from: Number(from) }), about: sign === '~' } }), ...(only && { only }),
    });
  }
  return stops;
}

export const STOPS = readStops(WALK);

/** Holy Week, hour by hour: the days are the periods of this one. */
export const WEEK_STOPS = readStops(WEEK).map((stop) => ({
  // Told as in the gospel the stop is from, where that one has it.
  ...stop, told: stop.tellings.find((told) => bookOf(told) === stop.verse?.book) ?? stop.told,
}));

/** The stories that are told without a stop, as if each were one of its own. */
export const BESIDE: Stop[] = Object.entries(TALES).flatMap(([id, { beside }]) =>
  beside ? [{ id, period: '', gate: false, verse: place(beside.verse.split(' ')[0]!), picture: '', sky: beside.sky, land: beside.land, also: [], world: null, left: false, ...toldOf(id), story: beside.story ?? null, psalm: beside.psalm ?? null }] : []);
/** What one is about, in this book. */
export const heartIn = ({ id, verse }: Pick<Stop, 'id' | 'verse'>, book?: number): Place | null => {
  const { beside } = TALES[id] ?? {};
  return beside ? inBook(places(beside.verse), book) : verse;
};

// ── The pictures ──

/** A picture is this wide and this high, and what stands in it stands at the bottom. */
export const PICTURE = { width: 100, height: 84 };
const FLOOR = 82;
/** Large on the ground, and small beside something large. */
const FLOATS = ['sunmoon', 'rays', 'dawnwings', 'dove', 'doveleaf', 'bird', 'cloud', 'angel', 'star', 'heaven3', 'whale', 'cherub', 'sheetanimals', 'notes'];

type Room = [left: number, right: number, top: number, floor: number];

function drawing(thing: string, [left, right, top, floor]: Room, most: number, side: 'near' | 'far' | 'middle', cls = ''): string {
  const it = drawn().get(thing);
  if (!it) throw new Error(`There is no drawing of «${thing}» in public/img/things.svg`);
  const [bx, by, w, h] = it.box;
  const scale = Math.min((right - left) / w, (floor - top) / h, most);
  const x = side === 'near' ? left : side === 'far' ? right - w * scale : (left + right - w * scale) / 2;
  const y = FLOATS.includes(thing) ? (top + floor - h * scale) / 2 : floor - h * scale;
  const n = (v: number) => Math.round(v * 100) / 100;
  return `<g${cls && ` class="${cls}"`} transform="translate(${n(x - bx * scale)} ${n(y - by * scale)}) scale(${n(scale)})">${it.inside}</g>`;
}

const mirrored = ([left, right, top, floor]: Room): Room => [PICTURE.width - right, PICTURE.width - left, top, floor];

/**
 * The picture of a stop as SVG. What it is about is the largest, away from the
 * road; what is beside it is smaller, nearer the road and a little lower, so it
 * looks closer.
 */
export function stopPicture({ picture, left }: Pick<Stop, 'picture' | 'left'>): string {
  const parts = picture.split(/(?=[+^~/])/);
  const part = (sign: string) => parts.find((p) => p.startsWith(sign))?.slice(1);
  const front = /^\w/.test(picture) ? parts[0]! : null;
  const [beside, high, shown, ground] = [part('+'), part('^'), part('~'), part('/')];
  const room = (r: Room) => (left ? mirrored(r) : r);
  const [near, far] = left ? (['far', 'near'] as const) : (['near', 'far'] as const);
  const wide = front !== null && drawn().get(front)!.box[2] / drawn().get(front)!.box[3] > 1.45;
  const out: string[] = [];
  if (shown) out.push(drawing(shown, [2, 98, 0, front ? 44 : FLOOR], 1.3, 'middle', 'is-shown'));
  if (ground) out.push(drawing(ground, room([-6, 106, 62, 90]), 1.6, 'middle', 'is-shown'));
  // A cloud stands over what it covers; the rest of what is in the air is over the road.
  const over = high === 'cloud';
  if (high) out.push(drawing(high, room(over ? [34, 94, 0, 30] : [0, 44, 0, 34]), 1.1, over ? 'middle' : near));
  if (front && beside) {
    out.push(drawing(front, room([wide ? 16 : 28, 100, wide ? 4 : 0, FLOATS.includes(front) ? 60 : FLOOR - 3]), 1.65, far));
    out.push(drawing(beside, room([0, wide ? 36 : 42, 34, FLOOR + 2]), 1.05, near));
  } else if (front) out.push(drawing(front, room([high ? 14 : 4, 96, over ? 26 : high ? 14 : 2, FLOATS.includes(front) && !high ? 60 : FLOOR]), 1.7, high ? far : 'middle'));
  return out.join('');
}

// ── The words ──

const OPENS = /[«“„]/g;
const CLOSES = /[»”]/g;

/** Where speech is not marked as «here» or “here”: the mark that opens it, and the one that closes it. */
const SPEECH: Record<string, readonly [open: string, close: string]> = { de: ['„', '“'], sv: ['”', '”'], fi: ['”', '”'] };

/**
 * A verse as it stands alone. Where the sentence or the speech goes on in the
 * next verse, or began in the one before, the reader sees that it does.
 */
export function standsAlone(text: string, lang = ''): string {
  // Spanish has a closing mark before every new paragraph of the same speech.
  let out = text.trim().replace(/^»/, '«').replace(/\s*[,;:–—]$|(?<=\p{L})$/u, ' …');
  if (/^\p{Ll}/u.test(out)) out = `… ${out}`;
  const count = (of: RegExp) => out.match(of)?.length ?? 0;
  const [open, close] = SPEECH[lang] ?? [];
  if (open && close && !/[«»]/.test(out)) {
    const marks = out.split(close).length - 1;
    // One mark for both: speech that is not closed is opened by the last of them.
    const left = open === close ? (marks % 2 ? (new RegExp(`(?:^|[\\s(–—])${open}[^${open}]*$`).test(out) ? 1 : -1) : 0) : out.split(open).length - 1 - marks;
    return left > 0 ? out + close.repeat(left) : open.repeat(-left) + out;
  }
  const missing = count(OPENS) - count(CLOSES);
  if (missing > 0) out += (out.includes('«') ? '»' : '”').repeat(missing);
  if (missing < 0) out = (out.includes('»') ? '«' : '“').repeat(-missing) + out;
  // Speech within speech, which ends here and began earlier.
  if (/[.!?]'(?=\s|$)/.test(out) && !/(?:^|[\s«(])'/.test(out)) out = `'${out}`;
  if (count(/"/g) % 2) out = /^"|\s"|[:,] "/.test(out) ? `${out}"` : `"${out}`;
  return out;
}
