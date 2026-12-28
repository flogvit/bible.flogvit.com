// What the picture of each person is put together from (#409). A line in
// person-pictures.json is «look;back;head;front;verse», where the parts are ids
// in public/img/people.svg. Made by scripts/person-pictures.ts.

import pictures from './person-pictures.json' with { type: 'json' };
import { mostIn, PAGE_BOOK } from './covers.ts';

const PICTURES = pictures as Record<string, string>;

export interface Recipe {
  /** The classes of skin, hair, robe and cloth (people.css). */
  look: string;
  back: string[];
  head: string[];
  front: string[];
  verse: PictureVerse | null;
}
export type PictureVerse = [book: number, chapter: number, verse: number];

export function recipe(id: string): Recipe | null {
  const line = PICTURES[id];
  if (!line) return null;
  const [look, back, head, front, verse] = line.split(';') as [string, string, string, string, string];
  const list = (s: string) => s.split(' ').filter(Boolean);
  return { look, back: list(back), head: list(head), front: list(front), verse: verse ? (verse.split('.').map(Number) as PictureVerse) : null };
}

/** The verse a picture is drawn from: «On the drawing: 1 Sam 16:23». */
export const pictureVerse = (id: string): PictureVerse | null => recipe(id)?.verse ?? null;

/** The book that gives a person their colour: the one that names them most, else the one their picture or their life is from. */
export const personBook = (p: { id: string; references?: { bookId: number }[]; keyEvents?: { verses?: { bookId: number }[] }[] }): number =>
  mostIn((p.references ?? []).map((ref) => ref.bookId)) ?? pictureVerse(p.id)?.[0] ?? p.keyEvents?.[0]?.verses?.[0]?.bookId ?? PAGE_BOOK.persons;
