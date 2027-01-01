// Writing a manuscript (#351, #581): /manuskripter/ny and /manuskripter/<slug>/rediger. What the
// buttons do with the text is in writing.js, what the text becomes in ref-text.js, and what can be
// put in is found by insert-content.js. Every change is kept at once.

import { addPart, findCollection } from './collections.js';
import { collectionHere, collectionPath, nameOf, partPath } from './collection-views.js';
import { el } from './dom.js';
import { openSheet } from './felles.js';
import { insertContent } from './insert-content.js';
import { localeHref, readStrings } from './locale.js';
import { textParts } from './manuscript-text.js';
import { contentOf, newManuscript, setContent, slugOf } from './manuscript-versions.js';
import { refText } from './ref-text.js';
import { pictureShelf, sendPicture } from './own-pictures.js';
import { markSaved } from './saved-fields.js';
import { readJSON, writeJSON } from './store.js';
import { parseVerseListRef } from './verse-list.js';
import { edit, isOnEmptyLine, onward, put } from './writing.js';
import { readWriting, tagOf, writeWriting } from './writing-now.js';

const DEVOTIONALS = 'bible-devotionals';

const t = readStrings(document.body);
const root = document.querySelector('[data-manuscript-editor]');
const $ = (selector) => root.querySelector(selector);
const texts = refText(root);
const { refBooks, refTag, partNode, fillQuotes, versesIn } = texts;
const title = $('[data-editor-title]');
const field = $('[data-editor-content]');
const preview = $('[data-editor-preview]');
const saved = $('[data-ms-saved]');
const begin = $('[data-ms-begin]');
const wide = matchMedia('(min-width: 60em)');

const { slug } = root.dataset;
const find = () => slug && readJSON(DEVOTIONALS, []).find((d) => d.slug === slug || d.id === slug);
let current = find() || null;

/** The collection it is written for, until it is in it. */
let newIn = slug ? null : new URLSearchParams(location.search).get('samling');
/** The way out of a part is to the others. */
{
  const collection = current ? collectionHere(current) : findCollection(newIn);
  const leave = $('[data-ms-leave]');
  if (collection) {
    leave.href = collectionPath(collection);
    leave.lastElementChild.textContent = nameOf(collection);
  }
}

// ---- what is there from before ----

function fill() {
  title.value = current.title || '';
  field.value = contentOf(current);
  markSaved([title, field]);
}
if (current) fill();
else {
  // «Write a manuscript about this» on a chapter or a verse brings the place along.
  const { vers, ref } = Object.fromEntries(new URLSearchParams(location.search));
  const p = parseVerseListRef(vers);
  const book = p && refBooks.find((b) => b.slug === p.slug);
  // A part of a verse comes as its words (verse-panel.js): the tag would show the whole verse.
  const words = new URLSearchParams(location.hash.slice(1)).get('tekst');
  if (words) field.value = `> ${words.replace(/[[\]\s]+/g, ' ').trim()}\n\n`;
  else if (book) field.value = `${refTag(book, p.chapter, p.start, p.end)}\n\n`;
  else if (ref) field.value = `[ref:${ref.replace(/[[\]]/g, '')}]\n\n`;
  markSaved([field]); // A reload writes it again from the address.
}

// ---- what it becomes ----

/** The parts that are shown, by what they are made from: one that is not changed stays, with its picture and its verse. */
let shown = new Map();
function paint() {
  const before = shown;
  shown = new Map();
  const nodes = textParts(field.value).map(({ line, ...part }) => {
    const key = JSON.stringify(part);
    const same = before.get(key)?.pop();
    const node = same ?? partNode(part);
    if (!same) fillQuotes(node);
    node.dataset.line = line;
    shown.set(key, [...(shown.get(key) ?? []), node]);
    return node;
  });
  preview.replaceChildren(...nodes);
  begin.hidden = Boolean(field.value.trim());
  follow();
}
preview.addEventListener('error', (e) => {
  if (e.target.localName === 'img') e.target.replaceWith(el('p', 'mv-under', t('ms.noPicture')));
}, true);

/** What one is writing at is in view beside it. */
function follow() {
  if (!wide.matches) return;
  const line = field.value.slice(0, field.selectionEnd).split('\n').length - 1;
  const node = [...preview.children].findLast((n) => Number(n.dataset.line) <= line);
  if (!node) return;
  const [box, own] = [preview.getBoundingClientRect(), node.getBoundingClientRect()];
  if (own.top >= box.top && own.bottom <= box.bottom) return;
  // Of what is higher than the page, the beginning.
  preview.scrollTop += own.top < box.top || own.height > box.height ? own.top - box.top - 12 : own.bottom - box.bottom + 12;
}
field.addEventListener('keyup', follow);
field.addEventListener('click', follow);

