// «My verses» (#351): favourites, notes, topics and lists as one list of verses.
//
// Shared by the server (src/routes/pages/mine.tsx, from the synced copy) and
// user.js (from the browser's own copy), so the list is made in one place. Pure:
// no DOM, no storage, no network. The stored data keeps the shape it has.

import { esc } from './dom.js';
import { parseVerseListRef } from './verse-list.js';
import { verseHash } from './verse-hash.js';

/** What the pages show, and the address of each. */
export const MINE_VIEWS = { all: '/mine-vers', favorites: '/favoritter', notes: '/notater', topics: '/emner', lists: '/lister' };

/** Where a thing that is not a verse, but is marked with a topic, has its page. */
const ITEM_PATHS = {
  person: (id) => `/personer/${id}`,
  theme: (id) => `/temaer/${id}`,
  'number-symbolism': (id) => `/tall/${id}`,
  day: (id) => `/dager/${id}`,
  prophecy: (id) => `/profetier#${id}`,
  timeline: (id) => `/tidslinje#${id}`,
  readingplan: (id) => `/leseplan/${id}`,
};

const verseId = /^(\d+)-(\d+)-(\d+)$/;

/**
 * Every verse the reader has kept, once each, with all that is kept on it.
 * `books` is `[slug, id, name][]`. The last changed is first.
 */
export function collectMine({ favorites, notes, topics, verseLists }, books) {
  const bySlug = new Map(books.map(([slug, id]) => [slug, id]));
  const places = new Map();
  const at = (bookId, chapter, start, end = start) => {
    const key = `${bookId}-${chapter}-${start}-${end}`;
    if (!places.has(key)) places.set(key, { key, bookId, chapter, start, end, favorite: false, notes: [], topics: [], lists: [], at: 0 });
    return places.get(key);
  };
  const touch = (place, when) => (place.at = Math.max(place.at, Number(when) || 0));

  for (const f of favorites ?? []) {
    const place = at(f.bookId, f.chapter, f.verse);
    place.favorite = true;
    touch(place, f.addedAt);
  }
  for (const n of notes ?? []) {
    const place = at(n.bookId, n.chapter, n.verse);
    place.notes.push({ id: n.id, content: String(n.content ?? '') });
    touch(place, n.updatedAt);
  }

  const names = new Map((topics?.topics ?? []).map((x) => [x.id, x.name]));
  const items = [];
  const tagVerse = (bookId, chapter, verse, topicId) => {
    const place = at(bookId, chapter, verse);
    if (!place.topics.some((x) => x.id === topicId)) place.topics.push({ id: topicId, name: names.get(topicId) });
  };
  // `verseTopics` is the old shape, written beside `itemTopics`.
  for (const v of topics?.verseTopics ?? []) if (names.has(v.topicId)) tagVerse(v.bookId, v.chapter, v.verse, v.topicId);
  for (const i of topics?.itemTopics ?? []) {
    if (!names.has(i.topicId)) continue;
    const verse = i.itemType === 'verse' && verseId.exec(i.itemId);
    if (verse) tagVerse(Number(verse[1]), Number(verse[2]), Number(verse[3]), i.topicId);
    else if (ITEM_PATHS[i.itemType]) items.push({ type: i.itemType, id: String(i.itemId), topicId: i.topicId });
  }

  const lists = (verseLists ?? []).map((l) => {
    const unread = [];
    const keys = [];
    for (const ref of l.refs ?? []) {
      const p = parseVerseListRef(ref);
      const bookId = p && bySlug.get(p.slug);
      if (!bookId) {
        unread.push(ref);
        continue;
      }
      const place = at(bookId, p.chapter, p.start, p.end);
      place.lists.push({ id: l.id, name: l.name, ref });
      touch(place, l.updatedAt);
      keys.push(place.key);
    }
    return { id: l.id, name: l.name, keys, unread };
  });

  return {
    places: [...places.values()].sort((a, b) => b.at - a.at),
    items,
    topics: [...names].map(([id, name]) => ({ id, name })),
    lists,
  };
}

/** How many places each view has. */
export const countMine = ({ places }) => ({
  all: places.length,
  favorites: places.filter((p) => p.favorite).length,
  notes: places.filter((p) => p.notes.length).length,
  topics: places.filter((p) => p.topics.length).length,
  lists: places.filter((p) => p.lists.length).length,
});

/** The references whose text the list needs, one per place. */
export const refsOf = (places) =>
  places.map((p) => ({
    bookId: p.bookId,
    chapter: p.chapter,
    verses: Array.from({ length: Math.min(p.end - p.start + 1, 200) }, (_, i) => p.start + i),
  }));

/**
 * The list as HTML. `ctx`:
 *   t, href       translator, and the address with the language
 *   books, marks  `[slug, id, name][]`, and what stands between chapter and verse
 *   texts         Map of `book-chapter-verse` → text; a text that is missing is left out
 *   itemNames     `type:id` → name
 *   edit          false on the server: buttons that need JavaScript are not shown
 */
