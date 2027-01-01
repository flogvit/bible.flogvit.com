// A reading plan somebody shares (#570): what was synced from their browser, with only what
// belongs in a plan and only places that are there. It is shown to others, so nothing of it is trusted.

import { getBookInfoById } from './books-data.ts';
import { getChapterVerseCount } from './verse-counts.ts';

export interface PlanPlace { bookId: number; chapter: number; start?: number; end?: number }
/** `title` and `prayer`: in a devotional series from us (#677). */
export interface PlanDay { day: number; chapters?: PlanPlace[]; title?: string; text?: string; prayer?: string }
export interface SharedPlan { name: string; description: string; readings: PlanDay[] }

const MOST_DAYS = 1500; // As own-plans.js.
const text = (value: unknown, most: number) => (typeof value === 'string' ? value.slice(0, most) : '');

function place(value: unknown): PlanPlace[] {
  const { bookId, chapter, start, end } = (value ?? {}) as PlanPlace;
  const verses = Number.isInteger(chapter) ? getChapterVerseCount(bookId, chapter) : 0;
  if (!verses) return [];
  if (!Number.isInteger(start) || start! < 1 || start! > verses) return [{ bookId, chapter }];
  return [{ bookId, chapter, start, end: Number.isInteger(end) ? Math.min(Math.max(end!, start!), verses) : start }];
}

/** The plan as others see it, or null when there is nothing to read in it. */
export function sharedPlan(data: unknown): SharedPlan | null {
  const plan = (data ?? {}) as Partial<SharedPlan>;
  if (!Array.isArray(plan.readings)) return null;
  const readings = plan.readings.slice(0, MOST_DAYS).map((raw, i) => {
    const day = (raw ?? {}) as PlanDay;
    const words = text(day.text, 50_000);
    return { day: i + 1, chapters: (Array.isArray(day.chapters) ? day.chapters : []).flatMap(place), ...(words.trim() && { text: words }) };
  });
  if (!readings.some((d) => d.chapters.length > 0 || d.text)) return null;
  return { name: text(plan.name, 200).trim(), description: text(plan.description, 2000).trim(), readings };
}

/** The plan in words, for the one who reviews it. */
export function planAsText({ description, readings }: SharedPlan): string {
  const days = readings.map((d) => {
    const places = (d.chapters ?? []).map((p) =>
      `${getBookInfoById(p.bookId)?.short_name} ${p.chapter}${p.start ? `:${p.start}${p.end! > p.start ? `-${p.end}` : ''}` : ''}`);
    return [`${d.day}. ${places.join(', ')}`, d.text].filter(Boolean).join('\n');
  });
  return [description, ...days].filter(Boolean).join('\n\n');
}
