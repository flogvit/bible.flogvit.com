// Egne oversettelser på lesesiden (#14): når ?bible=user:<id> rendrer serveren
// osnb som grunnlag (studieverktøyene hører til osnb, som i gamle appen) og
// denne øya bytter ut versteksten fra IndexedDB. ?secondary=user:<id> legges
// inn som undertekst-linje per vers. Øya utvider også bibelvelgeren med egne
// bibler og respekterer settings.hiddenBibles.

import { getUserBibles } from './offline-db.js';
import { ownChapter } from './own-chapter.js';
import { readStrings } from './locale.js';
import { readJSON } from './store.js';
import { keepEditionOfAddress } from './edition-pref.js';
import { markSaved } from './saved-fields.js';
import { hasPlus } from './fv-auth.js';
import { syncUserBibles } from './user-bibles-sync.js';

const t = readStrings(document.body);

/**
 * Navnet på utgaven studieverktøyene faller tilbake til. Sto hardkodet som
 * «OSNB» i begge notatene, som er både norsk og feil på en engelsk side —
 * lesesiden vet hvilken utgave den faktisk rendret.
 */
function fallbackName() {
  return document.body.dataset.bibleName || document.body.dataset.bible || '';
}

const ds = document.body.dataset;
const bookId = parseInt(ds.bookId || '', 10);
const chapter = parseInt(ds.chapter || '', 10);
if (bookId && chapter) init();

/** The address with us of a verse on the page: with another numbering chosen it is not the number shown. */
const addressOf = (verseEl) => verseEl.dataset.osnb || `${chapter}-${verseEl.dataset.verseNum}`;

/** The text for each verse on the page, by its address with us; null when the translation has none of them. */
async function textsOf(bible) {
  const texts = new Map();
  const chapters = new Set([...document.querySelectorAll('.verse')].map((v) => Number(addressOf(v).split('-')[0])));
  for (const c of chapters) {
    for (const v of (await ownChapter(bookId, c, bible))?.verses || []) texts.set(`${c}-${v.verse}`, v.text);
  }
  return texts.size ? texts : null;
}

async function applyUserPrimary(userBibleId, bibles) {
  const meta = bibles.find((b) => b.id === userBibleId);
  const texts = meta && (await textsOf(meta));
  const name = meta ? meta.name : t('is.ownTranslation');
  const verses = document.querySelector('[data-verses]');
  // Kan kjøres to ganger: først fra den lokale kopien, så igjen når synken
  // har hentet bibelen (#134). Notatet fra første runde skal ikke bli stående.
  document.querySelector('.user-bible-note')?.remove();
  const note = document.createElement('p');
  note.className = 'user-bible-note';
  if (!texts) {
    note.textContent = t('is.chapterMissingInOwn', { name, fallback: fallbackName() });
    verses?.before(note);
    return;
  }
  document.querySelectorAll('.verse').forEach((verseEl) => {
    const plain = verseEl.querySelector('[data-verse-plain]');
    if (!plain) return;
    const text = texts.get(addressOf(verseEl));
    if (text !== undefined) {
      plain.textContent = text;
      // `lang` var osnb-tekstens; en egen bibels språk vet vi ikke (3.1.2, #163).
      plain.removeAttribute('lang');
    } else {
      verseEl.classList.add('user-bible-missing');
    }
  });
  note.textContent = t('is.showingOwn', { name, fallback: fallbackName() });
  verses?.before(note);
}

async function applyUserSecondary(userSecondaryId, bibles) {
  const meta = bibles.find((b) => b.id === userSecondaryId);
  const texts = meta && (await textsOf(meta));
  if (!texts) return;
  document.querySelectorAll('.verse').forEach((verseEl) => {
    const text = texts.get(addressOf(verseEl));
    if (text === undefined || verseEl.querySelector('.secondary-verse')) return;
    const div = document.createElement('div');
    div.className = 'secondary-verse';
    const span = document.createElement('span');
    span.className = 'undertekst-label';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = meta.name;
    div.append(span, text);
    verseEl.querySelector('[data-verse-text]')?.after(div);
  });
}

function extendSwitcher(bibles, userBibleId) {
  const list = document.querySelector('[data-own-editions]');
  const hidden = readJSON('bible-settings', {}).hiddenBibles || [];
  if (list) {
    document.querySelectorAll('[data-edition]').forEach((row) => {
      if (hidden.includes(row.dataset.edition) && !row.querySelector('[aria-current]')) row.remove();
    });
    // Velgeren tegnes på nytt når synken har endret lista (#134) — de egne
    // radene fra forrige runde må ut først, ellers dobles de.
    list.querySelectorAll('[data-user-bible]').forEach((row) => row.remove());
    for (const bible of bibles) {
      if (hidden.includes(bible.id) && bible.id !== userBibleId) continue;
      const row = document.createElement('li');
      row.dataset.edition = bible.id;
      row.dataset.userBible = bible.id;
      row.dataset.search = bible.name.toLowerCase();
      const button = document.createElement('button');
      button.className = 'rd-edition';
      button.name = 'bible';
      button.value = bible.id;
      if (bible.id === userBibleId) button.setAttribute('aria-current', 'true');
      const radio = document.createElement('span');
      radio.className = 'rd-radio';
      radio.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'rd-edition-label';
      const title = document.createElement('span');
      title.className = 'rd-edition-title';
      title.textContent = bible.name;
      label.append(title);
      button.append(radio, label);
      row.append(button);
      list.append(row);
    }
    const shown = bibles.find((b) => b.id === userBibleId);
    if (shown) {
      document.querySelectorAll('[data-edition-name]').forEach((n) => (n.textContent = shown.name));
      keepEditionOfAddress(shown.id);
    }
  }
  const select = document.querySelector('[data-secondary-select]');
  if (select) {
    select.querySelectorAll('[data-user-bible]').forEach((o) => o.remove());
    for (const bible of bibles) {
      const opt = document.createElement('option');
      opt.dataset.userBible = bible.id;
      opt.value = bible.id;
      opt.textContent = bible.name;
      if (ds.userSecondary === bible.id) opt.selected = true;
      select.append(opt);
    }
    markSaved([select]);
  }
}

// Har velgeren fått egne knapper? Da må den tegnes på nytt også når lista
// blir TOM — ellers står en bibel som er slettet på en annen enhet igjen.
let extended = false;

async function render(bibles) {
  if (bibles.length > 0 || extended || ds.userBible || ds.userSecondary) {
    extended = true;
    extendSwitcher(bibles, ds.userBible);
    if (ds.userBible) await applyUserPrimary(ds.userBible, bibles);
    if (ds.userSecondary) await applyUserSecondary(ds.userSecondary, bibles);
  }
}

async function init() {
  let bibles = [];
  try {
    bibles = await getUserBibles();
  } catch {
    return;
  }
  await render(bibles);
  // Pluss lover egne oversettelser på ALLE enheter (#134). Uten denne var en
  // ny enhet blind for dem til leseren tilfeldigvis besøkte /oversettelser,
  // og en sletting på en annen enhet nådde aldri hit. Først tegnes det som
  // ligger lokalt (raskt, og virker offline), så avstemmes det med kontoen.
  if (!hasPlus()) return;
  try {
    if (await syncUserBibles()) await render(await getUserBibles());
  } catch {
    // nett borte eller utlogget — den lokale kopien står
  }
}
