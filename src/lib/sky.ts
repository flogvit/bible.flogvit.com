// The sky on the front page: which drawing and which light a date has
// (docs/claude/farge-og-omslag.md). On an ordinary day the light is the reader's
// own clock's (SKY_SCRIPT in views/sky.tsx); a day of the church year goes first.
// The answer is the same for every reader, so the page can be cached.

import type { ChurchDay } from './church-year.ts';

export interface SkyOnADay {
  /** The symbol in public/img/sky.svg, on a phone. */
  drawing: string;
  light: 'day' | 'night' | 'evening' | 'advent' | 'good-friday' | 'easter' | 'pentecost' | 'harvest';
  /** The star over the town, from Christmas Eve to Epiphany. */
  star: boolean;
  /** The light belongs to the day, and does not follow the clock. */
  fixed: boolean;
}

/** By the ids of `days`. */
export const SKY_DAYS: Record<string, Partial<SkyOnADay>> = {
  'advent-1': { light: 'advent' },
  'advent-2': { light: 'advent' },
  'advent-3': { light: 'advent' },
  'advent-4': { light: 'advent' },
  julaften: { light: 'night' },
  'kristi-aapenbaringsdag': { light: 'evening', drawing: 'sky-epiphany' },
  palmesoendag: { light: 'day', drawing: 'sky-palm' },
  langfredag: { light: 'good-friday', drawing: 'sky-good-friday' },
  paaskedag: { light: 'easter', drawing: 'sky-easter' },
  'andre-paaskedag': { light: 'easter', drawing: 'sky-easter' },
  pinsedag: { light: 'pentecost', drawing: 'sky-pentecost' },
  'andre-pinsedag': { light: 'pentecost', drawing: 'sky-pentecost' },
};

/** Harvest festival is not in `days`; it is the first Sunday in October. */
const isHarvest = (date: string) => /-10-0[1-7]$/.test(date) && new Date(`${date}T00:00:00Z`).getUTCDay() === 0;

export function skyOn(date: string, days: Pick<ChurchDay, 'date' | 'day'>[]): SkyOnADay {
  const [, monthDay] = /^\d{4}-(.*)$/.exec(date)!;
  const star = monthDay! >= '12-24' || monthDay! <= '01-06';
  const own =
    days.flatMap((d) => (d.date === date && d.day && SKY_DAYS[d.day.id]) || [])[0] ??
    (isHarvest(date) ? { light: 'harvest' as const, drawing: 'sky-harvest' } : undefined);
  return { drawing: star ? 'sky-star' : 'sky', light: 'day', star, ...own, fixed: own !== undefined };
}
