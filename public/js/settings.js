// The settings page (src/routes/pages/settings.tsx, docs/claude/innstillinger.md).
// The browser has the choices (`bible-settings`, and `fv-prefs` for the theme and
// the edition); the server rendered the page as it is before any choice. A choice
// is stored first, and then everything on the page is painted from what is stored.

import { readStrings, intlLocale, langParam } from './locale.js';
import { el, WIDE } from './dom.js';
import { readJSON, settingOn, writeJSON } from './store.js';
import { markSaved } from './saved-fields.js';
import { chooseEdition, chooseLanguage, chosenEdition, LANG_PREF } from './edition-pref.js';
import { readPrefs } from './prefs.js';
import { commentaryOn } from './commentary-render.js';
import { play } from './live.js';

const t = readStrings(document.body);
const SETTINGS = 'bible-settings';
const root = document.querySelector('[data-settings]');
const fields = [...root.querySelectorAll('[data-setting]')];
const standardEdition = root.dataset.standardEdition;
const settings = () => readJSON(SETTINGS, {}) || {};
const wide = window.matchMedia(WIDE);

// ── What is stored, and what a field shows ─────────────────────────

/** What a field is before the reader has chosen: what the server rendered. */
const standards = new Map();
for (const f of fields) {
  if (f.type === 'checkbox') standards.set(f.dataset.setting, f.defaultChecked);
  else if (f.type !== 'radio') standards.set(f.dataset.setting, '');
  else if (f.defaultChecked) standards.set(f.dataset.setting, f.value);
}
standards.set('layoutMode', 'normal');

const getPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
function setPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  let o = obj;
  for (const k of keys) {
    if (typeof o[k] !== 'object' || o[k] === null) o[k] = {};
    o = o[k];
  }
  o[last] = value;
}

/** What applies for a setting: what the reader chose, or else the standard. */
function applies(name, s) {
  if (name === 'bible') return chosenEdition();
  if (name.startsWith('commentaries.')) return commentaryOn(s, name.slice('commentaries.'.length));
  const standard = standards.get(name);
  if (standard === true) return settingOn(s, name);
  if (standard === false) return getPath(s, name) === true;
  return getPath(s, name) ?? standard;
}

function store(change) {
  const s = settings();
  change(s);
  writeJSON(SETTINGS, s);
}

// ── Painting ───────────────────────────────────────────────────────

const list = (names) => new Intl.ListFormat(intlLocale(), { type: 'conjunction' }).format(names);

function paintGroups() {
  for (const group of root.querySelectorAll('[data-group]')) {
    const all = [...group.querySelectorAll('[data-setting]')];
    const off = all.filter((f) => !f.checked).map((f) => f.closest('label').textContent.trim());
    const switches = group.dataset.group === 'verse';
    const names = off.length > 3 ? [...off.slice(0, 2), t('set.more', { n: off.length - 2 })] : off;
    group.querySelector('[data-group-line]').textContent =
      off.length === 0 ? t(switches ? 'set.allOn' : 'set.allShown')
      : off.length === all.length ? t('set.allOff')
      : t(switches ? 'set.off' : 'set.hidden', { list: list(names) });
  }
}

/** Which editions the list on the chapter page has (settings.hiddenBibles, #14). */
function paintShownEditions(s) {
  const inUse = chosenEdition() || standardEdition;
  const hidden = new Set(s.hiddenBibles || []);
  const rows = [...root.querySelectorAll('[data-shown-language]')];
  let shown = 0;
  let total = 0;
  for (const row of rows) {
    const editions = [...row.querySelectorAll('[data-edition-shown]')];
    for (const f of editions) {
      const id = f.dataset.editionShown;
      f.checked = id === inUse || !hidden.has(id);
      f.disabled = id === inUse;
      f.closest('label')?.toggleAttribute('data-in-use', f.disabled);
      if (f.disabled) f.title = t('is.activeCantHide');
      else f.removeAttribute('title');
    }
    const on = editions.filter((f) => f.checked).length;
    const all = row.querySelector('[data-language-shown]');
    all.checked = on > 0;
    all.disabled = editions.every((f) => f.disabled);
    const count = row.querySelector('[data-count]');
    if (count) count.textContent = t('set.of', { n: on, total: editions.length });
    shown += on;
    total += editions.length;
  }
  root.querySelector('[data-editions-line]').textContent =
    shown === total ? t('set.allEditions', { n: total, languages: rows.length }) : t('set.someEditions', { n: shown, total });
}

const row = (id) => sheet.querySelector(`[data-edition="${CSS.escape(id)}"]`);

