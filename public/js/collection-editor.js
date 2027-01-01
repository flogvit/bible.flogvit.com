// Making and changing a collection of manuscripts (#688): /manuskripter/samling/ny and
// /manuskripter/samling/<id>/rediger. Every change is kept at once. A whole book that is pasted in is
// divided by divide-text.js, and kept only when the one who pasted it has seen the parts.

import { collectionPath, nameOf, partPath } from './collection-views.js';
import { collections, findCollection, makeManuscripts, MOST_PARTS, newCollection, partsOf, saveCollection, shelf } from './collections.js';
import { divideText, fromHtml, hasHeadings, joinParts, linesToDivide, splitPart, waysToDivide, wordsIn } from './divide-text.js';
import { el } from './dom.js';
import { dragRows } from './drag-rows.js';
import { openSheet } from './felles.js';
import { localeHref, readStrings } from './locale.js';
import { refText } from './ref-text.js';
import { markSaved } from './saved-fields.js';

const t = readStrings(document.body);
const ADD = { book: 'co.bookAdd', series: 'co.seriesAdd', study: 'co.studyAdd' };
const root = document.querySelector('[data-collection-editor]');
const $ = (name) => root.querySelector(`[data-co-${name}]`);
const { id } = root.dataset;
let collection = id ? findCollection(id) : newCollection();

if (collection) start();
else {
  // Another device may have it: the sync brings it here.
  root.hidden = true;
  const empty = document.querySelector('[data-empty]');
  empty.hidden = false;
  document.addEventListener('bibel:sync-rebuilt', () => {
    if (collection || !(collection = findCollection(id))) return;
    root.hidden = false;
    empty.hidden = true;
    start();
  });
}

function button(text, press, cls = 'fl-action') {
  const own = el('button', cls, text);
  own.type = 'button';
  own.addEventListener('click', press);
  return own;
}

