// Brukersider-øy: leser/skriver localStorage med samme nøkler og JSON-former
// som gamle appen (datakompatibelt), og rendrer listene klient-side. Uten JS
// vises tom-tilstandene fra SSR.
// TODO(#12): synk mot /api/sync (push ved endring, pull ved last).
// TODO(#14): offline-nedlasting + service worker.

import { recordRead, mergeProgress, heatLevel } from './reading-progress.js';
import { readStrings, localeHref, langParam } from './locale.js';
import { el } from './dom.js';
import { parseVerseListRef, verseListRef, withRef } from './verse-list.js';
import { verseHash } from './verse-hash.js';
import { collectMine, countMine, mineHtml, refsOf } from './mine.js';
import * as plan from './reading-plan.js';
import { hasPlus } from './fv-auth.js';
import { readJSON, settingOn, writeJSON } from './store.js';
import { markSaved } from './saved-fields.js';
import { chooseEdition, chosenEdition } from './edition-pref.js';
import { commentaryOn } from './commentary-render.js';

const t = readStrings(document.body);

const KEYS = {
  favorites: 'bible-favorites',
  notes: 'bible-notes',
  topics: 'bible-topics',
  settings: 'bible-settings',
  verseLists: 'bible-verse-lists',
  devotionals: 'bible-devotionals',
  progress: 'bible-reading-progress',
};

function showList(root, hasItems) {
  const empty = root.querySelector('[data-empty]');
  if (empty) empty.hidden = hasItems;
}

// The reader's own pages say what FLOGVIT.plus gives when there is nothing kept
// to show (#351). The browser may know better than the server: the account service
// did not answer, or the plus time is over and the data is still here.
{
  const out = document.querySelector('[data-mine-out]');
  const kept = [KEYS.favorites, KEYS.notes, KEYS.topics, KEYS.verseLists, KEYS.devotionals, KEYS.progress];
  if (out && (hasPlus() || kept.some((key) => Object.keys(readJSON(key, null) ?? {}).length > 0))) {
    out.hidden = true;
    for (const mine of document.querySelectorAll('[data-mine-in]')) mine.hidden = false;
  }
}

/** The text of verses, as a Map of `book-chapter-verse`. Asked once per verse on this page. */
const verseTexts = new Map();
async function readTexts(refs) {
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

const root = document.querySelector('[data-user-page]');

// ---- references in a manuscript: `[ref:Joh 3,16]`, or `[ref:Joh 3,16|John 3:16]` ----
// The reference is written the way the server's parser reads it (Norwegian); the
// label is what the reader sees when that is something else.
const REF_TAG = /\[ref:([^\]]+)\]/g;
const refBooks = pageData('books').map(([slug, id, name, abbr, written]) => ({ slug, id, name, abbr, written }));
const [mark, dash] = pageData('marks');
function pageData(name) {
  try {
    return JSON.parse(root?.dataset[name] ?? '[]');
  } catch {
    return [];
  }
}
const plain = (s) => String(s).toLowerCase().replace(/[\s.]/g, '');
const refLabel = (book, chapter, start, end) => `${book.abbr} ${chapter}${mark}${start}${end > start ? dash + end : ''}`;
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

