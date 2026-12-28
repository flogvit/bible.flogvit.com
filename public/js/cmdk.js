// CommandPalette — port av CommandPalette.tsx + CommandPaletteContext til
// vanilla (global øy). Åpnes med ⌘/Ctrl+K eller klikk på hurtigsøk-triggeren
// i headeren (som ellers faller tilbake til GET /sok uten JS).

import { langParam, localeHref, readStrings } from './locale.js';
import { el, esc } from './dom.js';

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
  { key: 'nav.stories', to: '/historier', group: 'menu.lookUp', k: 'B' },
  { key: 'pub.catalog', to: '/manuskripter/katalog', group: 'menu.lookUp' },
  { key: 'nav.prophecies', to: '/profetier', group: 'menu.lookUp', k: 'P' },
  { key: 'nav.parallels', to: '/paralleller', group: 'menu.lookUp', k: 'A' },
  { key: 'nav.persons', to: '/personer', group: 'menu.lookUp', k: 'O' },
  { key: 'nav.numbers', to: '/tall', group: 'menu.lookUp', k: 'Y' },
  { key: 'nav.timeline', to: '/tidslinje', group: 'menu.lookUp', k: 'T' },
  { key: 'fig.map', to: '/kart', group: 'menu.lookUp' },
  { key: 'nav.days', to: '/dager', group: 'menu.lookUp', k: 'D' },
  { key: 'nav.statistics', to: '/statistikk', group: 'menu.lookUp', k: 'I' },
  { key: 'nav.translations', to: '/oversettelser', group: 'menu.site' },
  { key: 'chrome.settings', to: '/innstillinger', hintKey: 'cmdk.accountSync' },
  { key: 'foot.offline', to: '/offline', hintKey: 'cmdk.downloadBible' },
  { key: 'foot.about', to: '/om', group: null },
  { key: 'foot.a11y', to: '/tilgjengelighet', group: null },
].map((p) => ({
  label: t(p.key),
  to: p.to,
  hint: p.hintKey ? t(p.hintKey) : p.group ? t(p.group) : undefined,
  key: p.k,
}));

/** What a hit is; a passage says it itself. */
const KINDS = { person: 's.person', story: 's.story', theme: 's.theme', greek: 's.greek', hebrew: 's.hebrew' };

let backdrop = null;
let input = null;
let list = null;
let results = [];
let selectedIdx = 0;
let hits = []; // what the query names: a passage, a person, a topic
let pending = null; // the answer the last query waits for
let hitTimer = null;
let hitFetchId = 0;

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
      <ul class="cmdk-results" role="listbox"></ul>
      <div class="cmdk-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> ${esc(t('cmdk.select'))}</span>
        <span><kbd>↵</kbd> ${esc(t('cmdk.open'))}</span>
        <span><kbd>Esc</kbd> ${esc(t('cmdk.close'))}</span>
      </div>
    </div>`;
  document.body.appendChild(backdrop);
  input = backdrop.querySelector('.cmdk-input');
  list = backdrop.querySelector('.cmdk-results');

  backdrop.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.cmdk-palette')) close();
  });
  input.addEventListener('input', onQuery);
  input.addEventListener('keydown', onKeyDown);
}

function open() {
  if (!backdrop) build();
  backdrop.style.display = 'flex';
  input.value = '';
  hits = [];
  render();
  setTimeout(() => input.focus(), 10);
}

function close() {
  if (backdrop) backdrop.style.display = 'none';
}

function isOpen() {
  return backdrop && backdrop.style.display !== 'none';
}

function computeResults() {
  const q = input.value.trim();
  const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q.toLowerCase())).slice(0, 20);
  if (!q) {
    results = pages;
  } else {
    // Enter opens the first row: what the query names, then the page it begins the name of, then the search.
    const begins = (p) => p.label.toLowerCase().startsWith(q.toLowerCase());
    results = [
      ...hits.map((h) => ({ label: h.title, line: h.line, to: h.url, hint: KINDS[h.kind] && t(KINDS[h.kind], { n: h.verses }) })),
      ...(q.length > 2 ? pages.filter(begins) : []),
      { label: t('cmdk.searchInText', { q }), to: `/sok?q=${encodeURIComponent(q)}`, search: true },
      ...pages.filter((p) => q.length <= 2 || !begins(p)),
    ];
  }
  selectedIdx = 0;
}

function render() {
  computeResults();
  if (results.length === 0) {
    list.textContent = '';
    const empty = document.createElement('li');
    empty.className = 'cmdk-empty';
    empty.textContent = t('cmdk.empty');
    list.appendChild(empty);
    return;
  }
  list.innerHTML = results
    .map(
      (r, i) => `
    <li role="option" aria-selected="${i === selectedIdx}" class="cmdk-row${i === selectedIdx ? ' selected' : ''}${r.search ? ' cmdk-search' : ''}" data-idx="${i}">
      <span class="cmdk-text"><span class="cmdk-label"></span>${r.line ? '<span class="cmdk-line"></span>' : ''}</span>
      ${r.hint ? '<span class="cmdk-hint"></span>' : ''}
    </li>`,
    )
    .join('');
  // Tekst settes via textContent (aldri innerHTML med brukertekst).
  list.querySelectorAll('.cmdk-row').forEach((row, i) => {
    row.querySelector('.cmdk-label').textContent = results[i].label;
    const hint = row.querySelector('.cmdk-hint');
    if (hint) hint.textContent = results[i].hint;
    // The key that opens the page: a phone has none (cmdk.css).
    if (hint && results[i].key) hint.append(el('span', 'cmdk-key', ` · ${results[i].key}`));
    const line = row.querySelector('.cmdk-line');
    if (line) line.textContent = results[i].line;
    row.addEventListener('mouseenter', () => setSelected(i));
    row.addEventListener('click', () => select(results[i]));
  });
}

function setSelected(i) {
  selectedIdx = i;
  list.querySelectorAll('.cmdk-row').forEach((row, j) => {
    row.classList.toggle('selected', j === i);
    row.setAttribute('aria-selected', String(j === i));
  });
}

function select(r) {
  if (r && r.to) location.href = localeHref(r.to);
  close();
}

function onQuery() {
  const q = input.value.trim();
  clearTimeout(hitTimer);
  const id = ++hitFetchId;
  hits = [];
  render();
  let done;
  pending = q ? new Promise((resolve) => (done = resolve)) : null;
  if (!q) return;
  hitTimer = setTimeout(async () => {
    try {
      const res = await fetch(`/api/search/top?q=${encodeURIComponent(q)}&${langParam()}`);
      const data = await res.json();
      if (id !== hitFetchId) return;
      hits = data.hits ?? [];
      render();
    } catch {
      // Offline: the pages and the search are still there.
    } finally {
      if (id === hitFetchId) pending = null;
      done();
    }
  }, 150);
}

/** Enter right after typing: a verse typed in full opens the verse, not the search, so wait for the answer. */
async function enter() {
  const q = input.value.trim();
  if (q && selectedIdx === 0 && pending) await pending;
  select(results[selectedIdx]);
}

function onKeyDown(e) {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    setSelected(Math.min(selectedIdx + 1, results.length - 1));
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setSelected(Math.max(selectedIdx - 1, 0));
  } else if (e.key === 'Enter') {
    e.preventDefault();
    enter();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    close();
  }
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
