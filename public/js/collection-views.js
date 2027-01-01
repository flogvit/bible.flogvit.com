// A collection on the pages of the reader's own manuscripts (#688): the list of its parts, and on a part
// which one it is, the way to the others, and on to the next. What others have shared
// is drawn the same by src/views/shared-collection.tsx.

import { collectionsWith, findCollection, partsOf } from './collections.js';
import { el } from './dom.js';
import { foldsAway } from './fold-away.js';
import { localeHref, readStrings } from './locale.js';

const t = readStrings(document.body);
const PART = { book: 'co.bookPart', series: 'co.seriesPart', study: 'co.studyPart' };
export const KIND = { book: 'co.book', series: 'co.series', study: 'co.study' };

export const nameOf = ({ title, name = title }) => name || t('is.untitled');
export const collectionPath = ({ id }, tail = '') => localeHref(`/manuskripter/samling/${encodeURIComponent(id)}${tail}`);

/** A manuscript that is in several says which one it is read in. */
export function partPath(collection, dev, tail = '') {
  const which = collectionsWith(dev.id).length > 1 ? `?samling=${encodeURIComponent(collection.id)}` : '';
  return localeHref(`/manuskripter/${dev.slug}${tail}`) + which;
}

/** The collection the page of a manuscript belongs to: the one in the address, or the one it is in. */
export function collectionHere(dev) {
  const asked = findCollection(new URLSearchParams(location.search).get('samling'));
  return asked?.parts.includes(dev.id) ? asked : collectionsWith(dev.id)[0];
}

/** `under(dev)`: a line below the name, or nothing. */
export function partList(collection, { now, under } = {}) {
  const list = el('ol', 'co-parts');
  list.append(...partsOf(collection).map((dev) => {
    const a = el('a', null, nameOf(dev));
    a.href = partPath(collection, dev);
    if (dev.id === now) a.setAttribute('aria-current', 'page');
    const line = under?.(dev);
    if (line) a.append(el('span', 'mv-under', line));
    const li = el('li');
    li.append(a);
    return li;
  }));
  return list;
}

/** `{ bar, nav }` for a manuscript in a collection: which one it is, and the one before and after. */
export function aroundPart(collection, dev) {
  const parts = partsOf(collection);
  const at = parts.findIndex(({ id }) => id === dev.id);
  const numbered = (i) => t(PART[collection.kind] ?? PART.book, { n: i + 1, of: parts.length });
  const bar = el('details', 'fl-bar');
  const summary = el('summary');
  summary.append(el('span', 'fl-bar-of', numbered(at)), ' ', el('span', 'fl-bar-now', nameOf(dev)));
  foldsAway(bar);
  bar.append(summary, partList(collection, { now: dev.id }));
  const nav = el('nav', 'fl-list fl-prevnext');
  nav.setAttribute('aria-label', t('co.contents'));
  for (const i of [at - 1, at + 1]) {
    if (!parts[i]) continue;
    const a = el('a', 'fl-row fl-link-row');
    a.href = partPath(collection, parts[i]);
    const text = el('span', 'fl-link-text');
    text.append(el('span', 'fl-row-line', numbered(i)), el('span', 'fl-row-name', nameOf(parts[i])));
    a.append(text);
    nav.append(a);
  }
  return { bar, nav };
}