// ---- keeping it ----

function save() {
  const content = field.value;
  const name = title.value.trim();
  if (!window.fvPlus?.has() || (!name && !content.trim() && !current)) return;
  const now = Date.now();
  const all = readJSON(DEVOTIONALS, []);
  // Another tab, or the sync, may have changed the rest of it.
  const dev = (current && all.find((d) => d.id === current.id)) || newManuscript(now);
  dev.title = name || t('is.untitledDoc');
  dev.updatedAt = now;
  dev.verses = versesIn(content);
  // The address follows the title until the page is left for the first time.
  if (!slug) dev.slug = slugOf(dev);
  setContent(dev, content, now);
  writeJSON(DEVOTIONALS, [...all.filter((d) => d.id !== dev.id), dev]);
  markSaved([title, field]);
  current = dev;
  // A new one that is written for a collection (#688) is put last in it, the first time it is kept.
  if (newIn) addPart(newIn, dev.id);
  newIn = null;
  if (!slug) history.replaceState(null, '', localeHref(`/manuskripter/${dev.slug}/rediger${location.search.includes('samling=') ? location.search : ''}`));
  saved.textContent = t('ms.saved');
}

let waiting = 0;
function saveNow() {
  clearTimeout(waiting);
  waiting = 0;
  save();
}
function changed() {
  saved.textContent = '';
  begin.hidden = Boolean(field.value.trim());
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    saveNow();
    paint();
  }, 600);
}
field.addEventListener('input', changed);
title.addEventListener('input', changed);

/** Somebody else's page is opened in the middle of a sentence: writing-bar.js shows the way back. */
let isDone = false;
addEventListener('pagehide', () => {
  if (waiting) saveNow();
  writeWriting(isDone || !current ? null : { slug: current.slug, title: title.value.trim() || t('is.untitledDoc'), at: field.selectionEnd, marks: JSON.parse(root.dataset.marks) });
});
$('[data-ms-leave]').addEventListener('click', () => (isDone = true));
$('[data-editor-save]').addEventListener('click', () => {
  if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
  isDone = true;
  saveNow();
  const collection = current && collectionHere(current);
  location.href = collection ? partPath(collection, current) : localeHref(current ? `/manuskripter/${current.slug}` : '/manuskripter');
});

// ---- the text and its buttons ----

/** Put `own` (writing.js) into the field as if it were typed, so that it can be undone. */
function change(own) {
  field.focus();
  field.setSelectionRange(own.from, own.from + own.length);
  const typed = own.length || own.text ? document.execCommand?.(own.text ? 'insertText' : 'delete', false, own.text) : true;
  if (!typed) {
    field.setRangeText(own.text, own.from, own.from + own.length);
    changed();
  }
  field.setSelectionRange(own.mark, own.mark + own.marked);
}
const marked = () => [field.selectionStart, field.selectionEnd - field.selectionStart];

function press(command) {
  if (command === 'link' || command === 'picture') return askAddress(command);
  change(edit(command, field.value, ...marked()));
}
for (const button of root.querySelectorAll('[data-ms-do]')) {
  // The text keeps the focus, and a phone its keyboard.
  button.addEventListener('mousedown', (e) => e.preventDefault());
  button.addEventListener('click', () => press(button.dataset.msDo));
}
for (const button of root.querySelectorAll('[data-ms-headings]')) {
  button.addEventListener('click', () => {
    const headings = JSON.parse(button.dataset.msHeadings).map((h) => `# ${h}`);
    const at = headings[0].length + 1;
    change({ from: 0, length: field.value.length, text: headings.join('\n\n\n'), mark: at, marked: 0 });
    paint();
  });
}

const KEYS = { b: 'bold', i: 'italic', k: 'link' };
const SHIFTED = { Digit1: 'heading', Digit7: 'numbers', Digit8: 'list', Digit9: 'quote' };
field.addEventListener('keydown', (e) => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
  const command = e.shiftKey ? SHIFTED[e.code] : KEYS[e.key.toLowerCase()];
  const inserts = !e.shiftKey && e.key.toLowerCase() === 'j';
  if (!command && !inserts) return;
  e.preventDefault();
  e.stopPropagation(); // Ctrl+K searches on every other page.
  if (inserts) openChooser();
  else press(command);
});
field.addEventListener('beforeinput', (e) => {
  if (e.inputType !== 'insertLineBreak' || field.selectionStart !== field.selectionEnd) return;
  const next = onward(field.value, field.selectionStart);
  if (!next) return;
  e.preventDefault();
  change(next);
});

// ---- putting something in ----

const template = (name) => root.parentNode.querySelector(name).content.cloneNode(true).firstElementChild;

