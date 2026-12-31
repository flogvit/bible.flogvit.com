// Finding something to put into a text (#582): a passage, a story, a topic, a person, a word, or
// a manuscript of the reader's own. What is chosen is handed on as the text that stands for it.

import { CONTENT_KINDS, contentTag } from './content-refs.js';
import { el } from './dom.js';
import { langParam } from './locale.js';
import { readJSON } from './store.js';

/** The manuscript itself is put in, as it is written now. */
const written = (m) => ((m.versions ?? []).find((v) => !v.locked) ?? m.versions?.[0])?.content;

export function insertContent(box, { t, readRef, refTag, onInsert }) {
  const input = box.querySelector('input');
  const list = box.querySelector('[data-insert-hits]');
  const said = box.querySelector('[data-insert-said]');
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

  function here(q) {
    const place = readRef(q);
    const passage = place && refTag(place.book, place.chapter, place.start, place.end);
    const mine = readJSON('bible-devotionals', [])
      .filter((m) => written(m) && (m.title || '').toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 5)
      .map((m) => ({ kind: t('ins.manuscript'), title: m.title || t('is.untitled'), text: written(m) }));
    return [...(passage ? [{ kind: t('ins.verses'), title: q, text: passage }] : []), ...mine];
  }

  async function search() {
    const q = input.value.trim();
    const nr = ++asked;
    said.textContent = '';
    if (!q) return paint([]);
    const own = here(q);
    paint(own);
    if (q.length < 2 && !/^\d+$/.test(q)) return;
    try {
      const res = await fetch(`/api/content?q=${encodeURIComponent(q)}&${langParam()}`);
      if (!res.ok) throw new Error(String(res.status));
      const { hits } = await res.json();
      if (nr !== asked) return;
      const found = hits.map((h) =>
        h.kind === 'ord'
          ? { ...h, kind: t('ins.word'), text: `**${h.title}**: ${h.line}` }
          : { ...h, kind: t(CONTENT_KINDS[h.kind].label), text: contentTag(h) });
      paint([...own, ...found]);
      if (own.length + found.length === 0) said.textContent = t('ins.none', { q });
    } catch {
      if (nr === asked) said.textContent = t('op.noNet');
    }
  }
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(search, 250);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    clearTimeout(timer);
    search();
  });
}
