// The church year as one list (#346): the days of the year (`days`, in every
// language) and the lectionary (`reading_texts`, Norwegian only) say which days
// there are, and most days are in both.
//
// They are matched by NAME in the language of the lectionary, and the lectionary
// decides the date in every language: `days` has the day of prayer five days late
// and the Easter vigil on Easter Day.

import { PAGE_BOOK } from './covers.ts';
import {
  getAllDays,
  getReadingTextContentLanguages,
  getReadingTextsWithSlots,
  type DayData,
  type DayReference,
  type ReadingPart,
  type ReadingTextWithSlots,
} from './bible.ts';
import { colourIn, seasonColour, type LiturgicalColour } from './church-wheel.ts';
import type { SceneKind } from './story-pictures.ts';
import { keptPerLanguage } from './study-lists.ts';

export type DayChoice = 'feast' | 'jewish';

interface YearDay {
  id: string;
  name: string;
  category: string;
  description: string;
  references: DayReference[];
  /** What the text about the day says; without it the season decides. */
  colour?: LiturgicalColour;
  /** Every date we know, in order. */
  dates: string[];
}

export interface ChurchDay {
  date: string;
  name: string;
  /** The day has a page of its own; a plain Sunday has only its date. */
  day?: YearDay;
  readings: ReadingTextWithSlots[];
}

/** «Bots– og bønnedag» and «Olavsdagen / Olsok» as names that can be compared. */
const names = (name: string) =>
  name
    .replace(/\(.*?\)/g, '')
    .replace(/[–—]/g, '-')
    .toLowerCase()
    .split('/')
    .map((part) => part.replace(/\s+/g, ' ').trim());
const sameDay = (a: string, b: string) => names(a).some((part) => names(b).includes(part));

const DAY_MS = 86_400_000;
const daysBetween = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS;

function parsed(rows: { content: string }[]): DayData[] {
  return rows.flatMap((row) => {
    try {
      return [JSON.parse(row.content) as DayData];
    } catch {
      return [];
    }
  });
}

/** The days and the readings of every date we have, joined. */
const load = (language?: string) =>
  keptPerLanguage('church-year', async (lang) => {
    const [source] = await getReadingTextContentLanguages();
    const [days, readings, lectionary, inSource] = await Promise.all([
      getAllDays(lang).then(parsed),
      getReadingTextsWithSlots(lang),
      source ? getReadingTextsWithSlots(source) : [],
      source ? getAllDays(source).then(parsed) : [],
    ]);
    const sourceDay = new Map(inSource.map((d) => [d.id, d]));
    return [
      {
        readings,
        days: days.map((d): YearDay & { sourceName: string } => {
          const name = sourceDay.get(d.id)?.name ?? d.name;
          const read = d.category === 'jewish' ? [] : lectionary.filter((r) => sameDay(r.name, name)).map((r) => r.date);
          const own = Object.values(d.dates ?? {}).filter((date) => !read.some((r) => daysBetween(r, date) < 10));
          return {
            id: d.id,
            name: d.name,
            category: d.category,
            description: d.description,
            references: d.references ?? [],
            // The colours are named in the language of the lectionary.
            colour: colourIn(sourceDay.get(d.id)?.liturgicalContext ?? ''),
            dates: [...new Set([...read, ...own])].sort(),
            sourceName: name,
          };
        }),
      },
    ];
  }, language).then(([year]) => year!);

export const todayIso = () => new Date().toISOString().slice(0, 10);

const nextDate = (day: YearDay, today: string) => day.dates.find((date) => date >= today);

/** The day's names, once each: the source spells «Julenatt / Ottesang» with and without spaces. */
export function readingDayNames(texts: { name: string }[]): string {
  const seen = new Map<string, string>();
  for (const { name } of texts) {
    const key = name.replace(/\s+/g, '').toLowerCase();
    if (!seen.has(key)) seen.set(key, name.replace(/\s*\/\s*/g, ' / ').replace(/\s+/g, ' ').trim());
  }
  return [...seen.values()].join(' · ');
}

/**
 * Every coming church day, once: the next time each day of the year comes, and
 * the other days of the lectionary a year ahead.
 */
