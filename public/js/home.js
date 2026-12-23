// The front page. The server renders a page that works as it is; this adds what
// is the reader's own (where they stopped, their reading plan) and the A–Z order.
//
// Links go through localeHref() and text through readStrings() (#33): the
// dictionary is on the server.

import { langParam, localeHref, readStrings } from './locale.js';
import * as plan from './reading-plan.js';
import { el, WIDE } from './dom.js';
import { shareOrCopy } from './share.js';
import { settingOn, readJSON, writeJSON } from './store.js';

const t = readStrings(document.getElementById('home'));
const settings = readJSON('bible-settings') || {};
const books = [...document.querySelectorAll('.home-book')];

// The parts of the front page the reader has turned off in the settings.
for (const node of document.querySelectorAll('[data-setting-show]')) {
  if (settingOn(settings, node.dataset.settingShow)) continue;
  node.hidden = true;
}

// ---- where the reader stopped ----

const position = settings.showContinueReading === false ? null : readJSON('bible-reading-position');
if (position?.bookSlug && position.chapter) {
  const link = document.getElementById('home-continue');
  const place = `${position.bookName || ''} ${position.chapter}`.trim();
  link.firstElementChild.textContent = t('home.continueWith', { place });
  link.href = localeHref(`/${position.bookSlug}/${position.chapter}#v${position.verse || 1}`);
  link.hidden = false;
}

// ---- the reading plan ----

const planId = plan.activePlanId();
if (planId) {
  const progress = plan.planProgress(planId);
  fetch(`/api/reading-plans/${encodeURIComponent(planId)}?${langParam()}`)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data?.name) return;
      const parts = [data.name];
      if (progress?.startDate) {
        parts.push(t('home.dayOf', { day: Math.min(plan.currentDay(progress.startDate), data.days), total: data.days }));
        const chapters = plan.todaysReading(data, progress)?.chapters ?? [];
        const names = chapters.map((ch) => {
          const name = books.find((b) => b.dataset.bookId === String(ch.bookId))?.dataset.name;
          return name && `${name} ${ch.chapter}`;
        });
        parts.push(names.filter(Boolean).join(', '));
      }
      const row = document.getElementById('home-plan');
      row.textContent = parts.filter(Boolean).join(' · ');
      row.hidden = false;
    })
    .catch(() => {});
}

// ---- the verse of the day ----

const verse = document.getElementById('home-verse');
if (verse) {
  const button = el('button', 'home-share', t('fl.share'));
  button.type = 'button';
  const text = `${verse.querySelector('.home-verse-text').textContent} (${verse.dataset.ref})`;
  button.addEventListener('click', () =>
    shareOrCopy({ title: verse.dataset.ref, text, url: verse.querySelector('a').href }, async (url) => {
      try {
        await navigator.clipboard.writeText(url);
        button.textContent = t('fl.copied');
      } catch {
        button.textContent = t('fl.copyFailed');
      }
    }));
  verse.querySelector('h2').after(button);
}

// ---- the books ----

const shut = (except) => {
  for (const book of books) if (book !== except) book.open = false;
};
for (const book of books) {
  book.addEventListener('toggle', () => {
    if (!book.open) return;
    // `name` does this too, but not in every browser.
    shut(book);
    book.querySelector('.home-chapters').scrollIntoView({ block: 'nearest' });
  });
}
document.addEventListener('keydown', (e) => {
  const open = e.key === 'Escape' && books.find((b) => b.open);
  if (!open) return;
  open.open = false;
  open.querySelector('summary').focus();
});
// On a wide screen the chapters lie over the page: a press beside them closes them.
const wide = matchMedia(WIDE);
document.addEventListener('click', (e) => {
  if (wide.matches && !e.target.closest('.home-book')) shut();
});

// ---- A–Z: only where the names are written out ----

const order = document.getElementById('home-order');
const container = document.getElementById('home-books');
const inBibleOrder = books.map((book) => [book, book.parentElement]);
const testaments = [...container.children];
const COLUMNS = 6;

const sortName = (book) => book.dataset.name.replace(/^\d+\.? /, '');
const alphabetical = () => {
  const sorted = [...books].sort((a, b) => sortName(a).localeCompare(sortName(b), document.documentElement.lang) || a.dataset.bookId - b.dataset.bookId);
  const cols = el('div', 'home-cols');
  for (let i = 0; i < COLUMNS; i++) {
    const col = el('div', 'home-col');
    col.append(...sorted.slice(i * 11, (i + 1) * 11));
    cols.append(col);
  }
  container.replaceChildren(cols);
};
const bibleOrder = () => {
  for (const [book, col] of inBibleOrder) col.append(book);
  container.replaceChildren(...testaments);
};

const apply = () => {
  const az = wide.matches && readJSON('bible-book-view') === 'alphabetical';
  shut();
  if (az) alphabetical();
  else bibleOrder();
  for (const b of order.children) b.setAttribute('aria-pressed', String((b.dataset.order === 'alphabetical') === az));
};
order.hidden = false;
order.addEventListener('click', (e) => {
  const chosen = e.target.closest('[data-order]')?.dataset.order;
  if (!chosen) return;
  writeJSON('bible-book-view', chosen);
  apply();
});
wide.addEventListener('change', apply);
if (readJSON('bible-book-view') === 'alphabetical') apply();
