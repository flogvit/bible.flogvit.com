// The pictures of the chapters where there are many of them: in the sheet a chapter
// is chosen from (studium.js) and in a book that is open on the front page
// (home.js). The numbers are in the page from the server. The pictures are put in
// when they are to be seen, so nobody fetches them for a list they never open.
//
// What is in a picture: chapter-lines.js. Where the drawings are, with their
// versions: `data-things` and `data-covers` in the page (views/chapter-picture.tsx).

import { el } from './dom.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (name, attributes) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};
const fileOf = (name) => document.querySelector(`[data-${name}]`).dataset[name];
const linesOf = async (book) => (await import('./chapter-lines.js')).default[book];

/** The picture of a chapter; the cover, where the cover is drawn from the chapter. */
function picture(line, book) {
  const own = line !== '';
  const art = svg('svg', { class: own ? 'art' : 'art is-cover', viewBox: own ? '0 0 72 72' : '0 0 120 120', 'aria-hidden': 'true' });
  if (!own) art.append(svg('use', { href: `${fileOf('covers')}#cover-${book}` }));
  for (const part of line.split(';').slice(0, -1)) {
    const [thing, x, y, width, height] = part.split(' ');
    art.append(svg('use', { href: `${fileOf('things')}#${thing}`, x, y, width, height }));
  }
  return art;
}

/** Gives the chapters of a book their pictures. `list` has one link to each, from chapter 1. */
export async function showPictures(list, book) {
  if (list.dataset.pictures === String(book)) return;
  list.dataset.pictures = book;
  // The room for them is made at once, so nothing moves when they come.
  list.classList.add('with-pictures', `book-${book}`);
  try {
    const lines = await linesOf(book);
    // Another book was chosen in the meantime.
    if (list.dataset.pictures !== String(book)) return;
    list.querySelectorAll('a').forEach((link, i) => link.replaceChildren(el('b', '', link.textContent), picture(lines[i], book)));
  } catch {
    // No connection: the numbers stand as they did, and the next time it is tried again.
    delete list.dataset.pictures;
    list.classList.remove('with-pictures');
  }
}

/** Puts the picture of a chapter in front of a cover that is there. The first chapter is the book, and has the cover alone. */
export async function putInFront(cover, book, chapter) {
  const line = chapter > 1 && (await linesOf(book))?.[chapter - 1];
  if (!line) return;
  const art = picture(line, book);
  art.classList.add('is-front');
  cover.classList.add('is-back');
  cover.after(art);
}
