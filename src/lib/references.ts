// A cross reference is an address, and an address is the same in every language.
// Only the explanation is text. The references are made in bokmål and translated
// from there, so a language that is behind shows the rest without explanations
// instead of not at all (#438).

/** The language the references are made in: it has every one of them. */
export const REFERENCE_SOURCE = 'nb';

export interface ReferenceKey {
  from_book_id: number;
  from_chapter: number;
  from_verse: number;
  to_book_id: number;
  to_chapter: number;
  to_verse_start: number;
}

const key = (r: ReferenceKey) =>
  [r.from_book_id, r.from_chapter, r.from_verse, r.to_book_id, r.to_chapter, r.to_verse_start].join('-');

/** `own`, then the references of `source` that `own` lacks, without their explanation. */
export function withSourceReferences<T extends ReferenceKey & { description: string | null }>(own: T[], source: T[]): T[] {
  const have = new Set(own.map(key));
  return [...own, ...source.filter((r) => !have.has(key(r))).map((r) => ({ ...r, description: null }))];
}
