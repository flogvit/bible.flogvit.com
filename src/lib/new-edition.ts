/** The new edition of the Bible, in the language of this site. */
const NEW_EDITION = 'https://bible.flogvit.com/nb';

/** Pages whose address looks like a chapter («/tall/7»), but is not one. */
const NOT_BOOKS = ['tall', 'lesetekster', 'dager', 'temaer', 'personer', 'historier', 'manuskripter'];

/** The same chapter in the new edition, or its front page from anywhere else. */
export function newEditionUrl(pathname: string): string {
  const [, book, chapter] = pathname.match(/^\/([^/]+)\/(\d+)\/?$/) ?? [];
  if (!book || NOT_BOOKS.includes(book)) return NEW_EDITION;
  // URL encodes a bare «ø» and leaves «%C3%B8» as it is.
  return new URL(`${NEW_EDITION}/${book}/${chapter}`).href;
}
