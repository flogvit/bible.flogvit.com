// Making and changing a reading plan of one's own (#569): /leseplan/ny and
// /leseplan/egen/<id>/rediger. Every change is kept at once, as in a manuscript.

import { el } from './dom.js';
import { dragRows } from './drag-rows.js';
import { insertContent } from './insert-content.js';
import { langParam, localeHref, readStrings } from './locale.js';
import { addDays, chaptersOf, divide, MOST_DAYS, newPlan, ownPlan, placeRuns, savePlan } from './own-plans.js';
import { placePicker } from './place-picker.js';
import { refText } from './ref-text.js';
import { markSaved } from './saved-fields.js';
import { readJSON } from './store.js';
import { parseVerseListRef } from './verse-list.js';

const t = readStrings(document.body);
const root = document.querySelector('[data-plan-editor]');
const $ = (name) => root.querySelector(`[data-pe-${name}]`);

const { id } = root.dataset;
let plan = id ? ownPlan(id) : newPlan();

if (plan) start();
else {
  // Another device may have it: the sync brings it here.
  root.hidden = true;
  const empty = document.querySelector('[data-empty]');
  empty.hidden = false;
  document.addEventListener('bibel:sync-rebuilt', () => {
    if (plan || !(plan = ownPlan(id))) return;
    root.hidden = false;
    empty.hidden = true;
    start();
  });
}