export async function comingChurchDays(today = todayIso(), lang?: string): Promise<ChurchDay[]> {
  const { days, readings } = await load(lang);
  const yearAhead = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
  const coming: ChurchDay[] = [];
  const taken = new Set<ReadingTextWithSlots>();

  for (const day of days) {
    const date = nextDate(day, today);
    if (!date) continue;
    const own = day.category === 'jewish' ? [] : readings.filter((r) => r.date === date && sameDay(r.name, day.sourceName));
    for (const r of own) taken.add(r);
    coming.push({ date, name: day.name, day, readings: own });
  }

  const seen = new Set<string>();
  const known = (name: string) => days.some((d) => d.category !== 'jewish' && sameDay(d.sourceName, name));
  for (const reading of readings) {
    if (reading.date < today || reading.date >= yearAhead || taken.has(reading)) continue;
    const key = names(reading.name).join('/');
    // A day of the year stands where it comes next, and not once more the year after.
    if (known(reading.name) || seen.has(key)) continue;
    seen.add(key);
    const same = coming.find((d) => d.date === reading.date && d.day?.category !== 'jewish');
    if (same) {
      same.readings.push(reading);
      same.name = readingDayNames([{ name: same.name }, reading]);
    } else {
      coming.push({ date: reading.date, name: readingDayNames([reading]), readings: [reading] });
    }
  }
  return coming.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** One day of the year the next time it comes, with all that is read that date. */
export async function churchDayById(id: string, today = todayIso(), lang?: string): Promise<ChurchDay | undefined> {
  const { days, readings } = await load(lang);
  const day = days.find((d) => d.id === id);
  if (!day) return undefined;
  const date = nextDate(day, today) ?? '';
  return { date, name: day.name, day, readings: day.category === 'jewish' ? [] : readings.filter((r) => r.date === date) };
}

/** For the apps, which join the two themselves: the days with the right dates, and which day each reading is. */
export async function churchYearForPacks(lang: string): Promise<{ days: Map<string, { dates: string[]; colour?: LiturgicalColour }>; dayOf(reading: string): string | undefined }> {
  const { days } = await load(lang);
  const own = days.filter((d) => d.category !== 'jewish');
  return { days: new Map(days.map((d) => [d.id, d])), dayOf: (reading) => own.find((d) => sameDay(d.sourceName, reading))?.id };
}

/** The liturgical colour of a church day; a Jewish festival has none. */
export const colourOf = ({ date, day }: Pick<ChurchDay, 'date' | 'day'>): LiturgicalColour | undefined =>
  day?.category === 'jewish' ? undefined : (day?.colour ?? seasonColour(date));

/** The book whose colour a day's picture has: the one with its liturgical colour, or for a Jewish festival the book it is from. */
const COLOUR_BOOK: Record<LiturgicalColour, number> = { violet: 36, white: 41, red: 62, green: 3, black: 66 };
const FESTIVAL_BOOK: Record<string, number> = { hanukkah: 27, pesach: 2, purim: 17, 'rosh-hashana': 1, shavuot: 8, sukkot: 16, 'yom-kippur': 3 };
export const dayBook = (entry: Pick<ChurchDay, 'date' | 'day'>): number => {
  const colour = colourOf(entry);
  return colour ? COLOUR_BOOK[colour] : (FESTIVAL_BOOK[entry.day?.id ?? ''] ?? PAGE_BOOK.churchYear);
};

/** The gospel that is read, or else the last of the texts. */
export function mainReading(readings: ChurchDay['readings']): ReadingPart | undefined {
  const parts = (readings[0]?.slots ?? []).flatMap((s) => s.options[0]?.parts ?? []).filter((p) => p.ranges.length > 0);
  return parts.findLast((p) => p.ranges[0]!.book_id >= 40 && p.ranges[0]!.book_id <= 43) ?? parts.at(-1);
}

/** Whose picture a day has: its own, or on a Sunday without a name that of the gospel. */
export function pictureOf({ day, readings }: { day?: { id: string }; readings: ChurchDay['readings'] }): { kind: SceneKind; id: string } {
  if (day) return { kind: 'days', id: day.id };
  const from = mainReading(readings)?.ranges[0];
  return { kind: 'readings', id: from ? `${from.book_id}.${from.chapter}.${from.verse_start}` : '' };
}

/** The day of the year a date of the lectionary is, if it is one. */
export async function churchDayOn(date: string): Promise<YearDay | undefined> {
  const { days } = await load();
  return days.find((d) => d.category !== 'jewish' && d.dates.includes(date));
}

/** Where a church day is read. */
export const churchDayPath = ({ date, day }: Pick<ChurchDay, 'date' | 'day'>) => (day ? `/dager/${day.id}` : `/lesetekster/${date}`);
