// The manuscript the reader is in the middle of (#581), for as long as this tab is open: the editor
// writes it down when the page is left, and writing-bar.js shows the way back on every other page.
//
// `{ slug, title, at, marks }`, and `put` when something is to be put in there.

import { contentTag } from './content-refs.js';

const KEY = 'bible-writing';

export function readWriting() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function writeWriting(writing) {
  try {
    if (writing) sessionStorage.setItem(KEY, JSON.stringify(writing));
    else sessionStorage.removeItem(KEY);
  } catch { /* No storage: the manuscript is in the list all the same. */ }
}

/** `put` as it stands in a manuscript. `texts` is refText(). */
export function tagOf(put, { refBooks, refTag, chapterTag }) {
  if (put.kind !== 'ref') return contentTag(put);
  const book = refBooks.find((b) => b.slug === put.slug);
  if (!book) return null;
  return put.start ? refTag(book, put.chapter, put.start, put.end) : chapterTag(book, put.chapter);
}
