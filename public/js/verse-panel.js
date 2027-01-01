// The verse panel of the chapter page (#337): a press anywhere in a verse opens
// it. On a phone it is a sheet at the bottom that leaves the text in reach; from
// 1100 px it stands in the right column instead of the study panel, so the text
// does not move. What there is about the verse is fetched from `/vers/<ref>`,
// the page the verse number leads to; the reader's own (favourite, note, lists,
// topics, manuscripts) is in this browser.
//
// The panel's markup is src/views/verse-panel.tsx.

import './verse-rows.js';
import { hideCommentariesTurnedOff } from './commentary-render.js';
import { hideMediaTurnedOff } from './media.js';
import { el, WIDE } from './dom.js';
import { shareOrCopy } from './share.js';
import { hasPlus } from './fv-auth.js';
import { intlLocale, localeHref, readStrings } from './locale.js';
import { readJSON, writeJSON } from './store.js';
import { markSaved } from './saved-fields.js';
import { initTagging } from './tagging.js';
import { isFavorite, pressFavorite } from './favorites.js';
import { addDays, ownPlan, ownPlans, savePlan } from './own-plans.js';
import { verseHash } from './verse-hash.js';
import { withRef } from './verse-list.js';
import { initVerseCut } from './verse-cut.js';
import { initVerseDrag } from './verse-drag.js';

const t = readStrings(document.body);

const KEYS = {
  favorites: 'bible-favorites',
  notes: 'bible-notes',
  settings: 'bible-settings',
  devotionals: 'bible-devotionals',
  verseLists: 'bible-verse-lists',
  verseVersions: 'bible-verse-versions',
};

// ── What the server has about a verse ──────────────────────────────

const fetched = new Map();

/** `/vers/<ref>` for the verse, with the reader's choices. */
function detailsAddress(verse) {
  const { form, value, href } = verse.querySelector('[data-verse-open]');
  // A page the browser kept from before #332 has a link here.
  if (href) return href;
  const query = String(new URLSearchParams(new FormData(form)));
  return `${form.action}/${encodeURIComponent(value)}${query && `?${query}`}`;
}

/** The rows of `/vers/<ref>`, once per verse and page. Rejects when they cannot be had. */
function rowsOf(verse) {
  const href = detailsAddress(verse);
  if (!fetched.has(href)) {
    const rows = fetch(href)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.text();
      })
      .then((html) => {
        const box = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-verse-rows]');
        if (!box) throw new Error('no rows');
        return box;
      });
    // A failure is not remembered: the next press tries again.
    rows.catch(() => fetched.delete(href));
    fetched.set(href, rows);
  }
  return fetched.get(href);
}

// ── The verse in the page ──────────────────────────────────────────

const plainOf = (verse) => verse.querySelector('[data-verse-plain]');

/** The words of the verse, without the Strong's numbers between them. */
function textOf(verse) {
  const copy = plainOf(verse).cloneNode(true);
  copy.querySelectorAll('.strongs-num').forEach((n) => n.remove());
  return copy.textContent.trim();
}

function keyOf(verse) {
  const [bookId, chapter, n] = verse.dataset.verseId.split('-').map(Number);
  return { bookId, chapter, verse: n };
}

const sameVerse = (a, b) => a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse;

/** The address of the verses in this chapter, with the edition when it is one others can open. */
function addressOf({ start, end }) {
  const url = new URL(location.pathname, location.origin);
  const bible = new URLSearchParams(location.search).get('bible');
  if (bible && !bible.startsWith('user:')) url.searchParams.set('bible', bible);
  url.hash = verseHash(start, end);
  return url.href;
}

// ── A saved alternative version ('bible-verse-versions': {'40-1-1': index}) ─

const standard = new Map();

function showVersion(verse, text) {
  const plain = plainOf(verse);
  if (!standard.has(verse)) standard.set(verse, [...plain.childNodes]);
  plain.replaceChildren(...(text == null ? standard.get(verse) : [text]));
}