if (root) {
  const page = root.dataset.userPage;
  const list = root.querySelector('[data-list]');

  // ---- my verses: favourites, notes, topics and lists (#351) ----
  if (page === 'mine') {
    const books = JSON.parse(root.dataset.books);
    const place = root.querySelector('[data-mv-list]');
    const search = root.querySelector('[data-mv-search]');
    const order = root.querySelector('[data-mv-order]');
    const count = root.querySelector('[data-mv-count]');
    const view = { show: root.dataset.show, listId: root.dataset.listId, query: '', byBible: false };
    const collect = () =>
      collectMine({
        favorites: readJSON(KEYS.favorites, []),
        notes: readJSON(KEYS.notes, []),
        topics: readJSON(KEYS.topics, null),
        verseLists: readJSON(KEYS.verseLists, []),
      }, books);
    let mine = collect();
    const chosen = root.querySelector('.fl-chip[aria-current]');
    if (chosen) chosen.parentElement.scrollLeft = chosen.offsetLeft - chosen.parentElement.offsetLeft - 90;

    const paint = () => {
      const result = mineHtml(mine, view, {
        t, books, href: localeHref, texts: verseTexts, edit: true,
        marks: JSON.parse(root.dataset.marks), itemNames: JSON.parse(root.dataset.itemNames),
      });
      place.innerHTML = result.html;
      count.textContent = result.count;
      order.textContent = view.byBible ? order.dataset.bible : order.dataset.recent;
      order.hidden = view.show === 'list' || !result.count;
      search.hidden = mine.places.length === 0;
      const counts = countMine(mine);
      for (const chip of root.querySelectorAll('[data-mv-view]')) {
        chip.querySelector('.fl-chip-count').textContent = ` ${counts[chip.dataset.mvView]}`;
      }
    };
    const load = async () => {
      mine = collect();
      const own = mine.lists.find((l) => l.id === view.listId);
      const heading = document.querySelector('[data-list-name]');
      if (own && heading) heading.textContent = own.name;
      // What the server showed stands until the text is here, and without a
      // network the list is shown without it.
      if (mine.places.length > 0) await readTexts(refsOf(mine.places)).catch(() => {});
      paint();
    };
    // The synced copy may not be in this browser yet; then the server's list stands.
    const hasOwn = () => [KEYS.favorites, KEYS.notes, KEYS.topics, KEYS.verseLists].some((key) => readJSON(key, null) !== null);
    if (hasOwn()) load();
    document.addEventListener('bibel:sync-rebuilt', load);

    search.querySelector('input').addEventListener('input', (e) => {
      view.query = e.target.value;
      paint();
    });
    order.addEventListener('click', () => {
      view.byBible = !view.byBible;
      paint();
    });

    const placeOf = (node) => mine.places.find((p) => p.key === node.closest('[data-place]').dataset.place);
    const actions = {
      // The verse stays on the page, so a press by mistake can be taken back.
      mvFavorite(button) {
        const p = placeOf(button);
        const on = button.getAttribute('aria-pressed') !== 'true';
        const others = readJSON(KEYS.favorites, []).filter((f) => !(f.bookId === p.bookId && f.chapter === p.chapter && f.verse === p.start));
        writeJSON(KEYS.favorites, on ? [...others, { bookId: p.bookId, chapter: p.chapter, verse: p.start, addedAt: Date.now() }] : others);
        button.setAttribute('aria-pressed', String(on));
      },
      mvUnlist(button) {
        const { ref } = placeOf(button).lists.find((l) => l.id === view.listId);
        writeJSON(KEYS.verseLists, readJSON(KEYS.verseLists, []).map((x) => (x.id === view.listId ? withRef(x, ref, false) : x)));
        load();
      },
      mvEdit(button) {
        const box = button.closest('[data-note]');
        const note = readJSON(KEYS.notes, []).find((n) => n.id === box.dataset.note);
        if (!note) return;
        const field = el('textarea', 'mv-field');
        field.value = note.content;
        markSaved([field]);
        field.rows = Math.max(3, note.content.split('\n').length + 1);
        field.setAttribute('aria-label', t('rd.note'));
        const act = (label, cls, press) => {
          const b = el('button', cls, label);
          b.type = 'button';
          b.addEventListener('click', press);
          return b;
        };
        const save = (change) => {
          if (!window.fvPlus?.gate(t('nav.notes'))) return;
          writeJSON(KEYS.notes, change(readJSON(KEYS.notes, [])));
          load();
        };
        const row = el('div', 'mv-note-do');
        row.append(
          act(t('common.save'), 'fl-action is-main', () => {
            const content = field.value.trim();
            if (content) save((all) => all.map((n) => (n.id === note.id ? { ...n, content, updatedAt: Date.now() } : n)));
          }),
          act(t('common.cancel'), 'fl-action', paint),
          act(t('is.delete'), 'fl-action', () => save((all) => all.filter((n) => n.id !== note.id))),
        );
        box.replaceChildren(field, row);
        field.focus();
      },
    };
    place.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      for (const [name, act] of Object.entries(actions)) if (button && name in button.dataset) act(button);
    });

    const form = root.querySelector('[data-create-list]');
    if (form) {
      form.hidden = false;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const name = input.value.trim();
        if (!name) return;
        if (!window.fvPlus?.gate(t('nav.verseLists'))) return;
        const now = Date.now();
        writeJSON(KEYS.verseLists, [...readJSON(KEYS.verseLists, []), { id: `list-${now}`, name, refs: [], createdAt: now, updatedAt: now }]);
        input.value = '';
        load();
      });
    }
  }

  // ---- manuskripter (liste) ----
  if (page === 'devotionals' && list) {
    const renderDevotionals = () => {
      const devs = readJSON(KEYS.devotionals, null);
      if (!devs) return;
      showList(root, devs.length > 0);
      list.replaceChildren(
        ...devs
          .slice()
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .map((d) => {
            const a = el('a', 'fl-row fl-link-row');
            a.href = localeHref(`/manuskripter/${d.slug}`);
            const text = el('span', 'fl-link-text');
            text.append(el('span', 'fl-row-name', d.title || t('is.untitled')));
            a.append(text);
            return a;
          }),
      );
    };
    renderDevotionals();
    document.addEventListener('bibel:sync-rebuilt', renderDevotionals);
  }

  // ---- reading plans (#351) ----
  // The days are read from the plan's own page, so what a day is called and
  // where it leads is made in one place.
  if (page === 'readingplan') {
    const here = root.dataset.planId;
    const today = root.querySelector('[data-plan-today]');

    const pageOf = async (id) => {
      if (id === here) return root;
      const res = await fetch(localeHref(`/leseplan/${encodeURIComponent(id)}`));
      if (!res.ok) return null;
      return new DOMParser().parseFromString(await res.text(), 'text/html').querySelector('[data-plan-id]');
    };

    const paint = async () => {
      const id = plan.activePlanId();
      const progress = id && plan.planProgress(id);
      const of = progress && (await pageOf(id).catch(() => null));

      const start = root.querySelector('[data-plan-start]');
      if (start) {
        start.hidden = id === here;
        const pause = start.querySelector('[data-plan-pause]');
        pause.hidden = !of || id === here;
        if (of) pause.textContent = t('plan.pause', { name: of.dataset.planName });
      }

      const rows = of ? [...of.querySelectorAll('[data-day]')] : [];
      const days = Number(of?.dataset.planDays);
      const next = of && plan.todaysReading({ days, readings: rows.map((row) => ({ day: Number(row.dataset.day), row })) }, progress);
      // On the page of another plan, that plan is what the reader looks at.
      today.hidden = !next || Boolean(here && here !== id);
      if (next) {
        const links = [...next.row.querySelectorAll('a')];
        today.querySelector('[data-plan-day]').textContent = [t('is.offlineDay', { n: `${next.day}/${days}` }), !here && of.dataset.planName].filter(Boolean).join(' · ');
        today.querySelector('[data-plan-what]').textContent = links.map((a) => a.textContent).join(' · ');
        today.querySelector('[data-plan-meter]').style.width = `${plan.completionPercentage(progress, days)}%`;
        today.querySelector('[data-plan-read]').href = links[0]?.getAttribute('href') ?? '';
        today.querySelector('[data-plan-done]').onclick = () => {
          if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
          plan.markDay(id, next.day);
          paint();
        };
        const all = today.querySelector('[data-plan-all]');
        all.hidden = Boolean(here);
        all.href = localeHref(`/leseplan/${encodeURIComponent(id)}`);
      }

      if (!here) return;
      const done = new Set(plan.planProgress(here)?.completedDays ?? []);
      for (const row of root.querySelectorAll('[data-day]')) {
        const day = Number(row.dataset.day);
        row.classList.toggle('is-today', here === id && day === next?.day);
        row.classList.toggle('is-read', done.has(day));
        row.querySelector('.pl-read')?.remove();
        if (!done.has(day)) continue;
        const mark = el('span', 'pl-read', '✓');
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', t('rd.read'));
        row.append(mark);
      }
    };

    root.querySelector('[data-plan-start] button')?.addEventListener('click', () => {
      if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
      plan.startPlan(here);
      paint();
    });
    paint();
    document.addEventListener('bibel:sync-rebuilt', paint);
  }

  // ---- innstillinger ----
  if (page === 'settings') {
    const s = readJSON(KEYS.settings, {});
    // data-setting støtter dot-path for nestede objekter (searchResultTypes.stories).
    const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
    const setPath = (obj, path, value) => {
      const keys = path.split('.');
      let o = obj;
      for (const k of keys.slice(0, -1)) {
        if (typeof o[k] !== 'object' || o[k] === null) o[k] = {};
        o = o[k];
      }
      o[keys[keys.length - 1]] = value;
    };
    // A row says how many of its switches are on.
    const countSwitches = () => {
      for (const row of root.querySelectorAll('.fl-drill')) {
        const switches = [...row.querySelectorAll('[role="switch"]')];
        const on = switches.filter((x) => x.checked).length;
        row.querySelector('.fl-drill-line').textContent = on === switches.length ? t('set.allOn') : t('set.someOn', { n: on, total: switches.length });
      }
    };
    root.querySelectorAll('[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      // The edition is the reader's choice for the whole site, read by the
      // server from `fv-prefs` (#182) — not only this browser's settings.
      if (key === 'bible') {
        input.value = chosenEdition();
        input.addEventListener('change', () => chooseEdition(input.value));
        return;
      }
      const cur = getPath(s, key);
      // Et kommentarverk (#286) følger den gamle felles bryteren til leseren velger selv.
      if (key.startsWith('commentaries.')) input.checked = commentaryOn(s, key.slice('commentaries.'.length));
      else if (input.type === 'checkbox') input.checked = settingOn(s, key);
      else if (input.type === 'radio') input.checked = input.value === (cur || 'medium');
      else if (cur !== undefined) input.value = cur;
      input.addEventListener('change', () => {
        const next = readJSON(KEYS.settings, {});
        setPath(next, key, input.type === 'checkbox' ? input.checked : input.value);
        writeJSON(KEYS.settings, next);
        countSwitches();
        // Tekststørrelsen vises med én gang, også her (#271, text-size.js).
        if (key === 'fontSize') document.dispatchEvent(new CustomEvent('bibel:font-size', { detail: input.value }));
      });
    });

    // Which editions the picker on the chapter page offers (settings.hiddenBibles, #14).
    const box = root.querySelector('[data-bible-visibility]');
    const inUse = chosenEdition();
    const wireEdition = (input) => {
      const id = input.dataset.editionShown;
      input.checked = id === inUse || !(s.hiddenBibles || []).includes(id);
      input.disabled = id === inUse;
      if (input.disabled) input.title = t('is.activeCantHide');
      input.addEventListener('change', () => {
        const next = readJSON(KEYS.settings, {});
        const hidden = new Set(next.hiddenBibles || []);
        if (input.checked) hidden.delete(id);
        else hidden.add(id);
        next.hiddenBibles = [...hidden];
        writeJSON(KEYS.settings, next);
        countSwitches();
      });
    };
    box.querySelectorAll('[data-edition-shown]').forEach(wireEdition);
    countSwitches();
    // Each choice is stored by its own listener, before the event comes up here.
    const markChoices = () => markSaved(root.querySelectorAll('[data-setting], [data-edition-shown]'));
    root.addEventListener('change', markChoices);

    // The reader's own editions, which live in IndexedDB.
    (async () => {
      let userBibles = [];
      try {
        const idb = await import('./offline-db.js');
        userBibles = await idb.getUserBibles();
      } catch {}
      for (const sel of ['bible', 'secondaryBible']) {
        const select = root.querySelector(`[data-setting="${sel}"]`);
        if (!select) continue;
        for (const b of userBibles) {
          const opt = el('option');
          opt.value = b.id;
          opt.textContent = b.name;
          select.append(opt);
        }
        const cur = sel === 'bible' ? chosenEdition() : getPath(s, sel);
        if (cur !== undefined) select.value = cur;
      }
      // The reader's own uploaded ones stand on top.
      for (const b of userBibles.toReversed()) {
        const row = el('label', 'set-switch');
        const input = el('input');
        input.type = 'checkbox';
        input.setAttribute('role', 'switch');
        input.dataset.editionShown = b.id;
        row.append(el('span', null, b.name), input);
        box.prepend(row);
        wireEdition(input);
      }
      countSwitches();
      markChoices();
    })();

    // Eksport/import av alle brukerdata (samme localStorage-nøkler).
    const EXPORT_KEYS = [
      'bible-favorites', 'bible-notes', 'bible-topics', 'bible-settings',
      'bible-verse-lists', 'bible-devotionals', 'bible-verse-versions',
      'bible-reading-position', 'activeReadingPlan', 'readingPlanProgress',
      'bible-reading-progress',
    ];
    const status = root.querySelector('[data-data-status]');
    root.querySelector('[data-export-data]')?.addEventListener('click', () => {
      const data = {};
      for (const key of EXPORT_KEYS) {
        const val = readJSON(key, undefined);
        if (val !== undefined) data[key] = val;
      }
      const blob = new Blob([JSON.stringify({ app: 'flogvit-bibel', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
      const a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = `bibel-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    root.querySelector('[data-import-data]')?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const data = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        let n = 0;
        for (const key of EXPORT_KEYS) {
          if (key in data) {
            writeJSON(key, data[key]);
            n++;
          }
        }
        if (status) status.textContent = n > 0 ? t('is.importedDatasets', { n }) : t('is.noKnownData');
        if (n > 0) setTimeout(() => location.reload(), 800);
      } catch {
        if (status) status.textContent = t('is.importFailed');
      }
      e.target.value = '';
    });
  }

  // ---- writing a manuscript ----
  if (page === 'devotional-editor') {
    const titleEl = root.querySelector('[data-editor-title]');
    const contentEl = root.querySelector('[data-editor-content]');
    const previewEl = root.querySelector('[data-editor-preview]');
    const savedEl = root.querySelector('[data-ms-saved]');
    const slug = root.dataset.slug;
    const isNew = !slug;
    let current = (slug && readJSON(KEYS.devotionals, []).find((d) => d.slug === slug)) || null;

    if (current) {
      titleEl.value = current.title || '';
      const draft = (current.versions || []).find((v) => !v.locked) || current.versions?.[0];
      contentEl.value = draft?.content || '';
      markSaved([titleEl, contentEl]);
    } else {
      // «Write a manuscript about this» on a chapter or a verse brings the place along.
      const { vers, ref } = Object.fromEntries(new URLSearchParams(location.search));
      const p = parseVerseListRef(vers);
      const book = p && refBooks.find((b) => b.slug === p.slug);
      if (book) contentEl.value = `${refTag(book, p.chapter, p.start, p.end)}\n\n`;
      else if (ref) contentEl.value = `[ref:${ref.replace(/[[\]]/g, '')}]\n\n`;
      markSaved([contentEl]); // A reload writes it again from the address.
    }

    const paint = () => {
      previewEl.replaceChildren(renderMarkdown(contentEl.value));
      fillQuotes(previewEl);
    };

    const save = () => {
      const content = contentEl.value;
      const title = titleEl.value.trim();
      if (!window.fvPlus?.has() || (!title && !content.trim())) return;
      const now = Date.now();
      const all = readJSON(KEYS.devotionals, []);
      // Another tab, or the sync, may have changed the rest of it.
      const dev = (current && all.find((d) => d.id === current.id)) || {
        id: `dev-${now}`, date: new Date(now).toISOString().slice(0, 10), tags: [], type: 'andakt', versions: [], createdAt: now,
      };
      dev.title = title || t('is.untitledDoc');
      dev.updatedAt = now;
      dev.verses = [...new Set([...contentEl.value.matchAll(REF_TAG)].map((m) => readRef(m[1])).filter((r) => r?.start).map((r) =>
        r.end > r.start ? `${r.book.slug}-${r.chapter}-${r.start}-${r.end}` : verseListRef(r.book.slug, r.chapter, r.start)))];
      // The address follows the title until the page is left for the first time.
      if (isNew) dev.slug = `${slugify(dev.title)}-${dev.createdAt.toString(36)}`;
      const draft = (dev.versions ??= []).find((v) => !v.locked);
      if (draft) draft.content = content;
      else dev.versions.push({ id: `v-${now}`, name: '', content, createdAt: now, locked: false, presentations: [] });
      writeJSON(KEYS.devotionals, [...all.filter((d) => d.id !== dev.id), dev]);
      markSaved([titleEl, contentEl]);
      current = dev;
      if (isNew) history.replaceState(null, '', localeHref(`/manuskripter/${dev.slug}/rediger`));
      savedEl.textContent = t('ms.saved');
    };

    let waiting = 0;
    const changed = () => {
      savedEl.textContent = '';
      clearTimeout(waiting);
      waiting = setTimeout(() => {
        save();
        paint();
      }, 600);
    };
    contentEl.addEventListener('input', changed);
    titleEl.addEventListener('input', changed);
    addEventListener('pagehide', () => {
      if (savedEl.textContent === '' && waiting) save();
    });
    paint();

    // The plus time is over: what is here can be read, and nothing new is kept.
    // Said before anything is written.
    if (!window.fvPlus?.has() && document.querySelector('[data-mine-out]')?.hidden) window.fvPlus?.cta(t('nav.manuscripts'));

    root.querySelector('[data-editor-save]').addEventListener('click', () => {
      if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
      clearTimeout(waiting);
      save();
      location.href = localeHref(current ? `/manuskripter/${current.slug}` : '/manuskripter');
    });

    // One at a time on a phone; the wide screen shows both (mine.css).
    const verse = root.querySelector('[data-ms-verse]');
    const foot = root.querySelector('[data-ms-foot]');
    const openVerse = (open) => {
      verse.hidden = !open;
      foot.hidden = open;
      if (open) verse.querySelector('input').focus();
    };
    for (const tab of root.querySelectorAll('[data-ms-show]')) {
      tab.addEventListener('click', () => {
        root.dataset.show = tab.dataset.msShow;
        for (const other of root.querySelectorAll('[data-ms-show]')) other.setAttribute('aria-pressed', String(other === tab));
        openVerse(false);
        paint();
      });
    }

    // ---- put in a verse ----
    const field = root.querySelector('[data-ms-ref]');
    const found = root.querySelector('[data-ms-found]');
    const insert = (tag) => {
      const at = contentEl.selectionStart;
      const before = contentEl.value.slice(0, at).trimEnd();
      const text = `${before}${before ? '\n\n' : ''}${tag}\n\n`;
      contentEl.value = text + contentEl.value.slice(at).trimStart();
      openVerse(false);
      contentEl.focus();
      contentEl.setSelectionRange(text.length, text.length);
      field.value = '';
      found.replaceChildren();
      changed();
      paint();
    };
    let asked = 0;
    const look = async () => {
      const mine = ++asked;
      const q = field.value.trim();
      if (!q) return found.replaceChildren();
      const res = await fetch(`/api/reference?q=${encodeURIComponent(q)}&${langParam()}`);
      const answer = await res.json();
      const r = answer.reference;
      const book = r && refBooks.find((b) => b.id === r.book.id);
      if (!book || !r.verseStart) {
        if (mine === asked) found.replaceChildren(...(answer.isReference && answer.error ? [el('p', 'mv-under', answer.error)] : []));
        return;
      }
      const end = Math.max(r.verseStart, r.verseEnd || 0);
      const text = await textOf({ book, chapter: r.chapter, start: r.verseStart, end });
      if (mine !== asked) return;
      const choose = el('button', 'ms-choose');
      choose.type = 'button';
      choose.append(el('span', 'mv-ref', refLabel(book, r.chapter, r.verseStart, end)), el('span', 'mv-text', text));
      choose.addEventListener('click', () => insert(refTag(book, r.chapter, r.verseStart, end)));
      found.replaceChildren(choose);
    };
    field.addEventListener('input', () => look().catch(() => {}));
    verse.addEventListener('submit', async (e) => {
      e.preventDefault();
      await look().catch(() => {});
      found.querySelector('button')?.click();
    });
    root.querySelector('[data-ms-insert]').addEventListener('click', () => openVerse(true));
    root.querySelector('[data-ms-close]').addEventListener('click', () => openVerse(false));
  }

  // ---- manuskript-visning ----
  if (page === 'devotional-view') {
    const slug = root.dataset.slug || '';
    const article = root.querySelector('[data-article]');
    const dev = readJSON(KEYS.devotionals, []).find((d) => d.slug === slug);
    if (!dev) {
      showList(root, false);
    } else {
      showList(root, true);
      const h1 = el('h1', null, dev.title || t('is.untitled'));
      article.appendChild(h1);
      const draft = (dev.versions || []).find((v) => !v.locked) || dev.versions?.[0];
      article.appendChild(renderMarkdown(draft?.content || ''));
      fillQuotes(article);
      const editLink = el('a', 'fl-action', t('common.edit'));
      editLink.href = localeHref(`/manuskripter/${slug}/rediger`);
      article.appendChild(editLink);
      root.appendChild(shareBlock(dev));
      root.appendChild(publishBlock(dev));
    }
  }
}

// ---- deling: skjult lenke (#15, del 1) ----------------------------------
//
// Lenken ER tilgangen, så UI-et må gjøre to ting tydelig: hvem som kan lese
// (alle med lenken, uten konto), og at «trekk tilbake» virker med en gang.
//
// Tokenet lages på SERVEREN (crypto) og lagres i devotional_shares — ikke i
// localStorage. En delt lenke må virke for en mottaker uten konto, altså kan
// den ikke bo hos avsenderen.
function shareBlock(dev) {
  const wrap = el('section', 'share-block');
  wrap.appendChild(el('h2', 'share-title', t('u.share')));
  wrap.appendChild(el('p', 'user-note', t('u.shareHint')));

  const status = el('p', 'share-status');
  const linkRow = el('div', 'share-row');
  const linkInput = document.createElement('input');
  linkInput.type = 'text';
  linkInput.readOnly = true;
  linkInput.className = 'user-input share-link';
  linkInput.setAttribute('aria-label', t('u.shareCopy'));

  const createBtn = el('button', 'user-btn', t('u.shareCreate'));
  createBtn.type = 'button';
  const copyBtn = el('button', 'user-btn', t('u.shareCopy'));
  copyBtn.type = 'button';
  const newBtn = el('button', 'user-btn-ghost', t('u.shareNew'));
  newBtn.type = 'button';
  const revokeBtn = el('button', 'user-btn-ghost', t('u.shareRevoke'));
  revokeBtn.type = 'button';

  const shown = (token) => {
    const has = !!token;
    linkInput.value = has ? `${location.origin}${localeHref(`/delt/${token}`)}` : '';
    markSaved([linkInput]);
    linkRow.hidden = !has;
    createBtn.hidden = has;
    copyBtn.hidden = !has;
    newBtn.hidden = !has;
    revokeBtn.hidden = !has;
  };

  const api = async (method, path, body) => {
    const res = await fetch(`/api/shares${path}`, {
      method,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  createBtn.addEventListener('click', async () => {
    if (!window.fvPlus?.gate(t('u.share'))) return;
    try {
      const { share } = await api('POST', '/', { itemId: dev.id });
      status.textContent = '';
      shown(share?.token);
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  newBtn.addEventListener('click', async () => {
    try {
      const { share } = await api('POST', '/', { itemId: dev.id, regenerate: true });
      status.textContent = '';
      shown(share?.token);
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  revokeBtn.addEventListener('click', async () => {
    try {
      await api('DELETE', `/${encodeURIComponent(dev.id)}`);
      shown(null);
      status.textContent = t('u.shareRevoked');
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(linkInput.value);
      status.textContent = t('u.shareCopied');
    } catch {
      // Utklippstavlen kan være avslått. Da er markering nest beste vei —
      // lenken står synlig i feltet uansett.
      linkInput.select();
    }
  });

  linkRow.appendChild(linkInput);
  linkRow.appendChild(copyBtn);
  wrap.appendChild(createBtn);
  wrap.appendChild(linkRow);
  wrap.appendChild(newBtn);
  wrap.appendChild(revokeBtn);
  wrap.appendChild(status);
  shown(null);

  // Finnes lenken alt, skal den vises framfor «Lag lenke» — ellers ville et
  // nytt klikk sett ut som en ny lenke hver gang.
  api('GET', '/')
    .then(({ shares }) => shown((shares || []).find((x) => x.itemId === dev.id)?.token))
    .catch(() => {});

  return wrap;
}

// ---- åpen katalog (#15, del 2) ------------------------------------------
//
// Motstykket til delingsblokka over: her er alt listbart og offentlig, og
// derfor reviewet. To ting UI-et må si tydelig, fordi de overrasker ellers:
//
//   1. Teksten som publiseres er et ØYEBLIKKSBILDE. Redigerer du manuskriptet
//      etterpå, endres ikke katalogkopien — du må publisere på nytt, og da går
//      den til ny vurdering. (Uten det kunne en godkjent tekst byttes ut.)
//   2. «Trekk tilbake» virker med en gang, som for delingslenken.
function publishBlock(dev) {
  const wrap = el('section', 'share-block');
  wrap.appendChild(el('h2', 'share-title', t('pub.publish')));
  wrap.appendChild(el('p', 'user-note', t('pub.publishHint')));

  const status = el('p', 'share-status');
  const publishBtn = el('button', 'user-btn', t('pub.publish'));
  publishBtn.type = 'button';
  const republishBtn = el('button', 'user-btn-ghost', t('pub.republish'));
  republishBtn.type = 'button';
  const withdrawBtn = el('button', 'user-btn-ghost', t('pub.withdraw'));
  withdrawBtn.type = 'button';
  const link = el('a', 'user-btn-ghost', t('pub.viewInCatalog'));

  const STATUS_LABEL = {
    pending: 'pub.statusPending',
    approved: 'pub.statusApproved',
    rejected: 'pub.statusRejected',
  };

  const shown = (pub) => {
    const has = !!pub;
    publishBtn.hidden = has;
    republishBtn.hidden = !has;
    withdrawBtn.hidden = !has;
    // Lenken gir bare mening når oppføringen faktisk er ute.
    link.hidden = !pub || pub.status !== 'approved';
    if (pub) {
      link.href = localeHref(`/manuskripter/katalog/${pub.slug}`);
      const label = t(STATUS_LABEL[pub.status] || 'pub.statusPending');
      // Begrunnelsen fra reviewen er det eneste svaret forfatteren får på
      // «hvorfor kom den ikke ut», så den skal stå her når den finnes.
      status.textContent = pub.reviewNote ? `${label} — ${pub.reviewNote}` : label;
    } else {
      status.textContent = '';
    }
  };

  const api = async (method, path) => {
    const res = await fetch(`/api/publications${path}`, {
      method,
      headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify({ itemId: dev.id }) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  const submit = async () => {
    if (!window.fvPlus?.gate(t('pub.publish'))) return;
    try {
      const { publication } = await api('POST', '/');
      shown(publication);
    } catch {
      status.textContent = t('pub.error');
    }
  };

  publishBtn.addEventListener('click', submit);
  republishBtn.addEventListener('click', submit);

  withdrawBtn.addEventListener('click', async () => {
    try {
      await api('DELETE', `/${encodeURIComponent(dev.id)}`);
      shown(null);
      status.textContent = t('pub.withdrawn');
    } catch {
      status.textContent = t('pub.error');
    }
  });

  wrap.appendChild(publishBtn);
  wrap.appendChild(republishBtn);
  wrap.appendChild(withdrawBtn);
  wrap.appendChild(link);
  wrap.appendChild(status);
  shown(null);

  // Finnes oppføringen alt, skal statusen vises framfor «Publiser» — ellers
  // ser hvert besøk ut som en ny publisering.
  api('GET', '/')
    .then(({ publications }) => shown((publications || []).find((x) => x.itemId === dev.id)))
    .catch(() => {});

  return wrap;
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[æ]/g, 'ae')
    .replace(/[ø]/g, 'o')
    .replace(/[å]/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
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
    frag.appendChild(inlineInto(el('p'), line));
  }
  flushList();
  return frag;
}

// Inline-parsing: **fet**, *kursiv*, [ref:...]. Setter tekst trygt (textContent).
function inlineInto(node, text) {
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[ref:([^\]]+)\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) node.appendChild(document.createTextNode(text.slice(last, m.index)));
    if (m[1]) node.appendChild(el('strong', null, m[1]));
    else if (m[2]) node.appendChild(el('em', null, m[2]));
    else if (m[3]) node.appendChild(refLink(m[3]));
    last = re.lastIndex;
  }
  if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
  return node;
}

// ── Lesekart: bulk-markering av hele bøker (#16) ────────────────────
//
// Nye .plus-brukere kommer med en leshistorikk fra før appen fantes. Uten
// bulk starter alle på null, og kartet føles feil fra dag én. Tidspunkt er
// VALGFRITT: «vet ikke» lagres som null og holdes utenfor tidslinjen.
const mapRoot = document.querySelector('[data-reading-map]');
if (mapRoot) {
  const whenBar = document.querySelector('[data-map-when]');
  const yearSelect = document.querySelector('[data-map-when-year]');
  let pendingBookId = null;

  if (yearSelect) {
    const thisYear = new Date().getFullYear();
    for (let y = thisYear; y >= thisYear - 40; y--) {
      const opt = el('option', null, String(y));
      opt.value = String(y);
      yearSelect.appendChild(opt);
    }
    markSaved([yearSelect]);
  }

  /**
   * Paint what is read from the browser's own copy. The server paints from the
   * synced one, so a book just marked would not be seen here before the next sync.
   */
  function hydrate() {
    const all = readJSON(KEYS.progress, {}) || {};
    for (const chapter of mapRoot.querySelectorAll('[data-chapter]')) {
      const bookId = chapter.closest('.rm-open').id.slice(3);
      const level = heatLevel(all[`${bookId}-${chapter.dataset.chapter}`]);
      if (level <= Number(chapter.dataset.level)) continue;
      chapter.dataset.level = String(level);
      if (level >= 1) chapter.setAttribute('aria-label', t('map.chapterRead', { chapter: chapter.getAttribute('aria-label') }));
    }
    let sum = 0;
    for (const book of mapRoot.querySelectorAll('[data-map-book]')) {
      const open = document.getElementById(`rm-${book.dataset.mapBook}`);
      const chapters = [...open.querySelectorAll('[data-chapter]')];
      const n = chapters.filter((c) => Number(c.dataset.level) >= 1).length;
      sum += n;
      book.style.setProperty('--read', `${(n / chapters.length) * 100}%`);
      book.toggleAttribute('data-whole', n === chapters.length);
      const [short, name] = [book.querySelector('.rm-book-name').textContent, open.getAttribute('aria-label')];
      book.setAttribute('aria-label', t('map.bookAria', { book: short === name ? name : `${short}, ${name}`, n, total: chapters.length }));
      open.querySelector('[data-map-count]').textContent =
        n === chapters.length ? t('map.wholeBook') : t('map.bookOf', { n, total: chapters.length });
      open.querySelector('[data-mark-book]').hidden = n === chapters.length;
    }
    document.querySelector('[data-stat-chapters]').textContent = String(sum);
    almost();
  }

  /** The books that are begun and lack the least. */
  function almost() {
    const books = [...mapRoot.querySelectorAll('.rm-open')].map((open) => {
      const chapters = [...open.querySelectorAll('[data-chapter]')];
      return { id: open.id.slice(3), name: open.getAttribute('aria-label'), total: chapters.length, left: chapters.filter((c) => Number(c.dataset.level) < 1) };
    }).filter((b) => b.left.length > 0 && b.left.length <= b.total / 2).sort((a, b) => a.left.length - b.left.length || b.total - a.total).slice(0, 3);
    const section = mapRoot.querySelector('[data-map-almost]');
    if (!section) return; // a page kept from before the section was there
    section.hidden = books.length === 0;
    section.querySelector('.fl-list').replaceChildren(...books.map((b) => {
      const row = el('a', 'fl-row fl-link-row');
      row.href = b.left[0].getAttribute('href');
      const cover = el('span', `cover cover-small book-${b.id}`);
      cover.append(mapRoot.querySelector(`[data-map-book="${b.id}"] .rm-coloured svg`).cloneNode(true));
      const text = el('span', 'fl-link-text');
      const line = b.left.length === 1 ? t('map.missingOne') : t('map.missingChapters', { n: b.left.length });
      text.append(el('span', 'fl-row-name', b.name), el('span', 'fl-row-line', line.charAt(0).toUpperCase() + line.slice(1)));
      row.append(cover, text);
      return row;
    }));
  }
  hydrate();
  document.addEventListener('bibel:sync-rebuilt', hydrate);

  // One book open at a time, where it stands. A second press closes it.
  mapRoot.classList.add('is-ready');
  const openBook = (link) => {
    for (const book of mapRoot.querySelectorAll('[data-map-book]')) {
      const on = book === link && book.getAttribute('aria-expanded') !== 'true';
      book.setAttribute('aria-expanded', String(on));
      document.getElementById(`rm-${book.dataset.mapBook}`).classList.toggle('is-open', on);
    }
    if (whenBar) whenBar.hidden = true;
  };
  for (const book of mapRoot.querySelectorAll('[data-map-book]')) {
    book.setAttribute('role', 'button');
    book.setAttribute('aria-expanded', 'false');
    book.addEventListener('click', (e) => {
      e.preventDefault();
      openBook(book);
    });
    book.addEventListener('keydown', (e) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      openBook(book);
    });
  }
  const asked = location.hash.startsWith('#rm-') && mapRoot.querySelector(`[data-map-book="${CSS.escape(location.hash.slice(4))}"]`);
  if (asked) openBook(asked);

  function applyBook(bookId, at) {
    if (!window.fvPlus?.gate(t('is.readingMap'))) return;
    const all = readJSON(KEYS.progress, {}) || {};
    for (const { dataset } of document.getElementById(`rm-${bookId}`).querySelectorAll('[data-chapter]')) {
      const key = `${bookId}-${dataset.chapter}`;
      all[key] = mergeProgress(all[key], recordRead(all[key], at));
    }
    writeJSON(KEYS.progress, all);
    hydrate();
  }

  mapRoot.querySelectorAll('[data-mark-book]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingBookId = btn.dataset.markBook;
      btn.after(whenBar);
      whenBar.hidden = false;
    });
  });

  document.querySelector('[data-map-when-ok]')?.addEventListener('click', () => {
    if (pendingBookId == null) return;
    const year = parseInt(yearSelect?.value, 10);
    // Midt i året: vi vet bare årstallet, og skal ikke late som vi vet dagen.
    applyBook(pendingBookId, Number.isFinite(year) ? Date.UTC(year, 6, 1) : Date.now());
    pendingBookId = null;
    if (whenBar) whenBar.hidden = true;
  });

  document.querySelector('[data-map-when-unknown]')?.addEventListener('click', () => {
    if (pendingBookId == null) return;
    applyBook(pendingBookId, null);
    pendingBookId = null;
    if (whenBar) whenBar.hidden = true;
  });
}
