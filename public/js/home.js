// The front page. The server renders a page that works as it is; this adds what
// is the reader's own (where they stopped, their reading plan), the A–Z order, a
// chapter at random, and on wide screens a preview of the book pointed at.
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
const free = document.getElementById('home-free');
if (position?.bookSlug && position.chapter) {
  const book = books.find((b) => b.querySelector('.home-chapters a').pathname.endsWith(`/${position.bookSlug}/1`));
  const name = book?.dataset.name ?? position.bookName ?? '';
  const place = `${name} ${position.chapter}`.trim();
  const href = localeHref(`/${position.bookSlug}/${position.chapter}#v${position.verse || 1}`);
  const cover = () => (book ? [book.querySelector('.home-cover svg').cloneNode(true)] : []);
  // On a wide screen beside the heading, on a phone in what is left after Revelation.
  const pill = document.getElementById('home-continue');
  pill.append(t('home.continueWith', { place }), ...cover());
  const cell = el('a');
  cell.append(...cover(), el('span', '', t('home.continue')), el('strong', '', place));
  for (const link of [pill, cell]) {
    link.href = href;
    if (book) link.classList.add(`book-${book.dataset.bookId}`);
  }
  pill.hidden = false;
  free.prepend(cell);
  free.classList.add('is-known');
  book?.classList.add('is-known');
  document.getElementById('home-hint').hidden = true;
  document.getElementById('home-random').hidden = false;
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
  const button = el('button', '', t('fl.share'));
  button.type = 'button';
  const text = `${document.querySelector('.home-verse-text').textContent} (${verse.dataset.ref})`;
  button.addEventListener('click', () =>
    shareOrCopy({ title: verse.dataset.ref, text, url: verse.querySelector('a').href }, async (url) => {
      try {
        await navigator.clipboard.writeText(url);
        button.textContent = t('fl.copied');
      } catch {
        button.textContent = t('fl.copyFailed');
      }
    }));
  verse.append(button);
}

// ---- the books ----

const wide = matchMedia(WIDE);
const summaryOf = (book) => book.querySelector('summary');
const panelOf = (book) => book.querySelector('.home-chapters');

// On a wide screen the book pointed at, or reached with the keyboard, shows
// itself. It closes again when the reader goes on, unless it was pressed.
let previewed = null;
let closedByKey = null;
const hold = () => {
  if (previewed) panelOf(previewed).inert = false;
  previewed = null;
};
const shut = (except) => {
  if (previewed !== except) hold();
  for (const book of books) if (book !== except) book.open = false;
};
const preview = (book) => {
  if (!wide.matches || book.open || books.some((b) => b.open && b !== previewed)) return;
  shut(book);
  previewed = book;
  book.open = true;
};

// On a phone the chapters open under the row the book stands in, so that no book
// moves (home.css). Where the row ends is seen before the browser opens the book.
const shelf = [...books.map(summaryOf), free];
[...books, free].forEach((cell, i) => cell.style.setProperty('--at', i * 2));
const placeUnderRow = (book) => {
  // Below them all while the row is looked at, so that it is not split.
  book.style.setProperty('--after', shelf.length * 2);
  let last = books.indexOf(book);
  while (shelf[last + 1]?.offsetTop === shelf[last].offsetTop) last++;
  book.style.setProperty('--after', last * 2 + 1);
};

const PREVIEW_AFTER = 120;
const CLOSE_AFTER = 250;
let timer;
const after = (ms, what) => {
  clearTimeout(timer);
  timer = setTimeout(what, ms);
};

for (const book of books) {
  const summary = summaryOf(book);
  book.addEventListener('toggle', () => {
    if (!book.open) return;
    // `name` does this too, but not in every browser.
    shut(book);
    if (book !== previewed) panelOf(book).scrollIntoView({ block: 'nearest' });
  });
  summary.addEventListener('click', (e) => {
    clearTimeout(timer);
    if (book === previewed) {
      e.preventDefault();
      hold();
    } else if (!wide.matches && !book.open) {
      shut();
      placeUnderRow(book);
    }
  });
  summary.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') after(PREVIEW_AFTER, () => preview(book));
  });
  summary.addEventListener('focus', () => {
    if (!summary.matches(':focus-visible') || book === closedByKey) return;
    preview(book);
    // Tab goes to the next book, not through the chapters of this one.
    if (book === previewed) panelOf(book).inert = true;
  });
  summary.addEventListener('blur', () => {
    if (book === previewed && panelOf(book).inert) shut();
  });
  // The chapters lie beside the wall, and it is some way over to them.
  book.addEventListener('pointerleave', () => {
    if (book === previewed) after(CLOSE_AFTER, () => shut());
  });
  panelOf(book).addEventListener('pointerenter', () => clearTimeout(timer));
}
document.addEventListener('keydown', (e) => {
  const open = e.key === 'Escape' && books.find((b) => b.open);
  if (!open) return;
  shut();
  // Back on the book, which has just been closed and does not show itself again.
  closedByKey = open;
  summaryOf(open).focus();
  closedByKey = null;
});
// On a wide screen the chapters lie over the page: a press beside them closes them.
document.addEventListener('click', (e) => {
  if (wide.matches && !e.target.closest('.home-book')) shut();
});

// ---- a chapter at random ----

document.querySelectorAll('[data-random]').forEach((button) =>
  button.addEventListener('click', () => {
    const chapters = document.querySelectorAll('.home-chapters a');
    chapters[Math.floor(Math.random() * chapters.length)].click();
  }));

// What is left of the last row on a wide screen; with less than three books' room
// it gets a row of its own. On a phone the shelf stretches it (home.css).
const container = document.getElementById('home-books');
const fitFree = () => {
  if (!wide.matches) {
    const open = books.find((b) => b.open);
    if (open) placeUnderRow(open);
    return;
  }
  const columns = getComputedStyle(container).gridTemplateColumns.split(' ').length;
  const left = columns - (books.length % columns);
  free.style.gridColumn = left < 3 || left === columns ? '1 / -1' : `span ${left}`;
};
free.hidden = false;

// ---- A–Z: only where the names are written out ----

const order = document.getElementById('home-order');
const testaments = [...container.children];
const walls = testaments.map((testament) => {
  const wall = testament.querySelector('.home-wall');
  return [wall, [...wall.children]];
});

const sortName = (book) => book.dataset.name.replace(/^\d+\.? /, '');
const alphabetical = () => {
  const sorted = [...books].sort((a, b) => sortName(a).localeCompare(sortName(b), document.documentElement.lang) || a.dataset.bookId - b.dataset.bookId);
  const wall = el('div', 'home-wall');
  wall.append(...sorted, free);
  container.replaceChildren(wall);
};
const bibleOrder = () => {
  for (const [wall, content] of walls) wall.append(...content);
  container.replaceChildren(...testaments);
};

const apply = () => {
  const az = wide.matches && readJSON('bible-book-view') === 'alphabetical';
  shut();
  if (az) alphabetical();
  else bibleOrder();
  for (const b of order.children) b.setAttribute('aria-pressed', String((b.dataset.order === 'alphabetical') === az));
  fitFree();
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
new ResizeObserver(fitFree).observe(container);