/** The two verses of the sample in an edition; `book` when it must be the same one as the text above it. */
async function sampleOf(id, book) {
  const verse = id && row(id)?.querySelector('.set-verse');
  if (verse && (!book || verse.dataset.book === book)) {
    return { book: verse.dataset.book, texts: [verse.dataset.first, verse.dataset.second], lang: verse.lang };
  }
  if (id.startsWith('user:')) {
    const [{ getUserBibles }, { ownChapter }] = await Promise.all([import('./offline-db.js'), import('./own-chapter.js')]);
    const bible = (await getUserBibles()).find((b) => b.id === id);
    if (!bible) return null;
    for (const b of book ? [book] : ['43', '1']) {
      const stored = await ownChapter(Number(b), 1, bible);
      const texts = numbersIn(b).map((n) => stored?.verses.find((v) => v.verse === n)?.text);
      if (texts.every(Boolean)) return { book: b, texts, lang: '' };
    }
    return null;
  }
  if (book !== '1') return null;
  // Genesis under an edition that has no New Testament: rare, so it is not in the page.
  const res = await fetch(`/api/verses?${langParam()}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refs: [{ bookId: 1, chapter: 1, verses: numbersIn(book) }], ...(id !== 'original' && { bible: id }) }),
  });
  if (!res.ok) return null;
  const verses = await res.json();
  if (verses.length < 2) return null;
  return { book, texts: verses.map((v) => (id === 'original' ? v.originalText : v.verse.text)), lang: id === 'original' ? 'he' : verse?.lang || '' };
}
const sample = (book) => root.querySelector(`[data-sample="${book}"]`);
const numbersIn = (book) => [...sample(book).querySelectorAll('.set-number')].map((n) => Number(n.textContent));

let sampleTurn = 0;
/** Which book the sample shows; the page beside the choices opens the same one. */
let sampleBook = '43';
async function paintSample(s) {
  const turn = ++sampleTurn;
  const main = await sampleOf(chosenEdition() || standardEdition).catch(() => null);
  const under = main && s.secondaryBible ? await sampleOf(s.secondaryBible, main.book).catch(() => null) : null;
  if (turn !== sampleTurn || !main) return;
  sampleBook = main.book;
  for (const box of root.querySelectorAll('[data-sample]')) {
    box.hidden = box.dataset.sample !== main.book;
    box.toggleAttribute('data-no-numbers', !applies('showVerseNumbers', s));
    box.toggleAttribute('data-flow', applies('flowingText', s));
  }
  sample(main.book).querySelectorAll('[data-sample-verse]').forEach((p, i) => {
    const text = p.querySelector('[data-text]');
    text.textContent = main.texts[i];
    text.lang = main.lang;
    const below = p.querySelector('[data-under]');
    below.hidden = !under;
    below.textContent = under ? under.texts[i] : '';
    below.lang = under ? under.lang : '';
  });
}

const theme = () => document.documentElement.dataset.fvTheme ?? 'system';

/** What the reader had before «Put everything back». */
let before = null;
function paintReset(s) {
  const changed =
    theme() !== 'system' || (s.hiddenBibles || []).length > 0 || [...standards].some(([name, standard]) => applies(name, s) !== standard);
  root.querySelector('[data-reset]').hidden = !changed;
  root.querySelector('[data-undo]').hidden = changed || !before;
}

/** Resolves when the sample has its text, and it is known which book it shows. */
function paint() {
  const s = settings();
  for (const f of fields) {
    const value = applies(f.dataset.setting, s);
    if (f.type === 'checkbox') f.checked = value;
    else if (f.type === 'radio') f.checked = f.value === value;
    else {
      f.value = value;
      // A numbering or an edition that is no longer offered.
      if (f.selectedIndex < 0) f.value = standards.get(f.dataset.setting);
    }
  }
  for (const name of root.querySelectorAll('[data-chosen]')) {
    const setting = name.dataset.chosen;
    const id = applies(setting, s);
    const button = (id && row(id)) || sheet.querySelector(`[data-only="${setting}"] [data-edition=""]`);
    name.textContent = button.dataset.name;
  }
  for (const line of root.querySelectorAll('[data-explains]')) line.hidden = line.dataset.explains !== applies('readTracking', s);
  paintGroups();
  paintShownEditions(s);
  paintSheet(s);
  paintReset(s);
  // What a field shows is what is stored (#381).
  markSaved(root.querySelectorAll('[data-setting], [data-site-language], [data-edition-shown], [data-language-shown]'));
  return paintSample(s);
}

/** What a choice changes on this page itself. */
function takeEffect(s) {
  document.dispatchEvent(new CustomEvent('bibel:font-size', { detail: applies('fontSize', s) }));
  if (applies('liveDrawings', s)) delete document.documentElement.dataset.motion;
  else document.documentElement.dataset.motion = 'off';
}

// ── The sheets ─────────────────────────────────────────────────────

const sheet = document.getElementById('set-edition');
const editionsSheet = document.getElementById('set-editions');
const search = sheet.querySelector('[data-edition-search]');
let language = '';

function paintSheet(s) {
  const id = sheet.dataset.for ? applies(sheet.dataset.for, s) : '';
  for (const b of sheet.querySelectorAll('[data-edition]')) b.setAttribute('aria-pressed', String(b.dataset.edition === id));
}

/** The languages one at a time, or what the search finds in all of them. */
function paintSheetList() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let hits = 0;
  for (const li of sheet.querySelectorAll('[data-search]')) {
    const other = li.dataset.only && li.dataset.only !== sheet.dataset.for;
    // Ours stand both first and in their language; a search shows them once.
    li.hidden = other || !words.every((w) => li.dataset.search.includes(w)) || (words.length > 0 && 'again' in li.dataset);
    if (!li.hidden) hits++;
  }
  for (const ul of sheet.querySelectorAll('[data-language-editions]')) {
    ul.hidden = words.length ? !ul.querySelector('li:not([hidden])') : ul.dataset.languageEditions !== language;
  }
  for (const b of sheet.querySelectorAll('[data-language]')) b.setAttribute('aria-pressed', String(b.dataset.language === language));
  const others = sheet.querySelector('[data-other-languages]');
  if (others) others.hidden = words.length > 0;
  sheet.querySelector('[data-no-editions]').hidden = hits > 0;
}
search.addEventListener('input', paintSheetList);

for (const plain of root.querySelectorAll('[data-plain]')) {
  plain.hidden = true;
  plain.nextElementSibling.hidden = false;
}
root.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-opens]');
  if (opener?.dataset.opens === 'editions') editionsSheet.showModal();
  else if (opener) {
    const s = settings();
    sheet.dataset.for = opener.dataset.opens;
    sheet.querySelector('h2').textContent = opener.querySelector('.set-label').textContent;
    const id = applies(sheet.dataset.for, s);
    language = (id && row(id)?.closest('[data-language-editions]')?.dataset.languageEditions) || '';
    search.value = '';
    paintSheetList();
    paintSheet(s);
    sheet.showModal();
    sheet.querySelector('.set-sheet-body').scrollTop = 0;
  }
  // Outside the sheet is the dialog itself: the backdrop.
  if (e.target.matches('dialog') || e.target.closest('[data-close]')) e.target.closest('dialog').close();

  const chip = e.target.closest('[data-language]');
  if (chip) {
    language = chip.dataset.language === language ? '' : chip.dataset.language;
    paintSheetList();
  }
  const edition = e.target.closest('[data-edition]');
  if (edition) {
    // The list without JavaScript is still the field: it stores, and it says so to the rest of the page.
    const select = root.querySelector(`select[data-setting="${sheet.dataset.for}"]`);
    select.value = edition.dataset.edition;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
});
sheet.addEventListener('close', () => (search.value = ''));

// ── A choice ───────────────────────────────────────────────────────

/** The reading page lets a choice in its address win over the settings for the session; this choice is newer. */
const IN_THE_ADDRESS = new Set(['bible', 'secondaryBible', 'verseMapping']);

function changed(name, group) {
  const s = settings();
  takeEffect(s);
  // The plumb line swings: the choice is stored.
  play(document.querySelector('.band-art'));
  paint().then(() => preview.show(group, name));
}

root.addEventListener('change', (e) => {
  const f = e.target;
  if (f.dataset.setting) {
    const name = f.dataset.setting;
    const value = f.type === 'checkbox' ? f.checked : f.value;
    if (name === 'bible') {
      chooseEdition(value);
      // The same text twice is no second text.
      store((s) => value && s.secondaryBible === value && (s.secondaryBible = ''));
    } else store((s) => setPath(s, name, value));
    if (IN_THE_ADDRESS.has(name)) sessionStorage.removeItem('bibel-url-override');
    changed(name, f.closest('[data-group]')?.dataset.group ?? 'reading');
  } else if (f.dataset.editionShown || 'languageShown' in f.dataset) {
    const editions = f.dataset.editionShown ? [f] : [...f.closest('[data-shown-language]').querySelectorAll('[data-edition-shown]')];
    store((s) => {
      const hidden = new Set(s.hiddenBibles || []);
      for (const { dataset } of editions) hidden[f.checked ? 'delete' : 'add'](dataset.editionShown);
      hidden.delete(chosenEdition() || standardEdition);
      s.hiddenBibles = [...hidden];
    });
    changed('hiddenBibles', 'reading');
  }
});

// The language of the site (#452): the page goes there, and the text with it.
const siteLanguage = root.querySelector('[data-site-language]');
siteLanguage.value = readPrefs()[LANG_PREF] || '';
siteLanguage.addEventListener('change', async (e) => {
  e.stopPropagation();
  await chooseLanguage(siteLanguage.value);
  const lang = siteLanguage.value || readPrefs().lang || document.documentElement.lang;
  sessionStorage.removeItem('bibel-url-override');
  location.assign(`/${lang}/innstillinger`);
});

// The theme is the family's (portal/PREFS.md): chrome.js has stored it when the press comes up here.
const themes = root.querySelector('#fv-theme');
themes.addEventListener('click', (e) => {
  const button = e.target.closest('[data-theme]');
  if (!button) return;
  button.querySelectorAll('.art').forEach(play);
  play(document.querySelector('.band-art'));
  preview.theme();
  paintReset(settings());
});
const setTheme = (name) => themes.querySelector(`[data-theme="${name}"]`).click();

// ── Put everything back, and undo ──────────────────────────────────

/** What this page keeps, by its outermost name. The two last are switches from before #286 and #353. */
const OURS = new Set([...fields.map((f) => f.dataset.setting.split('.')[0]), 'hiddenBibles', 'showCommentary', 'showTodaysDay', 'showReadingTexts']);
OURS.delete('bible');

root.querySelector('[data-reset]').addEventListener('click', () => {
  const s = settings();
  before = { theme: theme(), edition: chosenEdition(), kept: Object.fromEntries([...OURS].filter((k) => k in s).map((k) => [k, s[k]])) };
  store((now) => OURS.forEach((k) => delete now[k]));
  chooseEdition('');
  setTheme('system');
  changed('', preview.group);
  root.querySelector('[data-undo]').focus();
});
root.querySelector('[data-undo]').addEventListener('click', () => {
  store((s) => Object.assign(s, before.kept));
  chooseEdition(before.edition);
  setTheme(before.theme);
  before = null;
  changed('', preview.group);
  root.querySelector('[data-reset]').focus();
});

// ── The page itself, beside the choices ────────────────────────────

/** Where a choice is seen: what stands in the study sheet, and the list of editions. */
const IN_THE_STUDY_SHEET = new Set(['showBookSummary', 'showChapterSummary', 'showChapterContext', 'showImportantWords', 'showTimeline', 'showParallels', 'showSongs', 'showFilms', 'showGames']);

const preview = {
  box: root.querySelector('.set-preview'),
  screen: root.querySelector('[data-screen]'),
  group: 'reading',
  name: '',
  frame: null,

  address() {
    const d = this.screen.dataset;
    if (this.group === 'front') return d.front;
    if (this.group === 'search') return d.search;
    return sampleBook === '1' ? d.genesis : d.reading;
  },

  show(group, name = '') {
    this.group = group;
    this.name = name;
    // The songs, films and games stand on the chapter page too.
    const shown = group === 'media' ? 'reading' : group;
    for (const b of this.box.querySelectorAll('[data-preview]')) b.setAttribute('aria-pressed', String(b.dataset.preview === shown));
    for (const g of root.querySelectorAll('[data-group]')) g.toggleAttribute('data-seen', wide.matches && g.dataset.group === group);
    if (!wide.matches) return;
    if (!this.frame) {
      this.box.hidden = false;
      this.frame = el('iframe');
      this.frame.title = this.screen.dataset.title;
      this.frame.inert = true;
      this.frame.tabIndex = -1;
      this.frame.addEventListener('load', () => this.point());
      this.screen.append(this.frame);
    }
    // The wide study panel is only on a wide screen: the whole of it, made small.
    this.screen.toggleAttribute('data-wide', shown === 'reading' && settings().layoutMode === 'panel');
    this.frame.contentWindow.location.replace(this.address());
  },

  /** The place on the page that the choice is about. */
  point() {
    const page = this.frame.contentDocument;
    if (!page || this.frame.contentWindow.location.href === 'about:blank') return;
    const focused = document.activeElement;
    if (this.group === 'verse') page.querySelector(`#v${numbersIn(sampleBook)[1]} [data-verse-open]`)?.click();
    else if (this.group === 'front') page.querySelector('.home-today')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    else if (IN_THE_STUDY_SHEET.has(this.name) || this.name.startsWith('commentaries.')) page.querySelector('[data-study-panel][popover]')?.showPopover?.();
    else if (this.name === 'hiddenBibles') page.getElementById('rd-edition')?.showPopover?.();
    else if (['showVerseFootnotes', 'secondaryBible'].includes(this.name)) page.getElementById(`v${numbersIn(sampleBook)[1]}`)?.scrollIntoView({ block: 'center', behavior: 'instant' });
    // A sheet that opens takes the focus.
    if (document.activeElement !== focused) focused?.focus({ preventScroll: true });
  },

  /** The size follows by itself (text-size.js); the theme is in a cookie, which says nothing. */
  theme() {
    const to = this.frame?.contentDocument?.documentElement;
    if (!to) return;
    const { fvTheme } = document.documentElement.dataset;
    if (fvTheme) to.dataset.fvTheme = fvTheme;
    else delete to.dataset.fvTheme;
  },
};
preview.box.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-preview]');
  if (tab) preview.show(tab.dataset.preview);
});

