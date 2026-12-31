// References and the text of a manuscript in the browser, for the pages that have the
// books in `data-books` and what stands between chapter and verse in `data-marks`
// (src/lib/ref-data.ts). The server's own is views/markdown.tsx.

import { CONTENT_KINDS, contentRef } from './content-refs.js';
import { langParam, localeHref, readStrings } from './locale.js';
import { el } from './dom.js';
import { verseHash } from './verse-hash.js';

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
  /** What stands inside the brackets → the place, or null when it is not one passage of verses. */
  function readRef(inside) {
    const m = /^(.+?)\s+(\d+)[,:](\d+)(?:[-–](\d+))?$/.exec(inside.split('|')[0].split('@')[0].trim());
    const book = m && refBooks.find((b) => [b.written, b.abbr, b.name, b.slug].some((n) => plain(n) === plain(m[1])));
    if (!book) return null;
    const start = Number(m[3]);
    return { book, chapter: Number(m[2]), start, end: Math.max(start, Number(m[4]) || 0) };
  }
  function refLink(inside) {
    const [ref, label] = inside.split('|');
    const r = readRef(inside);
    const a = el('a', 'inline-ref', label || ref.split('@')[0]);
    a.href = localeHref(r ? `/${r.book.slug}/${r.chapter}${verseHash(r.start, r.end)}` : `/sok?q=${encodeURIComponent(ref.split('@')[0])}`);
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
    for (const quote of node.querySelectorAll('[data-quote]')) {
      textOf(readRef(quote.dataset.quote)).then((text) => (quote.querySelector('p').textContent = text)).catch(() => {});
    }
  }

  // Liten, avhengighetsfri markdown → DOM. Håndterer overskrifter, fet/kursiv,
  // lister, [ref:...] → lenke, og avsnitt. (Ingen innerHTML med brukertekst.)
  function renderMarkdown(text) {
    const frag = document.createDocumentFragment();
    const lines = String(text || '').split('\n');
    let list = null;
    const flushList = () => {
      if (list) frag.appendChild(list);
      list = null;
    };
    for (const raw of lines) {
      const line = raw.trimEnd();
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        flushList();
        const tag = 'h' + Math.min(6, h[1].length + 1);
        frag.appendChild(inlineInto(el(tag), h[2]));
        continue;
      }
      const li = line.match(/^[-*]\s+(.*)$/);
      if (li) {
        if (!list) list = el('ul');
        list.appendChild(inlineInto(el('li'), li[1]));
        continue;
      }
      flushList();
      if (line.trim() === '') continue;
      // A reference alone on its line is the verse itself.
      const alone = /^\[ref:([^\]]+)\]$/.exec(line.trim());
      if (alone && readRef(alone[1])?.start) {
        const quote = el('blockquote', 'ms-quote');
        quote.dataset.quote = alone[1];
        quote.append(el('p', 'mv-text'), refLink(alone[1]));
        frag.appendChild(quote);
        continue;
      }
      const content = contentRef(line);
      frag.appendChild(content ? contentCard(content) : inlineInto(el('p'), line));
    }
    flushList();
    return frag;
  }

  const contentLink = ({ kind, id, name }) => {
    const a = el('a', null, name);
    a.href = localeHref(CONTENT_KINDS[kind].path(id));
    return a;
  };
  /** Alone on its line it is a card that says what it is, as in views/markdown.tsx. */
  function contentCard(content) {
    const a = contentLink(content);
    a.className = 'ms-card';
    a.prepend(el('span', 'ms-card-kind', readStrings(document.body)(CONTENT_KINDS[content.kind].label)));
    return a;
  }

  // Inline-parsing: **fet**, *kursiv*, [ref:...]. Setter tekst trygt (textContent).
  function inlineInto(node, text) {
    const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[ref:([^\]]+)\]|(\[\w+:[^\]]+\])/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      if (m.index > last) node.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[1]) node.appendChild(el('strong', null, m[1]));
      else if (m[2]) node.appendChild(el('em', null, m[2]));
      else if (m[3]) node.appendChild(refLink(m[3]));
      else node.append(contentRef(m[4]) ? contentLink(contentRef(m[4])) : m[4]);
      last = re.lastIndex;
    }
    if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
    return node;
  }

  return { refBooks, placeLabel, placeHref, readRef, refLabel, refTag, textOf, fillQuotes, renderMarkdown };
}