const versionTexts = (box) => {
  const versions = box.querySelector('[data-versions]');
  return versions ? JSON.parse(versions.dataset.versions) : [];
};

/** Put the versions the reader has chosen before into the text. Only those verses are fetched. */
function applySavedVersions() {
  for (const [key, index] of Object.entries(readJSON(KEYS.verseVersions, {}) || {})) {
    const verse = document.querySelector(`.verse[data-verse-id="${CSS.escape(key)}"]`);
    if (!verse || index === '' || index == null) continue;
    rowsOf(verse).then(
      (box) => showVersion(verse, versionTexts(box)[Number(index)]),
      () => {}, // The standard text stands.
    );
  }
}

// ── The panel ──────────────────────────────────────────────────────

/**
 * @param {{ isRead: (n: number) => boolean, markRead: (nums: number[]) => void }} tracking
 */
export function initVersePanel(tracking) {
  const panel = document.querySelector('[data-verse-panel]');
  const verses = document.querySelector('[data-verses]');
  if (!panel || !verses) return;
  const settings = () => readJSON(KEYS.settings, {}) || {};
  const own = (name) => panel.querySelector(`[data-own="${name}"]`);
  const status = panel.querySelector('[data-verse-status]');
  const drills = panel.querySelector('[data-verse-drills]');
  const actions = Object.fromEntries([...panel.querySelectorAll('[data-verse-action]')].map((b) => [b.dataset.verseAction, b]));
  const labels = new Map(Object.values(actions).map((b) => [b, b.querySelector('[data-action-label]').textContent]));
  // A page the browser kept from before #615 has no box for the text: it is made, and not seen.
  const [cutBox, cutRef, cutAll] = ['cut', 'cut-ref', 'cut-all'].map((name) => panel.querySelector(`[data-${name}]`) ?? el('div'));
  const cut = initVerseCut(cutBox, paintCut);
  const label = (button, text) => (button.querySelector('[data-action-label]').textContent = text ?? labels.get(button));
  const wide = window.matchMedia(WIDE);
  let current = null;
  /** The last verse that is taken with. The same as `current` when it is one verse. */
  let last = null;
  const more = panel.querySelector('[data-verse-more]');
  const fewer = panel.querySelector('[data-verse-fewer]');

  /** The verse beside this one, in the same chapter. An edition can number a verse into the next one. */
  function beside(verse, step) {
    const all = [...verses.querySelectorAll('.verse')];
    const other = all[all.indexOf(verse) + step];
    if (!other) return null;
    const [a, b] = [keyOf(verse), keyOf(other)];
    return a.bookId === b.bookId && a.chapter === b.chapter && (b.verse - a.verse) * step > 0 ? other : null;
  }
  /** The verses from one to another, in the order they stand, as far as they follow each other. */
  function span(from, to) {
    const all = [...verses.querySelectorAll('.verse')];
    const step = all.indexOf(to) < all.indexOf(from) ? -1 : 1;
    const out = [from];
    while (out.at(-1) !== to) {
      const next = beside(out.at(-1), step);
      if (!next) break;
      out.push(next);
    }
    return step < 0 ? out.reverse() : out;
  }
  const chosen = () => (current ? span(current, last) : []);
  const placeNow = () => {
    const { bookId, chapter, verse } = keyOf(current);
    return { bookId, chapter, start: verse, end: keyOf(last).verse };
  };
  /** The name of some verses after the name of the first, «Johannes 3,16» or «Joh 3,16». */
  const named = (name, from = current, to = last) => (to === from ? name : `${name}${panel.dataset.dash}${keyOf(to).verse}`);
  /** «joh-3-16», «joh-3-16-17»: how lists and manuscripts name what is chosen. */
  const savedRef = () => {
    const { chapter, start, end } = placeNow();
    return `${document.body.dataset.bookSlug}-${chapter}-${start}${end > start ? `-${end}` : ''}`;
  };

  if (!document.body.dataset.userBible) applySavedVersions();

  // ---- open and close ----

  const place = () => {
    if (panel.hidden || !panel.showPopover) return;
    const shown = panel.matches(':popover-open');
    if (wide.matches && shown) panel.hidePopover();
    else if (!wide.matches && !shown) panel.showPopover();
  };
  wide.addEventListener('change', place);

  /** The marked verses are these, and no others. */
  function paint(some) {
    for (const it of verses.querySelectorAll('.verse.is-open')) if (!some.includes(it)) it.classList.remove('is-open');
    for (const it of some) it.classList.add('is-open');
  }
  function mark() {
    paint(chosen());
    for (const it of verses.querySelectorAll('[data-verse-open][aria-expanded="true"]')) it.setAttribute('aria-expanded', 'false');
    current?.querySelector('[data-verse-open]').setAttribute('aria-expanded', 'true');
    drag.place();
  }

  function close() {
    if (!current) return;
    const verse = current;
    const hadFocus = panel.contains(document.activeElement);
    current = last = null;
    mark();
    if (panel.hidePopover && panel.matches(':popover-open')) panel.hidePopover();
    panel.hidden = true;
    if (hadFocus) verse.querySelector('[data-verse-open]').focus({ preventScroll: true });
  }

  /** The sheet must not cover the verse it is about; the top of the verse stays on the screen. */
  function uncover(verse) {
    if (wide.matches) return;
    const { top, bottom } = verse.getBoundingClientRect();
    const header = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
    // offsetTop is where the sheet ends up; its box is still on the way there.
    const covered = bottom + 30 - panel.offsetTop; // With room for the handle at the end.
    if (covered > 0) window.scrollBy({ top: Math.max(0, Math.min(covered, top - header - 8)) });
  }
  // The sheet grows when its rows arrive and when one is opened.
  new ResizeObserver(() => current && uncover(last)).observe(panel);

  // ---- several verses together (#564) ----

  /** What will be copied: the text as it was cut, and where it stands. */
  function quoted() {
    const { text, first, last: end } = cut.left();
    if (first === null) return null;
    const some = chosen();
    const [from, to] = [some[first], some[end]];
    const ref = named(from.dataset.ref, from, to);
    return { ref, text: `${text} (${ref})`, place: { ...placeNow(), start: keyOf(from).verse, end: keyOf(to).verse } };
  }
  function paintCut() {
    const now = quoted();
    cutRef.textContent = now ? `(${now.ref})` : '';
    cutAll.hidden = !cut.isCut();
    actions.copy.disabled = actions.share.disabled = !now;
    label(actions.copy);
    status.textContent = '';
    paintManuscripts();
  }
  cutAll.addEventListener('click', () => {
    cut.restore();
    actions.copy.focus({ preventScroll: true }); // The button that was pressed is gone.
  });
  const showCut = () => {
    cut.show(chosen().map((v) => ({ id: v.dataset.verseId, text: textOf(v) })));
    paintCut();
  };

  /** The name of what is chosen, and the buttons that take the next verse with or leave the last one out. */
  function paintChosen() {
    panel.querySelector('[data-verse-title]').textContent = named(current.querySelector('[data-verse-open]').getAttribute('aria-label'));
    panel.classList.toggle('is-passage', last !== current);
    const next = beside(last, 1);
    more.hidden = !next;
    fewer.hidden = last === current;
    if (next) more.querySelector('span').textContent = t('rd.withVerse', { n: keyOf(next).verse });
    fewer.querySelector('span').textContent = t('rd.withoutVerse', { n: keyOf(last).verse });
    showCut(); // First: a new manuscript begins with what is left of it.
    paintOwn();
  }
  function choose(verse) {
    last = verse;
    mark();
    paintChosen();
    // The button that was pressed can be gone: at the end of the chapter, and back at one verse.
    if (document.activeElement?.hidden) (more.hidden ? fewer : more).focus({ preventScroll: true });
    uncover(last);
  }
  more.addEventListener('click', () => choose(beside(last, 1)));
  fewer.addEventListener('click', () => choose(beside(last, -1)));

  /** Dragged over, or pressed with shift: these verses, and no others. */
  function chooseAll(some) {
    if (some[0] === current) choose(some.at(-1));
    else open(some[0], false, some.at(-1));
  }

  function open(verse, byKeyboard, to = verse) {
    // What was taken away stays away while the same choice grows or shrinks.
    if (!chosen().some((v) => span(verse, to).includes(v))) cut.forget();
    current = verse;
    last = to;
    mark();
    const title = panel.querySelector('[data-verse-title]');
    status.textContent = '';
    panel.querySelectorAll('[data-fetched]').forEach((n) => n.remove());
    panel.querySelectorAll('details[open]').forEach((d) => (d.open = false));
    paintChosen();
    panel.hidden = false;
    place();
    drills.scrollTop = 0;
    if (byKeyboard) title.focus({ preventScroll: true });
    uncover(last);

    const waiting = setTimeout(() => current === verse && (status.textContent = t('common.loading')), 400);
    rowsOf(verse)
      .then(
        (box) => current === verse && showRows(verse, box),
        () => current === verse && (status.textContent = t('rd.detailsFailed')),
      )
      .finally(() => clearTimeout(waiting));
  }

  function showRows(verse, box) {
    status.textContent = '';
    const rows = [...box.children].map((row) => document.importNode(row, true));
    rows.forEach((row) => row.setAttribute('data-fetched', ''));
    status.after(...rows);
    const s = settings();
    hideCommentariesTurnedOff(s, panel);
    hideMediaTurnedOff(s, panel);
    const drop = (id) => panel.querySelector(`[data-fetched][data-block-id="${id}"]`)?.remove();
    if (s.showVerseFootnotes === false) drop('footnotes');
    if (s.showOriginalText === false) drop('original');
    // Footnotes and versions belong to our own text, not to an uploaded one.
    if (document.body.dataset.userBible) ['footnotes', 'versions'].forEach(drop);

    const key = verse.dataset.verseId;
    const texts = versionTexts(panel);
    const saved = (readJSON(KEYS.verseVersions, {}) || {})[key];
    const radios = panel.querySelectorAll('[data-version-radio]');
    radios.forEach((radio) => {
      radio.checked = radio.value === String(saved ?? '');
      radio.addEventListener('change', () => {
        if (!window.fvPlus?.gate(t('about.lbl.versions'))) {
          radio.checked = false;
          panel.querySelector(`[data-version-radio][value="${saved ?? ''}"]`).checked = true;
          return;
        }
        showVersion(verse, radio.value === '' ? null : texts[Number(radio.value)]);
        cut.forget(); // Other words.
        showCut();
        const all = readJSON(KEYS.verseVersions, {}) || {};
        if (radio.value === '') delete all[key];
        else all[key] = radio.value;
        writeJSON(KEYS.verseVersions, all);
        markSaved(radios);
      });
    });
    markSaved(radios);
  }

  panel.querySelector('[data-verse-close]').addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current && !document.querySelector('dialog[open], [popover="auto"]:popover-open')) close();
  });

  const verseAt = (e) => (e.target instanceof Element ? e.target.closest('.verse') : null);
  verses.addEventListener('click', (e) => {
    const verse = verseAt(e);
    if (!verse || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const number = e.target.closest('[data-verse-open]');
    if (!number && (e.target.closest('a, button, input, audio') || !getSelection().isCollapsed)) return;
    e.preventDefault();
    if (settings().showVerseDetails === false) return;
    if (verse === current && last === current) close();
    else open(verse, number !== null && e.detail === 0);
  });
  // The rows are on their way before the finger is lifted.
  verses.addEventListener('pointerdown', (e) => {
    const verse = verseAt(e);
    if (verse && settings().showVerseDetails !== false) rowsOf(verse).catch(() => {});
  });

  const drag = initVerseDrag(verses, {
    on: () => settings().showVerseDetails !== false,
    chosen,
    span,
    paint,
    choose: chooseAll,
    floor: () => (current && !wide.matches ? panel.offsetTop : innerHeight),
  });

  // ---- copy and share: free ----

  async function copy(button, text) {
    try {
      await navigator.clipboard.writeText(text);
      label(button, t('fl.copied'));
      status.textContent = t('fl.copied');
    } catch {
      status.textContent = t('fl.copyFailed');
    }
  }
  actions.copy.addEventListener('click', () => copy(actions.copy, quoted().text));
  actions.share.addEventListener('click', () => {
    const { ref, text, place: where } = quoted();
    shareOrCopy({ title: ref, text, url: addressOf(where) }, (url) => copy(actions.share, url));
  });
  // Ctrl/Cmd and C takes what is chosen, when nothing else is marked.
  document.addEventListener('copy', (e) => {
    const now = current && quoted();
    if (!now || !getSelection().isCollapsed || document.activeElement?.matches('input, textarea, [contenteditable]')) return;
    e.clipboardData.setData('text/plain', now.text);
    e.preventDefault();
    label(actions.copy, t('fl.copied'));
    status.textContent = t('fl.copied');
  });

  // ---- the reader's own: plus ----

  const openRow = (row) => {
    row.hidden = false;
    row.open = true;
  };

  actions.favorite.addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.favorites'))) return;
    writeJSON(KEYS.favorites, pressFavorite(readJSON(KEYS.favorites, []), placeNow()));
    paintFavorite();
  });
  actions.note.addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.notes'))) return;
    openRow(own('note'));
    noteInput.focus();
  });
  actions.lists.addEventListener('click', () => {
    if (window.fvPlus?.gate(t('nav.verseLists'))) openRow(own('lists'));
  });

  const paintFavorite = () => actions.favorite.setAttribute('aria-pressed', String(isFavorite(readJSON(KEYS.favorites, []), placeNow())));
  function paintOwn() {
    Object.values(actions).forEach((b) => label(b));
    paintFavorite();
    paintNotes();
    paintLists();
    paintPlans();
    paintTopics();
    paintManuscripts();
    paintRead();
  }

  // Notes ('bible-notes': [{id, bookId, chapter, verse, content, createdAt, updatedAt}])
  const noteInput = panel.querySelector('[data-note-input]');
  const noteAdd = panel.querySelector('[data-note-add]');
  function paintNotes() {
    const list = panel.querySelector('[data-notes-list]');
    const notes = readJSON(KEYS.notes, []).filter((n) => sameVerse(n, keyOf(current)));
    own('note').hidden = notes.length === 0 && !own('note').open;
    list.replaceChildren(
      ...notes
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map((n) => {
          const card = el('div', 'note-item');
          const meta = el('div', 'note-meta', new Date(n.updatedAt).toLocaleDateString(intlLocale()));
          const del = el('button', 'note-delete', t('is.delete'));
          del.type = 'button';
          del.addEventListener('click', () => {
            writeJSON(KEYS.notes, readJSON(KEYS.notes, []).filter((x) => x.id !== n.id));
            paintNotes();
          });
          meta.append(del);
          card.append(el('p', 'note-content', n.content), meta);
          return card;
        }),
    );
  }
  noteInput.addEventListener('input', () => (noteAdd.disabled = noteInput.value.trim() === ''));
  noteAdd.addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.notes'))) return;
    const now = Date.now();
    const note = { id: `note-${now}`, ...keyOf(current), content: noteInput.value.trim(), createdAt: now, updatedAt: now };
    writeJSON(KEYS.notes, [...readJSON(KEYS.notes, []), note]);
    noteInput.value = '';
    noteAdd.disabled = true;
    paintNotes();
  });

  // Lists ('bible-verse-lists': [{id, name, refs: ['joh-3-16'], …}]) (#133): the
  // verse is in a list or not, and the same verse twice is one verse.
  function paintLists() {
    const ref = savedRef();
    const lists = readJSON(KEYS.verseLists, []);
    own('lists').hidden = !lists.some((l) => (l.refs || []).includes(ref));
    panel.querySelector('[data-verse-lists-empty]').hidden = lists.length > 0;
    panel.querySelector('[data-verse-lists-items]').replaceChildren(
      ...lists
        .slice()
        .sort((a, b) => String(a.name).localeCompare(String(b.name)))
        .map((l) => {
          const option = el('label', 'vd-list-option');
          const box = el('input');
          box.type = 'checkbox';
          box.checked = (l.refs || []).includes(ref);
          markSaved([box]);
          box.addEventListener('change', () => {
            if (!window.fvPlus?.gate(t('nav.verseLists'))) {
              box.checked = !box.checked;
              return;
            }
            const all = readJSON(KEYS.verseLists, []);
            writeJSON(KEYS.verseLists, all.map((x) => (x.id === l.id ? withRef(x, ref, box.checked) : x)));
            markSaved([box]);
          });
          option.append(box, el('span', null, l.name));
          return option;
        }),
    );
  }

  // Reading plans of the reader's own (#582): what is chosen is read on a day after the others, or on the last.
  const said = panel.querySelector('[data-plans-said]');
  function paintPlans() {
    own('plans').hidden = !hasPlus();
    said.textContent = '';
    const put = (id, change) => {
      if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
      const plan = ownPlan(id);
      if (!plan) return;
      const { readings } = savePlan({ ...plan, readings: change(plan.readings) });
      listPlans();
      said.textContent = t('op.isIn', { n: readings.length, name: plan.name || t('is.untitled') });
    };
    const button = (text, act) => {
      const b = el('button', 'fl-action', text);
      b.type = 'button';
      b.addEventListener('click', act);
      return b;
    };
    const listPlans = () => panel.querySelector('[data-plans-list]').replaceChildren(...ownPlans().sort((a, b) => b.updatedAt - a.updatedAt).map((p) => {
      const row = el('div', 'vd-plan');
      const n = p.readings.length;
      const { start, end } = placeNow();
      const here = { ...keyOf(current), start, end };
      delete here.verse;
      row.append(el('p', null, p.name || t('is.untitled')), button(t('op.asNewDay'), () => put(p.id, (days) => addDays(days, [[here]]))));
      if (n > 0) row.append(button(t('op.onDay', { n }), () => put(p.id, (days) => days.map((d, i) => (i === days.length - 1 ? { ...d, chapters: [...(d.chapters ?? []), here] } : d)))));
      return row;
    }));
    listPlans();
  }

  function paintTopics() {
    const box = own('topics').querySelector('.item-tagging');
    box.dataset.itemId = current.dataset.verseId;
    box.replaceChildren();
    initTagging(box);
    own('topics').hidden = !hasPlus() && !box.querySelector('.tagging-tag');
  }

  // Manuscripts ('bible-devotionals', verses: ['joh-3-16'])
  function paintManuscripts() {
    const ref = savedRef();
    const found = readJSON(KEYS.devotionals, []).filter((d) => (d.verses || []).includes(ref));
    own('manuscripts').hidden = !hasPlus() && found.length === 0;
    // A part of the text goes along after #, where no server sees it.
    const words = cut.isCut() ? quoted()?.text : null;
    panel.querySelector('[data-manuscript-new]').href = localeHref(`/manuskripter/ny?vers=${ref}${words ? `#tekst=${encodeURIComponent(words)}` : ''}`);
    panel.querySelector('[data-devotionals-list]').replaceChildren(
      ...found.map((d) => {
        const link = el('a', 'fl-link', d.title || t('is.untitled'));
        link.href = localeHref(`/manuskripter/${d.slug}`);
        return link;
      }),
    );
  }

  const read = panel.querySelector('[data-verse-read-toggle]');
  function paintRead() {
    const on = chosen().every((v) => tracking.isRead(keyOf(v).verse));
    read.hidden = !hasPlus();
    read.setAttribute('aria-pressed', String(on));
    read.textContent = t(on ? 'rd.read' : 'rd.markRead');
  }
  read.addEventListener('click', () => {
    tracking.markRead(chosen().map((v) => keyOf(v).verse));
    paintRead();
  });
}
