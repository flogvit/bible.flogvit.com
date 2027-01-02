// CommandPalette — port av CommandPalette.tsx + CommandPaletteContext til
// vanilla (global øy). Åpnes med ⌘/Ctrl+K eller klikk på hurtigsøk-triggeren
// i headeren (som ellers faller tilbake til GET /sok uten JS).

import { langParam, localeHref, readStrings } from './locale.js';
import { el, esc } from './dom.js';
import { clearable } from './clear-field.js';

const t = readStrings(document.body);

// Hele paletten var hardkodet norsk — 24 sidenavn, hintene, plassholderen og
// tomteksten — og den lastes på HVER side, altså norsk på alle åtte språk
// (samme hull som #33). Etikettene finnes allerede i ordboka som `nav.*`, så
// paletten gjenbruker dem framfor å innføre 24 nye nøkler; bare hintene og de
// palettspesifikke strengene er nye.
const PAGES = [
  { key: 'foot.home', to: '/', group: null },
  { key: 'nav.favorites', to: '/favoritter', group: 'nav.mine', k: 'F' },
  { key: 'nav.topicsMine', to: '/emner', group: 'nav.mine', k: 'E' },
  { key: 'nav.notes', to: '/notater', group: 'nav.mine', k: 'N' },
  { key: 'nav.verseLists', to: '/lister', group: 'nav.mine', k: 'V' },
  { key: 'nav.readingPlan', to: '/leseplan', group: 'nav.mine', k: 'L' },
  { key: 'nav.manuscripts', to: '/manuskripter', group: 'nav.mine', k: 'M' },
  { key: 'cmdk.newManuscript', to: '/manuskripter/ny', group: 'nav.manuscripts' },
  { key: 'nav.themes', to: '/temaer', group: 'menu.lookUp', k: 'C' },
  { key: 'rd.keyWords', to: '/viktige-ord', group: 'menu.lookUp', langs: ['nb', 'nn'] },
  { key: 'conf.name', to: '/bekjennelser', group: 'menu.lookUp', langs: ['en', 'nb', 'nn'] },
  { key: 'nav.stories', to: '/historier', group: 'menu.lookUp', k: 'B' },
  { key: 'pub.catalog', to: '/manuskripter/katalog', group: 'menu.lookUp' },
  { key: 'op.catalog', to: '/manuskripter/katalog/leseplaner', group: 'menu.lookUp' },
  { key: 'nav.prophecies', to: '/profetier', group: 'menu.lookUp', k: 'P' },
  { key: 'nav.parallels', to: '/paralleller', group: 'menu.lookUp', k: 'A' },
  { key: 'nav.persons', to: '/personer', group: 'menu.lookUp', k: 'O' },
  { key: 'nav.numbers', to: '/tall', group: 'menu.lookUp', k: 'Y' },
  { key: 'nav.timeline', to: '/tidslinje', group: 'menu.lookUp', k: 'T' },
  { key: 'fig.map', to: '/kart', group: 'menu.lookUp' },
  { key: 'inside.title', to: '/rom-for-rom', group: 'menu.lookUp' },
  { key: 'jeru.title', to: '/jerusalem', group: 'menu.lookUp' },
  { key: 'road.title', to: '/boka-til-deg', group: 'menu.lookUp' },
  { key: 'nav.days', to: '/dager', group: 'menu.lookUp', k: 'D' },
  { key: 'nav.statistics', to: '/statistikk', group: 'menu.lookUp', k: 'I' },
  { key: 'nav.translations', to: '/oversettelser', group: 'menu.site' },
  { key: 'chrome.settings', to: '/innstillinger', hintKey: 'cmdk.accountSync' },
  { key: 'foot.offline', to: '/offline', hintKey: 'cmdk.downloadBible' },
  { key: 'foot.about', to: '/om', group: null },
  { key: 'foot.a11y', to: '/tilgjengelighet', group: null },
].filter((p) => !p.langs || p.langs.includes(document.documentElement.lang)).map((p) => ({
  label: t(p.key),
  to: p.to,
  hint: p.hintKey ? t(p.hintKey) : p.group ? t(p.group) : undefined,
  key: p.k,
}));