/** `place`: what was marked when the sheet was opened. */
function putIn(tag, [at, length], alone = isOnEmptyLine(field.value, at)) {
  change(put(tag, alone || tag.includes('\n'), field.value, at, length));
  paint();
}

function openChooser() {
  const at = marked();
  const box = template('[data-ms-chooser]');
  const sheet = openSheet(t('ms.put'), [box]);
  sheet.classList.add('ms-sheet');
  insertContent(box, {
    t, texts, bible: root.dataset.bible, links: true,
    onInsert(tag) {
      sheet.close();
      putIn(tag, at);
    },
  });
  box.querySelector('input').focus();
}
$('[data-ms-insert]').addEventListener('click', openChooser);

/** A link in the sentence, or a picture on a line of its own. */
function askAddress(command) {
  const at = marked();
  const isPicture = command === 'picture';
  const words = field.value.slice(at[0], at[0] + at[1]).replace(/[[\]\n]/g, ' ').trim();
  const form = template('[data-ms-address]');
  const { address, text } = form.elements;
  form.querySelector('[data-address-label]').textContent = t(isPicture ? 'ms.pictureAddress' : 'ms.linkAddress');
  form.querySelector('[data-text-label]').textContent = t(isPicture ? 'ms.pictureText' : 'ms.linkText');
  if (/^https?:/.test(words)) address.value = words;
  else text.value = words;
  const shelf = isPicture && root.parentNode.querySelector('[data-ms-pictures]') && template('[data-ms-pictures]');
  const sheet = openSheet(t(isPicture ? 'pic.title' : 'ms.link'), shelf ? [shelf, form] : [form]);
  if (shelf) {
    pictureShelf(shelf, {
      t,
      onPut(pictures) {
        sheet.close();
        putIn(pictures.map((p) => pictureTag(p, text.value)).join('\n\n'), at, true);
      },
    });
  } else address.focus();
  form.noValidate = true;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = safe(address.value);
    if (!url) {
      form.querySelector('[data-address-said]').textContent = t('ms.httpsOnly');
      return address.focus();
    }
    const says = text.value.replace(/[[\]\n]/g, ' ').trim();
    sheet.close();
    putIn(isPicture ? `![${says}](${url})` : `[${says || new URL(url).hostname}](${url})`, at, isPicture);
  });
}
const pictureTag = ({ path }, says = '') => `![${says.replace(/[[\]\n]/g, ' ').trim()}](${new URL(path, location.href).href})`;

// A picture that is pasted or dropped where one writes.
async function take(event, files) {
  const pictures = [...(files ?? [])].filter((f) => f.type.startsWith('image/'));
  if (pictures.length === 0 || !root.parentNode.querySelector('[data-ms-pictures]')) return;
  event.preventDefault();
  if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
  saved.textContent = t('pic.sending');
  try {
    for (const file of pictures) putIn(pictureTag(await sendPicture(file)), marked(), true);
  } catch (e) {
    saved.textContent = t(e.message);
  }
}
field.addEventListener('paste', (e) => e.clipboardData?.types.includes('text/plain') || take(e, e.clipboardData?.files));
field.addEventListener('drop', (e) => take(e, e.dataTransfer?.files));

/** «example.com/x» is written without what stands before it. Only by a safe way: a picture is fetched by everyone who reads. */
function safe(written) {
  try {
    const url = new URL(/^[a-z]+:/i.test(written.trim()) ? written.trim() : `https://${written.trim()}`);
    return url.protocol === 'https:' && url.hostname.includes('.') ? url.href.replace(/\(/g, '%28').replace(/\)/g, '%29') : null;
  } catch {
    return null;
  }
}

// ---- one at a time on a phone; the wide screen shows both (mine.css) ----

for (const tab of root.querySelectorAll('[data-ms-show]')) {
  tab.addEventListener('click', () => {
    root.dataset.show = tab.dataset.msShow;
    for (const other of root.querySelectorAll('[data-ms-show]')) other.setAttribute('aria-pressed', String(other === tab));
    paint();
  });
}

// ---- begin ----

// The plus time is over: what is here can be read, and nothing new is kept.
// Said before anything is written.
if (!window.fvPlus?.has() && document.querySelector('[data-mine-out]')?.hidden) window.fvPlus?.cta(t('nav.manuscripts'));

const writing = readWriting();
writeWriting(null);
if (writing && current?.slug === writing.slug) {
  // Back from another page, with what was found there.
  field.setSelectionRange(writing.at, writing.at);
  const tag = writing.put && tagOf(writing.put, texts);
  if (tag) {
    change(put(tag, isOnEmptyLine(field.value, writing.at), field.value, writing.at));
    saveNow();
  } else field.focus();
}
paint();
