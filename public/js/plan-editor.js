// Making and changing a reading plan of one's own (#569): /leseplan/ny and
// /leseplan/egen/<id>/rediger. Every change is kept at once, as in a manuscript.

import { el } from './dom.js';
import { langParam, localeHref, readStrings } from './locale.js';
import { addDays, chaptersOf, divide, MOST_DAYS, newPlan, ownPlan, placeRuns, savePlan } from './own-plans.js';
import { refText } from './ref-text.js';
import { markSaved } from './saved-fields.js';
import { readJSON } from './store.js';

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
  const { refBooks, placeLabel } = refText(root);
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

  // ---- the days, one open at a time ----
  let open = null;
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
      const text = (day.text ?? '').replace(/[#*]|\[ref:[^\]]*\]/g, '').trim();
      line.textContent = [what(day), text.length > 80 ? `${text.slice(0, 80)}…` : text].filter(Boolean).join(' · ') || t('op.emptyDay');
    };
    describe();
    button.append(el('span', 'pl-nr', t('is.offlineDay', { n: i + 1 })), line);
    button.addEventListener('click', () => {
      open = open === day.day ? null : day.day;
      paint();
      list.querySelector(`[data-day="${day.day}"] .pe-head`).focus();
    });
    li.append(button);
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

    $$('[data-places]').replaceChildren(...placeRuns(day.chapters).map((run) => {
      const label = placeLabel(run);
      const chip = el('button', 'fl-chip', `${label} ✕`);
      chip.type = 'button';
      chip.setAttribute('aria-label', t('op.removePlace', { place: label }));
      chip.addEventListener('click', () => {
        const gone = placesOf(run).map((p) => JSON.stringify(p));
        day.chapters = day.chapters.filter((p) => !gone.includes(JSON.stringify(p)));
        changed('.pe-place input');
      });
      return chip;
    }));

    const input = $$('.pe-place input');
    $$('.pe-place').addEventListener('submit', async (e) => {
      e.preventDefault();
      const asked = input.value.trim();
      if (!asked) return;
      const answer = $$('[data-answer]');
      try {
        const found = [];
        for (const part of asked.split(';').map((s) => s.trim()).filter(Boolean)) {
          const places = await placesFor(part);
          if (!places) return (answer.textContent = t('op.notPlace', { q: part }));
          found.push(...places);
        }
        day.chapters = [...(day.chapters ?? []), ...found];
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

    const manuscripts = readJSON('bible-devotionals', []);
    const choose = $$('[data-manuscript]');
    choose.hidden = manuscripts.length === 0;
    for (const m of manuscripts) choose.append(new Option(m.title || t('is.untitled'), m.id));
    choose.addEventListener('change', () => {
      const m = manuscripts.find((d) => d.id === choose.value);
      choose.value = '';
      const written = m && ((m.versions ?? []).find((v) => !v.locked) ?? m.versions?.[0])?.content;
      if (!written) return;
      text.value = [text.value.trimEnd(), written].filter(Boolean).join('\n\n');
      setText();
      saveNow();
      text.focus();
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

  /** «John 3», «John 3–5» or «John 3:16–21» → places, or null when it is none. */
  async function placesFor(written) {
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
    paint('.pe-place input');
    saveNow();
  });
  $('done').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.readingPlan'))) return;
    saveNow();
    location.href = localeHref(kept ? `/leseplan/egen/${plan.id}` : '/leseplan');
  });
  paint();
}
