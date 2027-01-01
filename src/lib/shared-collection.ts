// A book, a series of sermons or Bible studies that somebody shares (#688): what was synced from their browser,
// with the text of each part as it is now. It is shown to others, so nothing of it is trusted.

import type { MessageKey } from './i18n.ts';
import { sharedContent, type SharedDevotional } from './shares.ts';
import { getSql } from './db.ts';
import { parseData } from './user-data.ts';

export const KINDS = ['book', 'series', 'study'] as const;
export type CollectionKind = (typeof KINDS)[number];
export interface SharedPart { title: string; content: string }
export interface SharedCollection { name: string; kind: CollectionKind; description: string; parts: SharedPart[] }

const MOST_PARTS = 500; // As collections.js.
const text = (value: unknown, most: number) => (typeof value === 'string' ? value.slice(0, most).trim() : '');

/** «Chapter 3 of 12» */
export const PART_NAME: Record<CollectionKind, MessageKey> = { book: 'co.bookPart', series: 'co.seriesPart', study: 'co.studyPart' };
export const KIND_NAME: Record<CollectionKind, MessageKey> = { book: 'co.book', series: 'co.series', study: 'co.study' };

/** The collection as others see it, with the manuscripts of its owner that are there and have a text. Null when there are none. */
export async function sharedCollection(userId: number, data: unknown): Promise<SharedCollection | null> {
  const { name, kind, description, parts } = (data ?? {}) as { [key in keyof SharedCollection]?: unknown };
  const ids = (Array.isArray(parts) ? parts : []).filter((id): id is string => typeof id === 'string').slice(0, MOST_PARTS);
  if (ids.length === 0) return null;
  const sql = getSql();
  const rows = (await sql`
    SELECT item_id, data FROM sync_items
    WHERE user_id = ${userId} AND data_type = 'devotionals' AND item_id IN ${sql(ids)} AND deleted = 0
  `) as { item_id: string; data: unknown }[];
  const byId = new Map(rows.map((row) => [String(row.item_id), parseData<SharedDevotional>(row.data)]));
  const written = ids.flatMap((id) => {
    const dev = byId.get(id);
    const content = dev ? sharedContent(dev) : '';
    return content.trim() ? [{ title: text(dev!.title, 255), content }] : [];
  });
  if (written.length === 0) return null;
  return {
    name: text(name, 200),
    kind: KINDS.find((k) => k === kind) ?? 'book',
    description: text(description, 2000),
    parts: written,
  };
}

/** All of it as one text, each part under its name: for the one who reviews it, and for the search. */
export const collectionAsText = ({ description, parts }: SharedCollection): string =>
  [description, ...parts.map(({ title, content }) => [title && `# ${title}`, content].filter(Boolean).join('\n\n'))].filter(Boolean).join('\n\n');