export function mineHtml(mine, { show, listId, query = '', byBible = false }, ctx) {
  const { t } = ctx;
  const book = new Map(ctx.books.map(([slug, id, name]) => [id, { slug, name }]));
  const textOf = (p) => {
    const parts = [];
    for (let v = p.start; v <= p.end; v++) parts.push(ctx.texts.get(`${p.bookId}-${p.chapter}-${v}`));
    return parts.filter(Boolean).join(' ');
  };
  const label = (p) =>
    `${book.get(p.bookId)?.name ?? ''} ${p.chapter}${ctx.marks[0]}${p.start}${p.end > p.start ? ctx.marks[1] + p.end : ''}`;

  const card = (p, { list } = {}) => {
    const b = book.get(p.bookId);
    const text = textOf(p);
    const under = [
      show === 'topics' && !query ? '' : p.topics.map((x) => x.name).join(', '),
      ((show === 'lists' && !query) || list) ? '' : [...new Set(p.lists.map((x) => x.name))].join(', '),
    ].filter(Boolean).join(' · ');
    return `<article class="mv-card" data-place="${esc(p.key)}">
<div class="mv-head"><a class="mv-ref" href="${esc(ctx.href(`/${b?.slug}/${p.chapter}${verseHash(p.start, p.end)}`))}">${esc(label(p))}</a>${
      p.favorite
        ? ctx.edit
          ? `<button type="button" class="mv-heart" data-mv-favorite aria-pressed="true" aria-label="${esc(t('rd.isFavorite'))}">${HEART}</button>`
          : `<span class="mv-heart" role="img" aria-label="${esc(t('rd.isFavorite'))}">${HEART}</span>`
        : ''
    }</div>
${text ? `<p class="mv-text">${esc(text)}</p>` : ''}${p.notes
      .map(
        (n) =>
          `<div class="mv-note" data-note="${esc(n.id)}"><p class="mv-note-text">${esc(n.content)}</p>${
            ctx.edit ? `<button type="button" class="fl-link" data-mv-edit>${esc(t('common.edit'))}</button>` : ''
          }</div>`,
      )
      .join('')}${under ? `<p class="mv-under">${esc(under)}</p>` : ''}${
      list && ctx.edit ? `<button type="button" class="fl-link" data-mv-unlist>${esc(t('my.removeFromList'))}</button>` : ''
    }
</article>`;
  };

  const inOrder = (places) =>
    byBible ? [...places].sort((a, b) => a.bookId - b.bookId || a.chapter - b.chapter || a.start - b.start) : places;
  const cards = (places, opts) => inOrder(places).map((p) => card(p, opts)).join('');
  const group = (heading, body) => `<section><h2 class="fl-section-title">${heading}</h2>${body}</section>`;
  const byKey = new Map(mine.places.map((p) => [p.key, p]));
  const inList = (l) => l.keys.map((k) => byKey.get(k));
  // An address we cannot read is shown as it is, so it can be taken out.
  const unread = (l) => l.unread.map((ref) => `<p class="mv-card mv-under">${esc(ref)}</p>`).join('');
  const nothing = (text) => `<p class="mv-empty" data-empty>${esc(text)}</p>`;

  const q = query.trim().toLowerCase();
  if (q) {
    const hits = mine.places.filter((p) =>
      [label(p), textOf(p), ...p.notes.map((n) => n.content), ...p.topics.map((x) => x.name), ...p.lists.map((x) => x.name)]
        .join(' ').toLowerCase().includes(q));
    return { count: t('fl.hits', { n: hits.length }), html: hits.length ? cards(hits) : nothing(t('my.none', { q: query.trim() })) };
  }

  const places = (n) => (n === 1 ? t('my.onePlace') : t('my.places', { n }));

  if (show === 'list') {
    const l = mine.lists.find((x) => x.id === listId);
    if (!l) return { count: '', html: nothing(t('u.noLists')) };
    const body = cards(inList(l), { list: true }) + unread(l);
    return { count: l.keys.length ? places(l.keys.length) : '', html: body || nothing(t('u.listEmpty')) };
  }

  if (show === 'lists') {
    const html = [...mine.lists]
      .sort((a, b) => String(a.name).localeCompare(String(b.name)))
      .map((l) =>
        group(
          `<a href="${esc(ctx.href(`/lister/${encodeURIComponent(l.id)}`))}">${esc(l.name)}</a>`,
          cards(inList(l)) + unread(l) || nothing(t('u.listEmpty')),
        ))
      .join('');
    const n = countMine(mine).lists;
    return { count: n ? places(n) : '', html: html || nothing(t('u.noLists')) };
  }

  if (show === 'topics') {
    const html = [...mine.topics]
      .sort((a, b) => String(a.name).localeCompare(String(b.name)))
      .map((topic) => {
        const marked = mine.places.filter((p) => p.topics.some((x) => x.id === topic.id));
        const others = mine.items.filter((i) => i.topicId === topic.id);
        if (!marked.length && !others.length) return '';
        const links = others
          .map((i) => `<a class="fl-chip" href="${esc(ctx.href(ITEM_PATHS[i.type](encodeURIComponent(i.id))))}">${esc(ctx.itemNames[`${i.type}:${i.id}`] ?? i.id)}</a>`)
          .join('');
        return group(esc(topic.name), (links ? `<p class="mv-items">${links}</p>` : '') + cards(marked));
      })
      .join('');
    const n = countMine(mine).topics;
    return { count: n ? places(n) : '', html: html || nothing(t('u.noTopics')) };
  }

  const shown = mine.places.filter((p) => (show === 'favorites' ? p.favorite : show === 'notes' ? p.notes.length : true));
  const empty = { favorites: 'u.favEmpty', notes: 'u.noNotes' }[show] ?? 'my.empty';
  return { count: shown.length ? places(shown.length) : '', html: shown.length ? cards(shown) : nothing(t(empty)) };
}

const HEART =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 7.500 2.700c0 5.600-7.500 10.200-7.500 10.200z"/></svg>';
