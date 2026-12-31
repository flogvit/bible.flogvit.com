// What a favourite is, for the pages that have a heart: the verse panel, My verses and
// the verse of the day.
//
// 'bible-favorites': [{ bookId, chapter, verse, verseEnd?, addedAt }]. `verseEnd` is there
// only for a passage (#564). The sync names a favourite by its first verse (sync.js), as it
// did before there were passages, so an app or a page from then keeps the field as it is.
// So there is one favourite for each first verse. No side effects on import.

/** A place is `{ bookId, chapter, start, end }`. */
const endOf = (f) => (f.verseEnd > f.verse ? f.verseEnd : f.verse);
const sameChapter = (f, p) => f.bookId === p.bookId && f.chapter === p.chapter;
const isAt = (f, p) => sameChapter(f, p) && f.verse === p.start && endOf(f) === p.end;

/** What makes the heart on the place full: itself, and for one verse also a passage it is in. */
const keeps = (f, p) => isAt(f, p) || (p.start === p.end && sameChapter(f, p) && f.verse <= p.start && p.start <= endOf(f));
export const isFavorite = (all, place) => (all ?? []).some((f) => keeps(f, place));

export const withFavorite = (all, place, now = Date.now()) => [
  ...(all ?? []).filter((f) => !(sameChapter(f, place) && f.verse === place.start)),
  { bookId: place.bookId, chapter: place.chapter, verse: place.start, ...(place.end > place.start && { verseEnd: place.end }), addedAt: now },
];
/** Without that very place. */
export const withoutFavorite = (all, place) => (all ?? []).filter((f) => !isAt(f, place));
/** One press on the heart: what made it full is taken away, or the place is kept. */
export const pressFavorite = (all, place) =>
  isFavorite(all, place) ? all.filter((f) => !keeps(f, place)) : withFavorite(all, place);

export const placeOfFavorite = (f) => ({ bookId: f.bookId, chapter: f.chapter, start: f.verse, end: endOf(f) });

export const HEART =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 7.500 2.700c0 5.600-7.500 10.200-7.500 10.200z"/></svg>';
