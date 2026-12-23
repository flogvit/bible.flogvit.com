// Behaviour of the shared building blocks (#330): the choice of group, and the
// verse sheet. The markup is src/views/felles.tsx.

import { readStrings } from './locale.js';
import { el } from './dom.js';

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
  share.addEventListener('click', async () => {
    if (!navigator.share) return copy(share, link.href);
    try {
      await navigator.share({ title: ref, text: `${text} (${ref})`, url: link.href });
    } catch {} // The reader closed the system's own sheet.
  });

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