function start() {
  const texts = refText(root);
  const { refBooks, placeLabel, readRef, refLabel, refTag } = texts;
  const name = $('name');
  const about = $('about');
  const list = $('days');
  const saved = $('saved');
  name.value = plan.name;
  about.value = plan.description;
  markSaved([name, about]);

  let kept = Boolean(id);
  const save = () => {
    if (!window.fvPlus?.has() || (!kept && !name.value.trim() && plan.readings.length === 0)) return;
    plan = savePlan({ ...plan, name: name.value.trim(), description: about.value.trim() });
    markSaved([name, about, ...list.querySelectorAll('[data-text]')]);
    if (!kept) history.replaceState(null, '', localeHref(`/leseplan/egen/${plan.id}/rediger`));
    kept = true;
    saved.textContent = t('ms.saved');
  };
  let waiting = 0;
  const saveSoon = () => {
    saved.textContent = '';
    clearTimeout(waiting);
    waiting = setTimeout(saveNow, 600);
  };
  const saveNow = () => {
    clearTimeout(waiting);
    waiting = 0;
    save();
  };
  name.addEventListener('input', saveSoon);
  about.addEventListener('input', saveSoon);
  addEventListener('pagehide', () => waiting && saveNow());

  // ---- books, divided ----
  const books = refBooks.map((b) => ({ id: b.id, chapters: b.chapters }));
  const boxes = [...root.querySelectorAll('[data-pe-book]')];
  const number = $('number');
  const parts = () => {
    const chapters = chaptersOf(boxes.filter((b) => b.checked).map((b) => Number(b.dataset.peBook)), books);
    const by = root.querySelector('[name="pace"]:checked').value;
    return { chapters, days: divide(chapters, { [by]: Number(number.value) }) };
  };
  const paintQuick = () => {
    for (const set of root.querySelectorAll('.pe-books')) {
      set.querySelector('[data-pe-all]').checked = [...set.querySelectorAll('[data-pe-book]')].every((b) => b.checked);
    }
    const { chapters, days } = parts();
    $('result').textContent = days.length ? t('op.result', { chapters: chapters.length, days: days.length }) : '';
    $('divide').disabled = days.length === 0;
  };
  $('quick').addEventListener('input', (e) => {
    if (e.target.matches('[data-pe-all]')) {
      for (const b of e.target.closest('fieldset').querySelectorAll('[data-pe-book]')) b.checked = e.target.checked;
    }
    if (e.target.name === 'pace') {
      number.value = e.target.value === 'days' ? '30' : '3';
      number.setAttribute('aria-label', t(e.target.value === 'days' ? 'op.byDays' : 'op.byChapters'));
    }
    paintQuick();
  });
  $('divide').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
    plan.readings = addDays(plan.readings, parts().days).slice(0, MOST_DAYS);
    for (const b of boxes) b.checked = false;
    paintQuick();
    $('quick').open = false;
    paint();
    saveNow();
    $('days-title').focus();
  });
  paintQuick();

  // ---- a list, one day a line ----
  const lines = $('list');
  const lists = [
    { name: t('nav.favorites'), refs: readJSON('bible-favorites', []).map((f) => ({ ...f, start: f.verse, end: f.toVerse })) },
    ...readJSON('bible-verse-lists', []).map((l) => ({
      name: l.name,
      refs: (l.refs ?? []).map(parseVerseListRef).filter(Boolean).map((r) => ({ ...r, bookId: refBooks.find((b) => b.slug === r.slug)?.id })),
    })),
  ].map((l) => ({ ...l, refs: l.refs.filter((r) => refBooks.some((b) => b.id === r.bookId)) })).filter((l) => l.refs.length > 0);
  $('from').hidden = lists.length === 0;
  $('from').append(...lists.map((l, i) => new Option(`${l.name} (${l.refs.length})`, String(i))));
  markSaved([$('from')]);
  $('from').addEventListener('change', () => {
    const refs = lists[Number($('from').value)]?.refs ?? [];
    $('from').value = '';
    const written = refs.map((r) => refLabel(refBooks.find((b) => b.id === r.bookId), r.chapter, r.start, r.end));
    lines.value = [lines.value.trimEnd(), ...written].filter(Boolean).join('\n');
    lines.focus();
  });
  $('list-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
    const answer = $('list-answer');
    const asked = lines.value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, MOST_DAYS - plan.readings.length);
    if (asked.length === 0) return;
    const days = [];
    try {
      for (const line of asked) {
        const { places, unknown } = await placesIn(line);
        if (unknown) return (answer.textContent = t('op.notPlace', { q: unknown }));
        days.push(places);
      }
    } catch {
      return (answer.textContent = t('op.noNet'));
    }
    plan.readings = addDays(plan.readings, days);
    lines.value = answer.textContent = '';
    $('by-list').open = false;
    paint();
    saveNow();
    $('days-title').focus();
  });

  // ---- the days, one open at a time ----
  let open = null;
  dragRows(list, '.pe-handle', (from, to) => {
    const others = plan.readings.filter((_, i) => i !== from);
    plan.readings = [...others.slice(0, to), plan.readings[from], ...others.slice(to)];
    paint();
    saveNow();
  });
  const what = (day) => placeRuns(day.chapters).map(placeLabel).join(' · ');

  function paint(focus) {
    $('none').hidden = plan.readings.length > 0;
    list.replaceChildren(...plan.readings.map((day, i) => row(day, i)));
    if (focus) list.querySelector(`[data-day="${open}"] ${focus}`)?.focus();
  }

  function row(day, i) {
    const li = el('li');
    li.dataset.day = day.day;
    const button = el('button', 'pe-head');
    button.type = 'button';
    button.setAttribute('aria-expanded', String(open === day.day));
    button.setAttribute('aria-label', [t('op.changeDay', { n: i + 1 }), what(day)].filter(Boolean).join(': '));
    const line = el('span', 'pe-what');
    const describe = () => {
      const text = (day.text ?? '').replace(/\[ref:[^\]]*\]/g, '').replace(/\[\w+:[^\]|]*\|?([^\]]*)\]/g, '$1').replace(/[#*]/g, '').trim();
      line.textContent = [what(day), text.length > 80 ? `${text.slice(0, 80)}…` : text].filter(Boolean).join(' · ') || t('op.emptyDay');
    };
    describe();
    button.append(el('span', 'pl-nr', t('is.offlineDay', { n: i + 1 })), line);
    button.addEventListener('click', () => {
      open = open === day.day ? null : day.day;
      paint();
      list.querySelector(`[data-day="${day.day}"] .pe-head`).focus();
    });
    const handle = el('span', 'pe-handle', '⠿');
    handle.setAttribute('aria-hidden', 'true');
    li.append(button, handle);
    if (open === day.day) li.append(fields(day, i, describe));
    return li;
  }

  function fields(day, i, describe) {
    const box = document.querySelector('[data-pe-day]').content.cloneNode(true).firstElementChild;
    const $$ = (s) => box.querySelector(s);
    const changed = (focus) => {
      paint(focus);
      saveNow();
    };

    const before = plan.readings[i - 1]?.chapters?.at(-1);
    const picker = placePicker($$('[data-pick]'), {
      day, books, start: (day.chapters?.at(-1) ?? before)?.bookId, t,
      onChange() {
        paintPlaces();
        describe();
        saveSoon();
      },
    });
    const paintPlaces = () => $$('[data-places]').replaceChildren(...placeRuns(day.chapters).map((run) => {
      const label = placeLabel(run);
      const chip = el('span', 'fl-chip pe-chip');
      const change = el('button', null, label);
      const remove = el('button', 'pe-x', '✕');
      change.type = remove.type = 'button';
      change.setAttribute('aria-label', t('op.changePlace', { place: label }));
      change.addEventListener('click', () => picker.open(run));
      remove.setAttribute('aria-label', t('op.removePlace', { place: label }));
      remove.addEventListener('click', () => {
        const gone = placesOf(run).map((p) => JSON.stringify(p));
        day.chapters = day.chapters.filter((p) => !gone.includes(JSON.stringify(p)));
        paintPlaces();
        picker.paint();
        describe();
        saveNow();
        ($$('.pe-x') ?? $$('[data-pick-book]')).focus();
      });
      chip.append(change, remove);
      return chip;
    }));
    paintPlaces();

    const input = $$('.pe-place input');
    $$('.pe-place').addEventListener('submit', async (e) => {
      e.preventDefault();
      const asked = input.value.trim();
      if (!asked) return;
      const answer = $$('[data-answer]');
      try {
        const { places, unknown } = await placesIn(asked);
        if (unknown) return (answer.textContent = t('op.notPlace', { q: unknown }));
        day.chapters = [...(day.chapters ?? []), ...places];
        changed('.pe-place input');
      } catch {
        answer.textContent = t('op.noNet');
      }
    });

    const text = $$('[data-text]');
    const setText = () => {
      day.text = text.value;
      describe();
    };
    text.value = day.text ?? '';
    markSaved([text]);
    text.addEventListener('input', () => {
      setText();
      saveSoon();
    });

    insertContent($$('[data-insert]'), {
      t, texts,
      onInsert(put) {
        // Where the writing was, on lines of its own.
        const [before, after] = [text.value.slice(0, text.selectionStart).trimEnd(), text.value.slice(text.selectionEnd).trimStart()];
        text.value = [before, put, after].filter(Boolean).join('\n\n');
        text.selectionStart = text.selectionEnd = [before, put].filter(Boolean).join('\n\n').length;
        setText();
        saveNow();
      },
    });

    const move = (to, focus) => {
      const others = plan.readings.filter((d) => d !== day);
      plan.readings = [...others.slice(0, to), day, ...others.slice(to)];
      changed(focus);
    };
    $$('[data-earlier]').disabled = i === 0;
    $$('[data-later]').disabled = i === plan.readings.length - 1;
    $$('[data-earlier]').addEventListener('click', () => move(i - 1, i === 1 ? '[data-later]' : '[data-earlier]'));
    $$('[data-later]').addEventListener('click', () => move(i + 1, i + 2 === plan.readings.length ? '[data-earlier]' : '[data-later]'));
    $$('[data-remove]').addEventListener('click', () => {
      plan.readings = plan.readings.filter((d) => d !== day);
      open = null;
      changed();
      $('days-title').focus();
    });
    return box;
  }

  /** What a run on the page stands for in the day. */
  const placesOf = ({ to, ...p }) => (p.start ? [p] : Array.from({ length: to - p.chapter + 1 }, (_, i) => ({ bookId: p.bookId, chapter: p.chapter + i })));

  /** «Joh 3,16; Sal 23» → `{ places }`, or `{ unknown }`: the first part that is no place. */
  async function placesIn(written) {
    const places = [];
    for (const part of written.split(';').map((s) => s.trim()).filter(Boolean)) {
      const found = await placesFor(part);
      if (!found) return { unknown: part };
      places.push(...found);
    }
    return { places };
  }

  /** «John 3», «John 3–5» or «John 3:16–21» → places, or null when it is none. */
  async function placesFor(written) {
    // Written as the page writes it, the server need not be asked.
    const verses = readRef(written);
    if (verses && verses.chapter <= verses.book.chapters) return [{ bookId: verses.book.id, chapter: verses.chapter, start: verses.start, end: verses.end }];
    const chapters = /^(.*\S\s+)(\d+)\s*[-–]\s*(\d+)$/.exec(written);
    const res = await fetch(`/api/reference?q=${encodeURIComponent(chapters ? chapters[1] + chapters[2] : written)}&${langParam()}`);
    if (!res.ok) throw new Error(String(res.status));
    const r = (await res.json()).reference;
    const book = r && refBooks.find((b) => b.id === r.book.id);
    if (!book || r.chapter > book.chapters) return null;
    if (!chapters) {
      if (!r.verseStart) return [{ bookId: book.id, chapter: r.chapter }];
      return [{ bookId: book.id, chapter: r.chapter, start: r.verseStart, end: Math.max(r.verseStart, r.verseEnd || 0) }];
    }
    const to = Number(chapters[3]);
    return to < r.chapter || to > book.chapters ? null : placesOf({ bookId: book.id, chapter: r.chapter, to });
  }

  $('add').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
    if (plan.readings.length >= MOST_DAYS) return;
    plan.readings = addDays(plan.readings, [[]]);
    open = plan.readings.at(-1).day;
    paint('[data-pick-book]');
    saveNow();
  });
  $('done').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
    saveNow();
    location.href = localeHref(kept ? `/leseplan/egen/${plan.id}` : '/leseplan');
  });
  paint();
}