/** What a hit is; a passage says it itself. */
const KINDS = { person: 's.person', story: 's.story', theme: 's.theme', word: 'ins.word', confession: 'conf.name', greek: 's.greek', hebrew: 's.hebrew' };

let backdrop = null;
let input = null;
let palette = null; // the quick search in the backdrop
let showClear = null;

function build() {
  backdrop = document.createElement('div');
  backdrop.className = 'cmdk-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', t('cmdk.aria'));
  backdrop.style.display = 'none';
  backdrop.innerHTML = `
    <div class="cmdk-palette">
      <div class="cmdk-input-row">
        <svg class="cmdk-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
        </svg>
        <input type="text" class="cmdk-input" placeholder="${esc(t('cmdk.placeholder'))}" aria-label="${esc(t('cmdk.aria'))}" autocomplete="off" />
        <kbd class="cmdk-kbd-esc">Esc</kbd>
      </div>
      <ul class="cmdk-results" role="listbox" aria-label="${esc(t('cmdk.aria'))}"></ul>
      <div class="cmdk-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> ${esc(t('cmdk.select'))}</span>
        <span><kbd>↵</kbd> ${esc(t('cmdk.open'))}</span>
        <span><kbd>Esc</kbd> <span data-esc></span></span>
      </div>
    </div>`;
  document.body.appendChild(backdrop);
  input = backdrop.querySelector('.cmdk-input');
  showClear = clearable(input, t('s.clear'));
  palette = quickSearch(input, backdrop.querySelector('.cmdk-results'), { onLeave: close });

  backdrop.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.cmdk-palette')) close();
  });
  input.addEventListener('input', sayEsc);
}

/** Esc empties the field first, and then closes. */
function sayEsc() {
  backdrop.querySelector('[data-esc]').textContent = t(input.value ? 'cmdk.clear' : 'cmdk.close');
}

function open() {
  if (!backdrop) build();
  backdrop.style.display = 'flex';
  input.value = '';
  showClear();
  sayEsc();
  palette.reset();
  setTimeout(() => input.focus(), 10);
}

function close() {
  if (backdrop) backdrop.style.display = 'none';
}

function isOpen() {
  return backdrop && backdrop.style.display !== 'none';
}

/**
 * What a query names, while it is typed: the passage, the person, the page. Used by
 * the quick search and by the search field on a page. With `form` nothing is chosen
 * until the reader does it, so Enter searches as the form does, and the list is
 * there only while there is a query.
 */
