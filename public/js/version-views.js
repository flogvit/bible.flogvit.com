// The versions of a manuscript on its pages (#657): what is kept and when it was held, under the
// manuscript, and the page of one version. What is done to the manuscript is in manuscript-versions.js.

import { el } from './dom.js';
import { openSheet } from './felles.js';
import { intlLocale, localeHref, readStrings } from './locale.js';
import { contentOf, copyOf, dropHeld, heldLine, hold, keep, keptOf, putHeld, writeOn } from './manuscript-versions.js';
import { readJSON, writeJSON } from './store.js';

const DEVOTIONALS = 'bible-devotionals';
const t = readStrings(document.body);

const written = (date) =>
  Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(intlLocale(), { day: 'numeric', month: 'long', year: 'numeric' });
/** `2027-03-14` as the reader writes it. */
const dayOf = (day) => written(new Date(`${day}T12:00:00`));
/** `2027-03-14`, where the reader is. */
const today = () => new Date().toLocaleDateString('sv');
/** What a version is called that has no name of its own. */
const todaysName = () => dayOf(today());
const titleOf = ({ version, at }) => version.name || written(new Date(at));

export const findManuscript = (slug) => readJSON(DEVOTIONALS, []).find((d) => d.slug === slug || d.id === slug);

function button(text, press, cls = 'fl-action') {
  const own = el('button', cls, text);
  own.type = 'button';
  own.addEventListener('click', press);
  return own;
}

/** Change the manuscript as it is now: another tab, or the sync, may have been there. */
function change(id, how) {
  if (!window.fvPlus?.gate(t('nav.manuscripts'))) return false;
  const all = readJSON(DEVOTIONALS, []);
  const dev = all.find((d) => d.id === id);
  if (!dev) return false;
  how(dev);
  writeJSON(DEVOTIONALS, all);
  return true;
}

function field(name, { value = '', placeholder, type = 'text', lines }) {
  const label = el('label', 'pe-label', name);
  const input = el(lines ? 'textarea' : 'input', 'mv-field');
  if (lines) input.rows = lines;
  else input.type = type;
  input.value = value;
  if (placeholder) input.placeholder = placeholder;
  label.append(input);
  return { label, input };
}

/** A sheet with a form in it. `done` gets nothing, and the sheet is closed before it is called. */
function formSheet(title, fields, done, more = []) {
  const form = el('form');
  const save = el('button', 'fl-action is-main', t('common.save'));
  save.type = 'submit';
  const actions = el('div', 'fl-sheet-actions');
  actions.append(save, ...more);
  form.append(...fields, actions);
  const sheet = openSheet(title, [form]);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sheet.close();
    done();
  });
  return sheet;
}