/** On a wide screen every group is open, and the page stands beside them. */
function fit() {
  for (const g of root.querySelectorAll('[data-group]')) {
    g.open = wide.matches;
    g.querySelector('summary').tabIndex = wide.matches ? -1 : 0;
  }
  preview.box.hidden = !wide.matches;
  if (wide.matches) preview.show(preview.group, preview.name);
}
for (const summary of root.querySelectorAll('[data-group] > summary')) {
  summary.addEventListener('click', (e) => {
    if (wide.matches) {
      e.preventDefault();
      preview.show(summary.parentElement.dataset.group);
    } else if (!summary.parentElement.open) play(summary.querySelector('.art'));
  });
}

// ── What the reader has kept, in one file ──────────────────────────

const KEPT = [
  'bible-favorites', 'bible-notes', 'bible-topics', 'bible-settings',
  'bible-verse-lists', 'bible-devotionals', 'bible-reading-plans', 'bible-verse-versions',
  'bible-reading-position', 'activeReadingPlan', 'readingPlanProgress',
  'bible-reading-progress',
];
const status = root.querySelector('[data-data-status]');
root.querySelector('[data-export-data]').addEventListener('click', () => {
  const data = {};
  for (const key of KEPT) {
    const value = readJSON(key, undefined);
    if (value !== undefined) data[key] = value;
  }
  const blob = new Blob([JSON.stringify({ app: 'flogvit-bibel', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = `bibel-data-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});
root.querySelector('[data-import-data]').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    const found = KEPT.filter((key) => key in data);
    for (const key of found) writeJSON(key, data[key]);
    status.textContent = found.length > 0 ? t('is.importedDatasets', { n: found.length }) : t('is.noKnownData');
    if (found.length > 0) setTimeout(() => location.reload(), 800);
  } catch {
    status.textContent = t('is.importFailed');
  }
  e.target.value = '';
});

// ── The reader's own editions, which live in IndexedDB ─────────────

async function addOwnEditions() {
  let own = [];
  try {
    own = await (await import('./offline-db.js')).getUserBibles();
  } catch {}
  if (own.length === 0) return;
  for (const select of root.querySelectorAll('select[data-setting="bible"], select[data-setting="secondaryBible"]')) {
    for (const b of own) select.append(new Option(b.name, b.id));
  }
  const first = sheet.querySelector('[data-first-editions] li:not([data-only])');
  for (const b of own) {
    const li = el('li');
    li.dataset.search = b.name.toLowerCase();
    const button = el('button', 'set-edition');
    button.type = 'button';
    button.dataset.edition = b.id;
    button.dataset.name = b.name;
    button.append(el('span', 'set-edition-name', b.name));
    li.append(button);
    if (first) first.before(li);
    else sheet.querySelector('[data-first-editions]').append(li);

    const shown = el('div', 'set-shown');
    shown.dataset.shownLanguage = b.name;
    const name = el('span', 'set-name', b.name);
    const kept = el('input');
    kept.type = 'checkbox';
    kept.hidden = true;
    kept.dataset.editionShown = b.id;
    name.append(kept);
    const label = el('label', 'set-switch');
    const input = el('input');
    input.type = 'checkbox';
    input.setAttribute('role', 'switch');
    input.dataset.languageShown = '';
    label.append(el('span', 'sr-only', b.name), input);
    shown.append(name, label);
    root.querySelector('[data-shown-languages]').prepend(shown);
  }
  paint();
  for (const b of own) {
    const text = await sampleOf(b.id).catch(() => null);
    if (text) row(b.id).append(el('span', 'set-verse', text.texts[text.book === '43' ? 1 : 0]));
  }
}

paint().then(fit);
wide.addEventListener('change', fit);
addOwnEditions();
document.addEventListener('bibel:sync-rebuilt', paint);
