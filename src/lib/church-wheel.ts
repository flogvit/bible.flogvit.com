// The church year as a circle: the seasons in their liturgical colours and in
// their right length, from the first Sunday of Advent and round. Which season a
// date is in follows from Easter; what a day has of its own is in the text about
// it («Red. Commemorates the martyrs»), and goes before the season's.

export type LiturgicalColour = 'violet' | 'white' | 'green' | 'red' | 'black';
type SeasonName = 'advent' | 'christmas' | 'lent' | 'easter' | 'pentecost' | 'trinity';

export interface Season {
  /** A season without a name is one no label is put on. */
  name?: SeasonName;
  colour: LiturgicalColour;
  /** Days from the first Sunday of Advent. */
  from: number;
  to: number;
}

const DAY_MS = 86_400_000;
const number = (iso: string) => Date.parse(iso) / DAY_MS;
/** 1 January 1970 was a Thursday. */
const weekday = (day: number) => (((day + 4) % 7) + 7) % 7;

/** Easter Day (the Gregorian calendar, by Meeus/Jones/Butcher). */
function easter(year: number): number {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1) / DAY_MS;
}

/** The day of Holy Week a date is, as the walk through it names them (`week-stops.ts`), or nothing in the rest of the year. */
export const holyWeekDay = (date: string): string | undefined =>
  ['palm-sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'easter'][number(date) - easter(Number(date.slice(0, 4))) + 7];

/** The first of the four Sundays before Christmas Day. */
function firstAdvent(year: number): number {
  const eve = number(`${year}-12-24`);
  return eve - weekday(eve) - 21;
}

export interface ChurchCircle {
  start: number;
  length: number;
  seasons: Season[];
}

/** The church year a date is in. */
export function circleOf(date: string): ChurchCircle {
  const day = number(date);
  const calendar = Number(date.slice(0, 4));
  const year = day >= firstAdvent(calendar) ? calendar : calendar - 1;
  const start = firstAdvent(year);
  const length = firstAdvent(year + 1) - start;
  const at = easter(year + 1) - start;
  const christmas = number(`${year}-12-24`) - start;
  const ends: [to: number, colour: LiturgicalColour, name?: SeasonName][] = [
    [christmas, 'violet', 'advent'],
    [christmas + 14, 'white', 'christmas'],
    [at - 46, 'green'],
    [at - 3, 'violet', 'lent'],
    [at - 2, 'white'],
    [at - 1, 'black'],
    [at + 49, 'white', 'easter'],
    [at + 56, 'red', 'pentecost'],
    [at + 63, 'white'],
    [length, 'green', 'trinity'],
  ];
  return { start, length, seasons: ends.map(([to, colour, name], i) => ({ name, colour, from: i ? ends[i - 1]![0] : 0, to })) };
}

/** Where on a circle a date is, from 0 to 1. */
export const turnOf = (date: string, { start, length }: ChurchCircle) => ((number(date) - start) % length) / length;

const WORDS: [RegExp, LiturgicalColour][] = [
  [/fiolett/i, 'violet'], [/hvit/i, 'white'], [/grønn/i, 'green'], [/rød/i, 'red'], [/sort/i, 'black'],
];

/** The colour the Norwegian text about a day begins with; «violet or red» is violet. */
export function colourIn(text: string): LiturgicalColour | undefined {
  const sentence = /[^.]*\bfarge\b[^.]*/i.exec(text)?.[0];
  if (!sentence) return undefined;
  const found = WORDS.map(([word, colour]) => ({ colour, at: sentence.search(word) })).filter((w) => w.at >= 0);
  return found.sort((a, b) => a.at - b.at)[0]?.colour;
}

export function seasonColour(date: string): LiturgicalColour {
  const circle = circleOf(date);
  const at = number(date) - circle.start;
  return circle.seasons.find((s) => at < s.to)!.colour;
}
