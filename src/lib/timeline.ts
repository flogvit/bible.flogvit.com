// What the timelines have in common: the ids of the events, and the years of a period.

import type { TimelineEvent } from './bible.ts';
import type { Translator } from './i18n.ts';

/** Raised when the import keeps the timelines in another way. It is part of their hash, so they are read again. */
export const TIMELINE_IMPORT_RULES = 1;

/** The Bible's timeline, the world's, or that of a book. */
export type TimelineOwner = 'bible' | 'world' | number;

/**
 * The id of an event in the database. The timelines are written apart in free-bible
 * and use the same ids: «david-goliath» is on the Bible's and on that of 1 Samuel.
 * One table has them all, so there the id also says whose it is. The Bible's are as
 * they are written, for they are addresses: /tidslinje/united-kingdom#david-goliath.
 * An id that the same timeline has used before gets a number, so that no event takes
 * another's place.
 */
export function timelineEventId(id: string, owner: TimelineOwner, taken: Set<string>): string {
  const own = owner === 'bible' ? id : `${owner}.${id}`;
  let free = own;
  for (let n = 2; taken.has(free); n++) free = `${own}-${n}`;
  taken.add(free);
  return free;
}

/** The years a period spans, as the data writes them: «2091–1805 f.Kr.». */
export function periodYears(t: Translator, events: Pick<TimelineEvent, 'year'>[]): string {
  const years = events.map((e) => e.year).filter((y) => y !== null);
  if (!years.length) return t('tl.fromTheBeginning');
  const from = Math.min(...years);
  const to = Math.max(...years);
  const year = (y: number) => t(y < 0 ? 'tl.bc' : 'tl.ad', { year: Math.abs(y) });
  return from < 0 === to < 0 ? `${Math.abs(from)}–${year(to)}` : `${year(from)} – ${year(to)}`;
}
