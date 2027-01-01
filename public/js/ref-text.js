// References and the text of a manuscript in the browser, for the pages that have the
// books in `data-books` and what stands between chapter and verse in `data-marks`
// (src/lib/ref-data.ts). The server's own is views/markdown.tsx.

import { CONTENT_KINDS, contentRef } from './content-refs.js';
import { linePieces, textParts } from './manuscript-text.js';
import { langParam, localeHref, readStrings } from './locale.js';
import { el } from './dom.js';
import { verseHash } from './verse-hash.js';
import { verseListRef } from './verse-list.js';

/** The text of verses, as a Map of `book-chapter-verse`. Asked once per verse on this page. */
export const verseTexts = new Map();
export async function readTexts(refs) {
  const missing = refs.filter((r) => r.verses.some((v) => !verseTexts.has(`${r.bookId}-${r.chapter}-${v}`)));
  if (missing.length > 0) {
    const res = await fetch(`/api/verses?${langParam()}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refs: missing }),
    });
    if (!res.ok) throw new Error(String(res.status));
    for (const r of missing) for (const v of r.verses) verseTexts.set(`${r.bookId}-${r.chapter}-${v}`, '');
    for (const { verse } of await res.json()) verseTexts.set(`${verse.book_id}-${verse.chapter}-${verse.verse}`, verse.text);
  }
  return verseTexts;
}

// ---- references in a manuscript: `[ref:Joh 3,16]`, or `[ref:Joh 3,16|John 3:16]` ----
// The reference is written the way the server's parser reads it (Norwegian); the
// label is what the reader sees when that is something else.
export const REF_TAG = /\[ref:([^\]]+)\]/g;
function pageData(root, name) {
  try {
    return JSON.parse(root?.dataset[name] ?? '[]');
  } catch {
    return [];
  }
}

export function refText(root) {
  const refBooks = pageData(root, 'books').map(([slug, id, name, abbr, written, chapters]) => ({ slug, id, name, abbr, written, chapters }));
  const [mark, dash] = pageData(root, 'marks');
  const plain = (s) => String(s).toLowerCase().replace(/[\s.]/g, '');
  const refLabel = (book, chapter, start, end) => `${book.abbr} ${chapter}${mark}${start}${end > start ? dash + end : ''}`;
  /** A place in a reading plan (own-plans.js): «John 13–14», «John 3:16–21». */
  const bookOf = (place) => refBooks.find((b) => b.id === place.bookId);
  function placeLabel({ chapter, to, start, end, ...place }) {
    const book = bookOf(place);
    if (start) return refLabel({ abbr: book.name }, chapter, start, end);
    return `${book.name} ${chapter}${to > chapter ? `–${to}` : ''}`;
  }
  const placeHref = (place) => localeHref(`/${bookOf(place).slug}/${place.chapter}${place.start ? verseHash(place.start, place.end) : ''}`);
  function refTag(book, chapter, start, end) {
    const ref = `${book.written} ${chapter},${start}${end > start ? `-${end}` : ''}`;
    const label = refLabel(book, chapter, start, end);
    return label.replace('–', '-') === ref ? `[ref:${ref}]` : `[ref:${ref}|${label}]`;
  }
  function chapterTag(book, chapter) {
    const [ref, label] = [`${book.written} ${chapter}`, `${book.name} ${chapter}`];
    return label === ref ? `[ref:${ref}]` : `[ref:${ref}|${label}]`;
  }
  /** What stands inside the brackets → the place, or null when it is not one passage of verses. */
  function readRef(inside) {
    const m = /^(.+?)\s+(\d+)[,:](\d+)(?:[-–](\d+))?$/.exec(inside.split('|')[0].split('@')[0].trim());
    const book = m && refBooks.find((b) => [b.written, b.abbr, b.name, b.slug].some((n) => plain(n) === plain(m[1])));
    if (!book) return null;
    const start = Number(m[3]);
    return { book, chapter: Number(m[2]), start, end: Math.max(start, Number(m[4]) || 0) };
  }
  /** A whole chapter: `John 3`. */
  function readChapter(inside) {
    const m = /^(.+?)\s+(\d+)$/.exec(inside.split('|')[0].trim());
    const book = m && refBooks.find((b) => [b.written, b.abbr, b.name, b.slug].some((n) => plain(n) === plain(m[1])));
    return book ? { book, chapter: Number(m[2]) } : null;
  }
  function refLink(inside) {
    const [ref, label] = inside.split('|');
    const r = readRef(inside);
    const whole = r ? null : readChapter(inside);
    const a = el('a', 'inline-ref', label || ref.split('@')[0]);
    a.href = localeHref(r ? `/${r.book.slug}/${r.chapter}${verseHash(r.start, r.end)}` : whole ? `/${whole.book.slug}/${whole.chapter}` : `/sok?q=${encodeURIComponent(ref.split('@')[0])}`);
    a.dataset.ref = ref.split('@')[0];
    return a;
  }
  async function textOf({ book, chapter, start, end }) {
    const verses = Array.from({ length: Math.min(end - start + 1, 200) }, (_, i) => start + i);
    const texts = await readTexts([{ bookId: book.id, chapter, verses }]);
    return verses.map((v) => texts.get(`${book.id}-${chapter}-${v}`)).filter(Boolean).join(' ');
  }
  /** Without a network the reference stands alone. */
  function fillQuotes(node) {
    for (const quote of node.dataset?.quote ? [node] : node.querySelectorAll('[data-quote]')) {
      textOf(readRef(quote.dataset.quote)).then((text) => (quote.querySelector('p').textContent = text)).catch(() => {});
    }
  }

  /**
   * The text as it becomes (manuscript-text.js): the same as views/markdown.tsx on the server. Never innerHTML.
   * Each part has `data-line`, the line of the text it begins on.
   */
  function renderMarkdown(text) {
    const frag = document.createDocumentFragment();
    for (const part of textParts(text)) {
      const node = partNode(part);
      node.dataset.line = part.line;
      frag.append(node);
    }
    return frag;
  }
  function partNode(part) {
    switch (part.kind) {
      case 'heading': return inlineInto(el(`h${Math.min(6, part.level + 1)}`), part.text);
      case 'list': {
        const list = el(part.start === null ? 'ul' : 'ol');
        if (part.start > 1) list.start = part.start;
        list.append(...part.items.map((item) => inlineInto(el('li'), item)));
        return list;
      }
      case 'quote': {
        const quote = el('blockquote', 'ms-said');
        quote.append(...part.lines.map((line) => inlineInto(el('p'), line)));
        return quote;
      }
      case 'picture': return picture(part);
      case 'content': return contentCard(part.content);
      case 'passage': {
        // Without a verse it is a whole chapter, and stays a reference.
        if (!readRef(part.inside)?.start) return inlineInto(el('p'), `[ref:${part.inside}]`);
        const quote = el('blockquote', 'ms-quote');
        quote.dataset.quote = part.inside;
        quote.append(el('p', 'mv-text'), refLink(part.inside));
        return quote;
      }
      default: return inlineInto(el('p'), part.text);
    }
  }

  function picture({ url, text }) {
    const figure = el('figure', 'ms-picture');
    const img = el('img');
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.alt = text;
    img.src = url;
    figure.append(img, ...(text ? [el('figcaption', null, text)] : []));
    return figure;
  }

  const slugOf = (id) => refBooks.find((b) => b.id === id)?.slug;
  const contentLink = ({ kind, id, name }) => {
    const a = el('a', null, name);
    const path = CONTENT_KINDS[kind].path(id, slugOf);
    if (path) a.href = localeHref(path);
    return a;
  };
  /** Alone on its line it is a card that says what it is, as in views/markdown.tsx. */
  function contentCard(content) {
    const a = contentLink(content);
    a.className = 'ms-card';
    a.prepend(el('span', 'ms-card-kind', readStrings(document.body)(CONTENT_KINDS[content.kind].label)));
    return a;
  }

  /** The words of a line, with what is bold, italic, a reference or a link. */
  function inlineInto(node, text) {
    for (const { kind, text: words, url } of linePieces(text)) {
      if (kind === 'plain') node.append(...refsIn(words));
      else if (kind === 'both') node.append(withIn(el('strong'), withIn(el('em'), ...refsIn(words))));
      else if (kind === 'link') {
        const a = el('a', null, words);
        a.href = url;
        a.rel = 'noopener noreferrer';
        node.append(a);
      } else node.append(withIn(el(kind === 'bold' ? 'strong' : 'em'), ...refsIn(words)));
    }
    return node;
  }
  const withIn = (node, ...inside) => { node.append(...inside); return node; };
  /** Text with references in brackets → text and links. */
  const refsIn = (text) => text.split(/(\[\w+:[^\]]+\])/).filter(Boolean).map((piece) => {
    const passage = /^\[ref:([^\]]+)\]$/.exec(piece);
    if (passage) return refLink(passage[1]);
    const content = contentRef(piece);
    return content ? contentLink(content) : piece;
  });

  /** `joh-3-16`, `joh-3-16-18`: the verses a text has put in, as a manuscript keeps them. */
  const versesIn = (content) => [...new Set([...content.matchAll(REF_TAG)].map((m) => readRef(m[1])).filter((r) => r?.start).map((r) =>
    r.end > r.start ? `${r.book.slug}-${r.chapter}-${r.start}-${r.end}` : verseListRef(r.book.slug, r.chapter, r.start)))];

  return { refBooks, versesIn, placeLabel, placeHref, readRef, readChapter, refLabel, refTag, chapterTag, partNode, textOf, fillQuotes, renderMarkdown };
}