function start() {
  const { versesIn } = refText(root);
  const name = $('name');
  const about = $('about');
  const list = $('list');
  const saved = $('saved');
  const kinds = [...root.querySelectorAll('[name="kind"]')];
  name.value = collection.name;
  about.value = collection.description ?? '';
  for (const kind of kinds) kind.checked = kind.value === collection.kind;
  markSaved([name, about, ...kinds]);

  let kept = Boolean(id);
  const save = () => {
    if (!window.fvPlus?.has() || (!kept && !name.value.trim() && collection.parts.length === 0)) return;
    const next = { ...collection, name: name.value.trim(), description: about.value.trim(), kind: kinds.find((k) => k.checked)?.value ?? 'book' };
    const done = saveCollection(next);
    if (!done) return (saved.textContent = t('co.noRoom'));
    collection = done;
    markSaved([name, about, ...kinds]);
    if (!kept) history.replaceState(null, '', collectionPath(collection, '/rediger'));
    kept = true;
    saved.textContent = t('ms.saved');
  };
  let waiting = 0;
  const saveNow = () => {
    clearTimeout(waiting);
    waiting = 0;
    save();
  };
  const saveSoon = () => {
    saved.textContent = '';
    clearTimeout(waiting);
    waiting = setTimeout(saveNow, 600);
  };
  name.addEventListener('input', saveSoon);
  about.addEventListener('input', saveSoon);
  const paintAdd = () => ($('add').textContent = t(ADD[kinds.find((k) => k.checked)?.value ?? 'book']));
  for (const kind of kinds) kind.addEventListener('change', () => {
    paintAdd();
    saveNow();
  });
  addEventListener('pagehide', () => waiting && saveNow());

  // ---- the parts, one open at a time ----
  let open = null;
  // A part that has not come to this browser yet has no row, and keeps its place among the others.
  const move = (dev, to) => {
    const shown = partsOf(collection).map((d) => d.id);
    const order = shown.filter((part) => part !== dev.id);
    order.splice(to, 0, dev.id);
    collection.parts = collection.parts.map((part) => (shown.includes(part) ? order.shift() : part));
  };
  dragRows(list, '.pe-handle', (from, to) => {
    move(partsOf(collection)[from], to);
    paint();
    saveNow();
  });

  function paint(focus) {
    const parts = partsOf(collection);
    $('none').hidden = parts.length > 0;
    list.replaceChildren(...parts.map((dev, i) => row(dev, i, parts.length)));
    if (focus) list.querySelector(focus)?.focus();
    paintHave();
  }
  const put = (ids) => {
    const room = MOST_PARTS - collection.parts.length;
    if (ids.length > room) return false;
    collection.parts = [...collection.parts, ...ids];
    return true;
  };

  function row(dev, i, of) {
    const li = el('li');
    const isOpen = open === dev.id;
    const head = button('', () => {
      open = isOpen ? null : dev.id;
      paint(`li:nth-child(${i + 1}) .pe-head`);
    }, 'pe-head');
    head.setAttribute('aria-expanded', String(isOpen));
    head.append(el('span', 'pl-nr', String(i + 1)), el('span', 'pe-what', nameOf(dev)));
    const handle = el('span', 'pe-handle', '⠿');
    handle.setAttribute('aria-hidden', 'true');
    li.append(head, handle);
    if (!isOpen) return li;
    const act = el('div', 'pe-do pe-day');
    const write = el('a', 'fl-action is-main', t('common.edit'));
    write.href = partPath(collection, dev, '/rediger');
    const to = (at, cls) => button(t(cls === 'co-up' ? 'op.earlier' : 'op.later'), () => {
      move(dev, at);
      const isLast = cls === 'co-up' ? at === 0 : at === of - 1;
      paint(`li:nth-child(${at + 1}) .${isLast ? (cls === 'co-up' ? 'co-down' : 'co-up') : cls}`);
      saveNow();
    }, `fl-action ${cls}`);
    const [up, down] = [to(i - 1, 'co-up'), to(i + 1, 'co-down')];
    up.disabled = i === 0;
    down.disabled = i === of - 1;
    act.append(write, up, down, button(t('co.takeOut'), () => {
      collection.parts = collection.parts.filter((part) => part !== dev.id);
      open = null;
      paint();
      saveNow();
      $('contents').focus();
    }));
    li.append(act);
    return li;
  }

  $('add').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
    if (!kept && !name.value.trim()) name.value = t('is.untitled');
    saveNow();
    if (kept) location.href = localeHref(`/manuskripter/ny?samling=${encodeURIComponent(collection.id)}`);
  });

  // ---- manuscripts one has ----
  function paintHave() {
    const now = [...collections().filter((c) => c.id !== collection.id), collection];
    const alone = shelf(undefined, now).alone.sort((a, b) => b.updatedAt - a.updatedAt);
    $('have').hidden = alone.length === 0;
    $('have-list').replaceChildren(...alone.map((dev) => {
      const label = el('label', 'co-have');
      const box = el('input');
      box.type = 'checkbox';
      box.value = dev.id;
      label.append(box, el('span', null, nameOf(dev)));
      return label;
    }));
  }
  $('put-in').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
    const ids = [...$('have-list').querySelectorAll(':checked')].map((box) => box.value);
    if (ids.length === 0) return;
    if (!put(ids)) return ($('have-said').textContent = t('co.full', { n: MOST_PARTS }));
    $('have').open = false;
    paint();
    saveNow();
    $('contents').focus();
  });

  // ---- a whole book ----
  const text = $('text');
  const way = $('way');
  const said = $('said');
  let found = { title: '', parts: [] };
  const wayOf = () => (way.value === 'lines' ? 'lines' : Number(way.value) || undefined);
  const paintFound = (focus) => {
    const has = Boolean(text.value.trim());
    $('preview').hidden = !has;
    $('result').textContent = t('co.result', { n: found.parts.length });
    $('found').replaceChildren(...found.parts.map(foundRow));
    if (focus) $('found').querySelector(focus)?.focus();
  };
  const divideNow = () => {
    found = text.value.trim() ? divideText(text.value, wayOf()) : { title: '', parts: [] };
    said.textContent = '';
    paintFound();
  };
  const readAgain = () => {
    const ways = waysToDivide(text.value);
    way.replaceChildren(
      ...ways.map(({ by, n }) => new Option(`${by === 'lines' ? t('co.lines') : t('co.level', { n: by })} (${n})`, String(by))),
      new Option(t('co.whole'), ''),
    );
    way.selectedIndex = ways[0]?.n > 1 ? 0 : ways.length;
    divideNow();
  };
  let reading = 0;
  text.addEventListener('input', () => {
    clearTimeout(reading);
    reading = setTimeout(readAgain, 300);
  });
  text.addEventListener('paste', (e) => {
    const html = e.clipboardData?.getData('text/html');
    if (!html || !hasHeadings(html)) return;
    e.preventDefault();
    // Inert: what is in it is read as words, and nothing of it is run or fetched.
    const written = fromHtml(new DOMParser().parseFromString(html, 'text/html').body);
    text.setRangeText(written, text.selectionStart, text.selectionEnd, 'end');
    readAgain();
  });
  way.addEventListener('change', divideNow);

  function foundRow(part, i) {
    const li = el('li');
    const title = el('input', 'mv-field');
    title.value = part.title;
    title.maxLength = 200;
    title.placeholder = t('is.untitled');
    title.setAttribute('aria-label', `${t('u.titleLabel')} ${i + 1}`);
    title.addEventListener('input', () => (part.title = title.value));
    const first = el('p', 'mv-under', [t('co.words', { n: wordsIn(part.content) }), part.content.replace(/[#*>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90)].filter(Boolean).join(' · '));
    const act = el('div', 'pe-do');
    if (i > 0) act.append(button(t('co.join'), () => {
      found.parts.splice(i - 1, 2, joinParts(found.parts[i - 1], part));
      paintFound(`li:nth-child(${i}) input`);
    }));
    if (linesToDivide(part).length > 0) act.append(button(t('co.split'), () => splitSheet(part, i)));
    li.append(title, first, act);
    return li;
  }
  function splitSheet(part, i) {
    const lines = el('div', 'co-lines');
    const sheet = openSheet(t('co.splitAt'), [lines]);
    lines.append(...linesToDivide(part).map(({ at, text: line, heading }) => button(line.length > 140 ? `${line.slice(0, 140)}…` : line, () => {
      found.parts.splice(i, 1, ...splitPart(part, at));
      sheet.close();
      paintFound(`li:nth-child(${i + 2}) input`);
    }, heading ? 'co-line is-heading' : 'co-line')));
  }
  $('make').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.manuscripts')) || found.parts.length === 0) return;
    if (found.parts.length > MOST_PARTS - collection.parts.length) return (said.textContent = t('co.full', { n: MOST_PARTS }));
    const ids = makeManuscripts(found.parts.map(({ title, content }) => ({ title: title.trim() || t('is.untitled'), content, verses: versesIn(content) })));
    if (!ids) return (said.textContent = t('co.noRoom'));
    put(ids);
    if (!name.value.trim()) name.value = found.title;
    text.value = '';
    readAgain();
    $('paste').open = false;
    paint();
    saveNow();
    $('contents').focus();
  });

  $('done').addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
    saveNow();
    location.href = kept ? collectionPath(collection) : localeHref('/manuskripter');
  });
  paintAdd();
  paint();
}
