// Behaviour of the shared building blocks (#330): the choice of group, the list
// with a search, and the verse sheet. The markup is src/views/felles.tsx.

import { readStrings } from './locale.js';
import { el } from './dom.js';
import { shareOrCopy } from './share.js';

const t = readStrings(document.body);

// ---- choice of group ----

const select = document.querySelector('[data-group-select]');
if (select) {
  const count = document.querySelector('[data-group-count]');
  const total = count?.textContent;
  const apply = () => {
    for (const section of document.querySelectorAll('[data-group]')) {
      section.hidden = select.value !== '' && section.dataset.group !== select.value;
    }
    if (count) {
      const n = select.selectedOptions[0]?.dataset.count;
      count.textContent = n ? count.dataset.groupCount.replace('{n}', n) : total;
    }
  };
  select.hidden = false;
  select.addEventListener('change', apply);
  // The browser keeps the choice when the reader comes back to the page.
  apply();
}

// ---- a list with a search (#343) ----

// The server makes every answer: the page at `?q=…` has it, and it is put in the
// place of the list while the reader types. Without JavaScript the form, the
// choice and «Show more» lead to the same pages.

const search = document.querySelector('form[data-list-search]');
let asked = 0;

async function pageAt(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return new DOMParser().parseFromString(await res.text(), 'text/html');
}

/** Put the list at `url` on the page. A later question wins over an earlier answer. */
async function showList(url) {
  const mine = ++asked;
  try {
    const page = await pageAt(url);
    if (mine !== asked) return;
    const next = page.querySelector('[data-list-result]');
    document.querySelector('[data-list-result]').replaceWith(next);
    document.title = page.title;
    history.replaceState(null, '', url);
    status.textContent = next.querySelector('[data-list-count]')?.textContent ?? '';
  } catch {
    // The page itself can say what is wrong, and be tried again.
    if (mine === asked) location.assign(url);
  }
}

const formUrl = (form) => {
  const url = new URL(form.action);
  for (const [name, value] of new FormData(form)) if (value.trim()) url.searchParams.set(name, value.trim());
  return url.href;
};

const status = el('p', 'sr-only');
if (document.querySelector('[data-list-result]')) {
  status.setAttribute('role', 'status');
  document.body.append(status);

  let wait;
  search?.addEventListener('input', () => {
    clearTimeout(wait);
    wait = setTimeout(() => showList(formUrl(search)), 250);
  });
  search?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(wait);
    showList(formUrl(search));
  });

  document.addEventListener('change', (e) => {
    if (!e.target.matches?.('[data-list-choose]')) return;
    if (search) search.elements.q.value = '';
    showList(formUrl(e.target.form)).then(() => document.querySelector('[data-list-choose]')?.focus());
  });

  // «Show more» adds the next page below the rows that are there.
  document.addEventListener('click', async (e) => {
    const more = e.target.closest?.('[data-list-more]');
    if (!more || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    try {
      const page = await pageAt(more.href);
      const added = page.querySelector('[data-list-rows]');
      const first = added.firstElementChild;
      document.querySelector('[data-list-rows]').append(...added.childNodes);
      more.closest('.fl-pager').replaceWith(page.querySelector('.fl-pager'));
      first?.focus({ preventScroll: true });
    } catch {
      location.assign(more.href);
    }
  });
}

// ---- the sheet ----

/**
 * Open a sheet with `title` and the nodes in `content`. `<dialog>` holds the
 * focus inside, closes on Esc and gives the focus back; a press outside closes
 * it too. Returns the dialog.
 */
export function openSheet(title, content, onClose) {
  const dialog = el('dialog', 'fl-sheet');
  const head = el('div', 'fl-sheet-head');
  const heading = el('h2', 'fl-sheet-title', title);
  heading.id = 'fl-sheet-title';
  dialog.setAttribute('aria-labelledby', heading.id);
  const close = el('button', 'fl-sheet-close', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', t('common.close'));
  close.addEventListener('click', () => dialog.close());
  head.append(heading, close);
  dialog.append(head, ...content);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    onClose?.();
  });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

// ---- a verse in running text ----

/** Put `text` on the clipboard and say so on the button. */
async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = t('fl.copied');
  } catch {
    button.textContent = t('fl.copyFailed');
  }
}

function openVerse(verse) {
  const link = verse.querySelector('.fl-verse-num');
  const text = verse.querySelector('.fl-verse-text').textContent;
  const ref = verse.dataset.verseRef;

  const read = el('a', 'fl-action is-main', t('fl.readInChapter'));
  read.href = link.href;
  const copyButton = el('button', 'fl-action', t('fl.copy'));
  copyButton.type = 'button';
  copyButton.addEventListener('click', () => copy(copyButton, `${text} (${ref})`));
  const share = el('button', 'fl-action', t('fl.share'));
  share.type = 'button';
  share.addEventListener('click', () => shareOrCopy({ title: ref, text: `${text} (${ref})`, url: link.href }, (url) => copy(share, url)));

  const actions = el('div', 'fl-sheet-actions');
  actions.append(read, copyButton, share);
  verse.classList.add('is-open');
  openSheet(ref, [el('p', 'fl-sheet-text', text), actions], () => verse.classList.remove('is-open'));
}

document.documentElement.classList.add('fl-ready');
document.addEventListener('click', (e) => {
  const verse = e.target.closest?.('.fl-verse');
  // A new tab, or a selection the reader is making, is theirs.
  if (!verse || e.metaKey || e.ctrlKey || e.shiftKey || !getSelection().isCollapsed) return;
  e.preventDefault();
  openVerse(verse);
});