function quickSearch(input, list, { form, onLeave }) {
  const first = form ? -1 : 0;
  let results = [];
  let selected = first;
  let hits = []; // a passage, a person, a topic
  let pending = null; // the answer the last query waits for
  let timer = null;
  let asked = 0;

  function computeResults() {
    const q = input.value.trim();
    const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q.toLowerCase())).slice(0, 20);
    selected = first;
    if (!q) return form ? [] : pages;
    // Enter opens the first row: what the query names, then the page it begins the name of, then the search.
    const begins = (p) => p.label.toLowerCase().startsWith(q.toLowerCase());
    return [
      ...hits.map((h) => ({ label: h.title, line: h.line, to: h.url, hint: KINDS[h.kind] && t(KINDS[h.kind], { n: h.verses }) })),
      ...(q.length > 2 ? pages.filter(begins) : []),
      { label: t('cmdk.searchInText', { q }), to: `/sok?q=${encodeURIComponent(q)}`, search: true },
      ...pages.filter((p) => q.length <= 2 || !begins(p)),
    ];
  }

  function render() {
    results = computeResults();
    if (form) show(results.length > 0);
    if (results.length === 0) {
      list.replaceChildren(...(form ? [] : [el('li', 'cmdk-empty', t('cmdk.empty'))]));
      return;
    }
    // Text goes in as textContent, never as HTML: some of it is the reader's.
    list.replaceChildren(...results.map((r, i) => {
      const row = el('li', `cmdk-row${r.search ? ' cmdk-search' : ''}`);
      row.id = `${list.id || 'cmdk'}-${i}`;
      row.setAttribute('role', 'option');
      const text = el('span', 'cmdk-text');
      text.append(el('span', 'cmdk-label', r.label));
      if (r.line) text.append(el('span', 'cmdk-line', r.line));
      row.append(text);
      if (r.hint) {
        const hint = el('span', 'cmdk-hint', r.hint);
        // The key that opens the page: a phone has none (cmdk.css).
        if (r.key) hint.append(el('span', 'cmdk-key', ` · ${r.key}`));
        row.append(hint);
      }
      // A pointer that rests where the list opens has chosen nothing.
      if (!form) row.addEventListener('mouseenter', () => setSelected(i));
      row.addEventListener('click', () => select(r));
      return row;
    }));
    setSelected(selected);
  }

  function setSelected(i) {
    selected = i;
    [...list.children].forEach((row, j) => {
      row.classList.toggle('selected', j === i);
      row.setAttribute('aria-selected', String(j === i));
    });
    if (i < 0) input.removeAttribute('aria-activedescendant');
    else {
      input.setAttribute('aria-activedescendant', list.children[i].id);
      list.children[i].scrollIntoView({ block: 'nearest' });
    }
  }

  function show(open) {
    list.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
  }

  function select(r) {
    if (form && r?.search) form.requestSubmit(); // The form knows which edition is searched.
    else if (r?.to) location.href = localeHref(r.to);
    onLeave();
  }

  function onQuery() {
    const q = input.value.trim();
    clearTimeout(timer);
    const id = ++asked;
    if (!q) hits = [];
    render();
    pending = null;
    if (!q) return;
    let done;
    pending = new Promise((resolve) => (done = resolve));
    timer = setTimeout(async () => {
      let found = [];
      try {
        const res = await fetch(`/api/search/top?q=${encodeURIComponent(q)}&${langParam()}`);
        found = (await res.json()).hits ?? [];
      } catch {
        // Offline: the pages and the search are still there.
      }
      if (id === asked) {
        pending = null;
        hits = found;
        // The reader may have gone on, or stands on a row already.
        if (!form || (!list.hidden && selected < 0)) render();
      }
      done();
    }, 150);
  }

  /** Enter right after typing: a verse typed in full opens the verse, not the search, so wait for the answer. */
  async function enter() {
    if (input.value.trim() && selected === 0 && pending) await pending;
    select(results[selected]);
  }

  input.addEventListener('input', onQuery);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (list.hidden || !results.length) return;
      e.preventDefault();
      setSelected(e.key === 'ArrowDown' ? Math.min(selected + 1, results.length - 1) : Math.max(selected - 1, first));
    } else if (e.key === 'Enter') {
      if (form && (list.hidden || selected < 0)) return;
      e.preventDefault();
      enter();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onLeave();
    }
  });
  return { reset() { hits = []; asked++; clearTimeout(timer); render(); }, hide: () => show(false) };
}

// The × in the search fields of the page.
for (const field of document.querySelectorAll('.sr-input, .rd-search input')) clearable(field, t('s.clear'));

// The field that searches the whole Bible answers while the reader types (#504).
// Over a list it is the list that answers (felles.js).
for (const form of document.querySelectorAll('form.sr-form:not([data-list-search])')) {
  const field = form.querySelector('.sr-input');
  const list = el('ul', 'cmdk-results field-hits');
  list.id = 'field-hits';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', t('cmdk.aria'));
  form.append(list);
  for (const [name, value] of Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': list.id, 'aria-expanded': 'false' })) field.setAttribute(name, value);
  const { hide } = quickSearch(field, list, { form, onLeave: () => hide() });
  // The field keeps the focus while a row is pressed.
  list.addEventListener('mousedown', (e) => e.preventDefault());
  form.addEventListener('focusout', (e) => { if (!form.contains(e.relatedTarget)) hide(); });
  form.addEventListener('submit', hide);
}

// Triggere: header-knappen (ellers GET /sok-fallback) + ⌘/Ctrl+K.
for (const trigger of document.querySelectorAll('#cmdk-trigger, [data-cmdk-open]')) {
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    open();
  });
}

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (isOpen()) close();
    else open();
  }
});
