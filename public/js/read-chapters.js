// Which chapters the reader has read, where the chapters of a book stand side by
// side: a book open on the front page (home.js) and the sheet a chapter is chosen
// from (studium.js). The reading map has a way of its own (user.js). It is the
// browser's own copy that is asked, so the page is the same for everybody.

import { heatLevel } from './reading-progress.js';
import { readJSON } from './store.js';

/** `list` has one link to each chapter of the book, from chapter 1. `t` is the strings of the page. */
export function markRead(list, book, t) {
  const all = readJSON('bible-reading-progress', {}) || {};
  list.querySelectorAll('a').forEach((link, i) => {
    const read = heatLevel(all[`${book}-${i + 1}`]) >= 1;
    link.classList.toggle('is-read', read);
    if (read) link.setAttribute('aria-label', t('map.chapterRead', { chapter: i + 1 }));
    else link.removeAttribute('aria-label');
  });
}

/** Again when the chapter on the page is read, when the sync has brought something, and when the reader comes back to the page as it was left. */
export function whenReadChanges(mark) {
  for (const event of ['bibel:chapter-read', 'bibel:sync-rebuilt']) document.addEventListener(event, mark);
  addEventListener('pageshow', (e) => e.persisted && mark());
}
