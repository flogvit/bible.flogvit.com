// Finding something to put into a text (#581, #582): a passage, a story, a topic, a person, a word, or
// a manuscript of the reader's own. What is chosen is handed on as the text that stands for it.

import { CONTENT_KINDS, contentTag } from './content-refs.js';
import { el } from './dom.js';
import { langParam } from './locale.js';
import { placePicker } from './place-picker.js';
import { readJSON } from './store.js';

/** The manuscript itself, as it is written now. */
const written = (m) => ((m.versions ?? []).find((v) => !v.locked) ?? m.versions?.[0])?.content;

const VERSES = 'ref';
const MANUSCRIPTS = 'manuskript';
const WORDS = 'ord';
const FEW = 4;

/**
 * `texts` is refText(): it reads and writes references. `bible`: the edition the words of a verse are
 * looked for in; without it only names are found. `links`: a manuscript is put in as a way to it, and not as its text.
 */
export function insertContent(box, { t, texts: { readRef, readChapter, refTag, chapterTag, refBooks, refLabel, placeLabel }, bible, links, onInsert }) {
  const input = box.querySelector('input');
  const list = box.querySelector('[data-insert-hits]');
  const said = box.querySelector('[data-insert-said]');
  const chips = box.querySelector('[data-insert-kinds]');
  const place = box.querySelector('[data-insert-place]');
  let only = '';
  let asked = 0;
  let timer = 0;

  const row = ({ kind, title, line, text }) => {
    const li = el('li');
    const button = el('button', 'ins-hit');
    button.type = 'button';
    button.append(el('span', 'ins-kind', kind), el('strong', null, title));
    if (line) button.append(el('span', 'ins-line', line));
    button.addEventListener('click', () => {
      onInsert(text);
      input.value = '';
      paint([]);
      said.textContent = t('ins.isIn', { name: title });
    });
    li.append(button);
    return li;
  };
  const paint = (hits) => list.replaceChildren(...hits.map(row));

  /** What the query says itself, and what is only in this browser. */
  function here(q) {
    const at = q && only in { '': 1, [VERSES]: 1 } ? (readRef(q) ?? readChapter(q)) : null;
    const passage = at && (at.start ? { title: refLabel({ abbr: at.book.name }, at.chapter, at.start, at.end), text: refTag(at.book, at.chapter, at.start, at.end) } : { title: `${at.book.name} ${at.chapter}`, text: chapterTag(at.book, at.chapter) });
    const mine = only in { '': 1, [MANUSCRIPTS]: 1 } && (q || only)
      ? readJSON('bible-devotionals', [])
          .filter((m) => (links ? m.slug : written(m)) && (m.title || '').toLowerCase().includes(q.toLowerCase()))
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .slice(0, only ? 200 : 5)
          .map((m) => ({ kind: t('ins.manuscript'), title: m.title || t('is.untitled'), text: links ? contentTag({ kind: MANUSCRIPTS, id: m.slug, title: m.title || t('is.untitled') }) : written(m) }))
      : [];
    return { passage: passage ? [{ kind: t('ins.verses'), ...passage }] : [], mine };
  }

  const ask = async (address) => {
    const res = await fetch(address);
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };
  const named = async (q) => {
    if (only === VERSES || only === MANUSCRIPTS || (!only && q.length < 2 && !/^\d+$/.test(q))) return [];
    const { hits } = await ask(`/api/content?q=${encodeURIComponent(q)}${only && `&kind=${only}`}&${langParam()}`);
    return hits.map((h) =>
      h.plain // A word with an explanation and no page.
        ? { ...h, kind: t('ins.word'), text: `**${h.title}**: ${h.line}` }
        : { ...h, kind: t(CONTENT_KINDS[h.kind].label), text: contentTag(h) });
  };
  const verses = async (q) => {
    if (!bible || q.length < 3 || (only && only !== VERSES)) return [];
    const { results } = await ask(`/api/search?q=${encodeURIComponent(q)}&limit=${only ? 40 : FEW}&bible=${bible}`);
    return results.flatMap(({ book_id, chapter, verse, text }) => {
      const book = refBooks.find((b) => b.id === book_id);
      return book ? [{ kind: t('ins.verses'), title: refLabel({ abbr: book.name }, chapter, verse, verse), line: text, text: refTag(book, chapter, verse, verse) }] : [];
    });
  };

  async function search() {
    clearTimeout(timer);
    const q = input.value.trim();
    const nr = ++asked;
    said.textContent = '';
    const { passage, mine } = here(q);
    paint([...passage, ...mine]);
    if (!q && !only) return;
    try {
      // A passage is what is meant: its book and chapter are not words to look for.
      const [names, found] = await Promise.all([named(q), passage.length ? [] : verses(q)]);
      if (nr !== asked) return;
      const all = [...passage, ...mine, ...names, ...found];
      paint(all);
      if (q && all.length === 0) said.textContent = t('ins.none', { q });
      // The articles can be looked through; the words that are only explained are too many.
      if (!q && only === WORDS) said.textContent = t('ins.wordHint');
    } catch {
      if (nr === asked) said.textContent = t('op.noNet');
    }
  }
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(search, 250);
  });
  // The first one is taken, of what is written now.
  input.addEventListener('keydown', async (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    if (!input.value.trim()) return;
    await search();
    list.querySelector('button')?.click();
  });

  chips?.addEventListener('click', (e) => {
    const chip = e.target.closest('button');
    if (!chip) return;
    only = chip.value;
    for (const other of chips.children) other.setAttribute('aria-pressed', String(other === chip));
    place.hidden = only !== VERSES;
    search();
  });

  // Verses pressed one by one: they are put in together.
  if (place) {
    const chosen = box.querySelector('[data-insert-chosen]');
    const day = { chapters: [] };
    placePicker(place, {
      day, books: refBooks, t,
      onChange() {
        // One chapter at a time: another one begins anew.
        const last = day.chapters.at(-1);
        day.chapters = day.chapters.filter((p) => p.bookId === last.bookId && p.chapter === last.chapter);
        chosen.hidden = day.chapters.length === 0;
        if (last) chosen.textContent = t('ms.putChosen', { place: day.chapters.map(placeLabel).join('; ') });
      },
    });
    chosen.addEventListener('click', () => onInsert(day.chapters.map((p) => {
      const book = refBooks.find((b) => b.id === p.bookId);
      return p.start ? refTag(book, p.chapter, p.start, p.end) : chapterTag(book, p.chapter);
    }).join('\n\n')));
  }
}