/** When and where it was held, and what one wants to remember of it. */
function heldSheet(held, keepIt, remove) {
  const date = field(t('ms.vDate'), { value: held?.date ?? today(), type: 'date' });
  date.input.required = true;
  const place = field(t('ms.vPlace'), { value: held?.location });
  const occasion = field(t('ms.vOccasion'), { value: held?.event });
  const notes = field(t('ms.vNotes'), { value: held?.notes, lines: 3 });
  const sheet = formSheet(
    t(held ? 'ms.vHeld' : 'ms.vAddHeld'),
    [date, place, occasion, notes].map((one) => one.label),
    () => keepIt({
      id: held?.id ?? `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: date.input.value, location: place.input.value.trim(), event: occasion.input.value.trim(), notes: notes.input.value.trim(),
    }),
    remove ? [button(t('ms.vRemove'), () => { sheet.close(); remove(); })] : [],
  );
}

const versionHref = (dev, id) => localeHref(`/manuskripter/${dev.slug || dev.id}/versjon/${encodeURIComponent(id)}`);

/** Under a manuscript: to keep it as it is, to say that it was held, and what is kept. */
export function versionsBlock(id) {
  const wrap = el('section', 'share-block ms-versions');
  const paint = () => {
    const dev = findManuscript(id);
    if (!dev) return;
    const isEmpty = !contentOf(dev).trim();
    const changed = (how) => {
      if (!change(id, how)) return;
      paint();
      wrap.querySelector('a')?.focus();
    };
    const held = button(t('ms.vHold'), () => heldSheet(null, (one) => changed((own) => hold(own, one, dayOf(one.date)))));
    const kept = button(t('ms.vKeep'), () => {
      const name = field(t('ms.vName'), { placeholder: todaysName() });
      formSheet(t('ms.vKeep'), [name.label], () => changed((own) => keep(own, name.input.value.trim() || todaysName())));
    });
    held.disabled = kept.disabled = isEmpty;
    const actions = el('div', 'fl-sheet-actions');
    actions.append(held, kept);
    const list = el('div', 'fl-list');
    list.append(...keptOf(dev).map((one) => {
      const row = el('a', 'fl-row fl-link-row');
      row.href = versionHref(dev, one.version.id);
      const text = el('span', 'fl-link-text');
      const lines = [written(new Date(one.at)), ...(one.version.presentations ?? []).map((p) => `${t('ms.vHeld')} ${heldLine(p, dayOf)}`)];
      text.append(el('span', 'fl-row-name', titleOf(one)), ...lines.map((line) => el('span', 'fl-row-line', line)));
      row.append(text);
      return row;
    }));
    wrap.replaceChildren(el('h2', 'share-title', t('ms.vTitle')), el('p', 'user-note', t('ms.vAbout')), actions, list);
  };
  paint();
  document.addEventListener('bibel:sync-rebuilt', paint);
  return wrap;
}

/** The line in the list of manuscripts that says when it was last held, or nothing. */
export const lastHeld = (held) => (held ? `${t('ms.vHeld')} ${heldLine(held, dayOf)}` : '');

/** The page of one version, in `article`. `texts` is refText() of the page. False when there is none. */
export function versionPage(article, slug, versionId, { renderMarkdown, fillQuotes, versesIn }) {
  const paint = () => {
    const dev = findManuscript(slug);
    const one = dev && keptOf(dev).find(({ version }) => version.id === versionId);
    if (!one) return false;
    const { version } = one;
    const write = (own) => (location.href = localeHref(`/manuskripter/${own.slug || own.id}/rediger`));
    const actions = el('div', 'fl-sheet-actions');
    actions.append(
      button(t('ms.vWriteOn'), () => {
        const isChanged = change(dev.id, (own) => {
          writeOn(own, versionId, todaysName());
          own.verses = versesIn(contentOf(own));
        });
        if (isChanged) write(dev);
      }),
      button(t('ms.vCopy'), () => {
        if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
        const own = copyOf(dev, versionId, t('ms.vCopyOf', { name: dev.title || t('is.untitled') }));
        own.verses = versesIn(contentOf(own));
        writeJSON(DEVOTIONALS, [...readJSON(DEVOTIONALS, []), own]);
        write(own);
      }),
    );

    const changed = (how, heldId) => {
      if (!change(dev.id, how)) return;
      paint();
      (article.querySelector(`[data-held="${CSS.escape(heldId ?? '')}"]`) ?? article.querySelector('[data-add-held]')).focus();
    };
    const held = el('section', 'ms-held');
    const list = el('div', 'fl-list');
    list.append(...[...(version.presentations ?? [])].sort((a, b) => String(b.date).localeCompare(String(a.date))).map((p) => {
      const row = button('', () => heldSheet(p, (next) => changed((own) => putHeld(own, versionId, next), p.id), () => changed((own) => dropHeld(own, versionId, p.id))), 'fl-row fl-link-row');
      row.dataset.held = p.id;
      const text = el('span', 'fl-link-text');
      text.append(el('span', 'fl-row-name', dayOf(p.date) || p.date), ...[[p.location, p.event].filter(Boolean).join(', '), p.notes].filter(Boolean).map((line) => el('span', 'fl-row-line', line)));
      row.append(text, el('span', 'fl-row-end', t('common.edit')));
      return row;
    }));
    const add = button(t('ms.vAddHeld'), () => heldSheet(null, (next) => changed((own) => putHeld(own, versionId, next), next.id)));
    add.dataset.addHeld = '';
    held.append(el('h2', 'share-title', t('ms.vHeld')), list, add);

    article.replaceChildren(el('h1', null, dev.title || t('is.untitled')), el('p', 'user-note', t('ms.vOne', { name: titleOf(one) })), actions, held, renderMarkdown(version.content || ''));
    fillQuotes(article);
    return true;
  };
  document.addEventListener('bibel:sync-rebuilt', paint);
  return paint();
}
