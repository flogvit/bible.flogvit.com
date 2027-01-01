// The front page. The server renders a page that works as it is; this adds what
// is the reader's own (where they stopped, their reading plan), the A–Z order, a
// chapter at random, and where the chapters of a book open.
//
// Links go through localeHref() and text through readStrings() (#33): the
// dictionary is on the server.

import { langParam, localeHref, readStrings } from './locale.js';
import * as plan from './reading-plan.js';
import { ownPlan } from './own-plans.js';
import { verseHash } from './verse-hash.js';
import { el, WIDE } from './dom.js';
import { putInFront, showPictures } from './chapter-pictures.js';
import { markRead, whenReadChanges } from './read-chapters.js';
import { HEART, isFavorite, pressFavorite } from './favorites.js';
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
// An address in the browser is encoded, and four books have ø or å in theirs.
const stoppedIn = position?.bookSlug && position.chapter && books.find((b) => decodeURIComponent(b.querySelector('.home-chapters a').pathname).endsWith(`/${position.bookSlug}/1`));
const free = document.getElementById('home-free');
if (position?.bookSlug && position.chapter) {
  const book = stoppedIn;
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
  // The chapter itself, in front of the cover, when there is time for it.
  if (book) {
    const later = window.requestIdleCallback ?? setTimeout;
    later(() => {
      for (const link of [pill, cell]) putInFront(link.querySelector('svg'), Number(book.dataset.bookId), Number(position.chapter)).catch(() => {});
    });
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
const progress = planId && plan.planProgress(planId);
const own = planId && ownPlan(planId);
/** The plan the reader follows, ours or their own (own-plans.js), or null. */
const followed = own
  ? Promise.resolve(own)
  : planId
    ? fetch(`/api/reading-plans/${encodeURIComponent(planId)}?${langParam()}`).then((res) => (res.ok ? res.json() : null)).catch(() => null)
    : Promise.resolve(null);
const [mark, dash] = JSON.parse(document.getElementById('home').dataset.marks);
const bookOf = (id) => books.find((b) => b.dataset.bookId === String(id));
const placeName = ({ bookId, chapter, start, end }) =>
  `${bookOf(bookId)?.dataset.name} ${chapter}${start ? `${mark}${start}${end > start ? dash + end : ''}` : ''}`;
const placeHref = ({ bookId, chapter, start, end }) =>
  bookOf(bookId).querySelector('.home-chapters a').getAttribute('href').replace(/1$/, `${chapter}${start ? verseHash(start, end) : ''}`);
const planPage = () => localeHref(`/leseplan/${own ? 'egen/' : ''}${encodeURIComponent(planId)}`);
const nameOf = (data) => data.name || t('is.untitled');

followed.then((data) => {
  if (!data) return;
  const parts = [nameOf(data)];
  if (progress?.startDate) {
    const next = plan.todaysReading(data, progress);
    const byCalendar = progress.pacing !== 'openended';
    if (byCalendar || next) parts.push(t('home.dayOf', { day: byCalendar ? Math.min(plan.currentDay(progress.startDate), data.days) : next.nr, total: data.days }));
    parts.push(next?.title ?? (next?.chapters ?? []).map(placeName).join(', '));
  }
  const row = document.getElementById('home-plan');
  row.textContent = parts.filter(Boolean).join(' · ');
  row.hidden = !document.getElementById('home-back').hidden;
});

// ---- what fits in the time the reader has (#573) ----

const read = readJSON('bible-reading-progress') || {};
/** Where to go on: in the chapter they stopped in, or after it when it is read. */
function goOnFrom() {
  if (!stoppedIn) return null;
  const { bookId } = stoppedIn.dataset;
  const chapter = Number(position.chapter);
  const done = read[`${bookId}-${chapter}`];
  const finished = done?.count > 0 && !done.verses && (done.lastAt ?? 0) >= (position.updatedAt ?? 0) - 3600_000;
  return finished ? `${bookId}-${chapter + 1}` : `${bookId}-${chapter}-${position.verse || 1}`;
}
const minutesText = (n) => (n === 1 ? t('cover.oneMinute') : t('cover.minutes', { n }));
const whatFits = async (query) => {
  const res = await fetch(`/api/time-to-read?${new URLSearchParams(query)}&${langParam()}`);
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
};
const dayNumber = Math.floor(Date.now() / 86400_000);

const time = document.getElementById('home-time');
if (time) {
  time.hidden = false;
  const place = time.querySelector('[data-time-answer]');
  let other = 0;
  let asked = 0;
  const ask = async (minutes) => {
    const mine = ++asked;
    const data = other ? null : await followed;
    const today = data && progress && plan.todaysReading(data, progress);
    const from = other ? null : goOnFrom();
    const answer = await whatFits({
      minutes,
      nr: dayNumber + other,
      ...(from && { from }),
      ...(today?.chapters?.length && { plan: today.chapters.map((p) => [p.bookId, p.chapter, ...(p.start ? [p.start, p.end] : [])].join('-')).join(',') }),
    });
    if (mine !== asked) return;
    const planned = answer.kind === 'plan';
    const link = el('a', 'home-time-link');
    // The text of a day is on the page of the plan.
    link.href = planned ? (today.text ? planPage() : placeHref(today.chapters[0])) : localeHref(answer.path);
    link.append(el('strong', '', planned ? today.chapters.map(placeName).join(', ') : answer.label), ' ', el('span', '', minutesText(answer.minutes)));
    const why = planned ? t('time.plan', { name: nameOf(data) }) : answer.kind === 'on' ? t('time.on') : t('time.whole', { time: minutesText(minutes) });
    const again = el('button', 'home-time-other', t('time.other'));
    again.type = 'button';
    again.addEventListener('click', () => {
      other++;
      ask(minutes).then(() => place.querySelector('button')?.focus()).catch(() => {});
    });
    place.replaceChildren(el('p', '', why), link, again);
    if (answer.watch) {
      const watch = el('a', 'home-time-link is-watch');
      watch.href = localeHref(answer.watch.path);
      watch.append(el('strong', '', answer.watch.label), ' ', el('span', '', minutesText(answer.watch.minutes)));
      place.append(el('p', '', t('time.psalm')), watch);
    }
  };
  for (const button of time.querySelectorAll('[data-minutes]')) {
    button.addEventListener('click', () => {
      for (const b of time.querySelectorAll('[data-minutes]')) b.setAttribute('aria-pressed', String(b === button));
      other = 0;
      ask(Number(button.dataset.minutes)).catch(() => {});
    });
  }
}

// ---- welcome back, after weeks away (#572) ----

const AWAY_MS = 21 * 86400_000;
const CLOSED = 'bible-welcome-closed';
const latest = (at, chapters) => Math.max(at?.updatedAt ?? 0, ...Object.values(chapters ?? {}).map((r) => r?.lastAt ?? 0));
const lastRead = latest(position, read);
if (stoppedIn && settings.readTracking !== 'manual' && lastRead && Date.now() - lastRead > AWAY_MS && readJSON(CLOSED, 0) !== lastRead) {
  const back = document.getElementById('home-back');
  const where = { bookId: Number(stoppedIn.dataset.bookId), chapter: Number(position.chapter) };
  const title = el('h2', '', t('back.title'));
  title.id = 'home-back-title';
  const close = el('button', 'home-back-close', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', t('common.close'));
  const ways = el('p', 'home-back-ways');
  const on = el('a', 'fl-action is-main', t('back.on'));
  on.href = document.getElementById('home-continue').href;
  ways.append(on);
  const what = el('p', 'home-back-what');
  back.append(title, close, el('p', '', t('back.last', { place: placeName(where) })), what, ways);
  back.hidden = false;
  document.getElementById('home-continue').hidden = true;
  document.getElementById('home-plan').hidden = true;
  const hide = () => {
    back.hidden = true;
    document.getElementById('home-continue').hidden = false;
    document.getElementById('home-plan').hidden = !document.getElementById('home-plan').textContent;
  };
  close.addEventListener('click', () => {
    writeJSON(CLOSED, lastRead);
    hide();
  });
  // They may have read on another device: the sync knows.
  document.addEventListener('bibel:sync-rebuilt', () => {
    if (latest(readJSON('bible-reading-position'), readJSON('bible-reading-progress')) > lastRead) hide();
  });

  fetch(`/api/chapter-context?${langParam()}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chapters: [where] }),
  })
    .then((res) => res.json())
    // «**Main theme:** God …»: the sentence itself.
    .then(([about]) => (what.textContent = /^\*\*[^*]+\*\*:?\s*(.+)$/m.exec(about?.summary ?? '')?.[1] ?? ''))
    .catch(() => {});

  followed.then((data) => {
    const next = data && progress && plan.todaysReading(data, { ...progress, pacing: 'openended' });
    if (!next) return;
    const link = el('a', 'fl-action', t('back.plan', { name: nameOf(data), day: next.nr }));
    link.href = next.text || !next.chapters?.length ? planPage() : placeHref(next.chapters[0]);
    link.addEventListener('click', () => plan.resumeAt(planId, next.nr));
    on.after(link);
  });
  whatFits({ minutes: 5, nr: dayNumber })
    .then((short) => {
      const link = el('a', 'home-back-short', `${t('back.short')}: ${short.label} · ${minutesText(short.minutes)}`);
      link.href = localeHref(short.path);
      ways.after(link);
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

  // The heart is for the whole of it, also when it is a passage (#564).
  const [bookId, chapter, start, end] = verse.dataset.verses.split('-').map(Number);
  const place = { bookId, chapter, start, end };
  const heart = el('button', 'home-heart');
  heart.type = 'button';
  heart.innerHTML = HEART;
  heart.setAttribute('aria-label', t('rd.isFavorite'));
  const kept = () => readJSON('bible-favorites', []);
  const paint = () => heart.setAttribute('aria-pressed', String(isFavorite(kept(), place)));
  heart.addEventListener('click', () => {
    if (!window.fvPlus?.gate(t('nav.favorites'))) return;
    writeJSON('bible-favorites', pressFavorite(kept(), place));
    paint();
  });
  document.addEventListener('bibel:sync-rebuilt', paint);
  addEventListener('pageshow', (e) => e.persisted && paint());
  paint();
  verse.append(heart);
}

// ---- the books ----

const wide = matchMedia(WIDE);
const summaryOf = (book) => book.querySelector('summary');
const panelOf = (book) => book.querySelector('.home-chapters');

const shut = (except) => {
  for (const book of books) if (book !== except) book.open = false;
};

// The chapters open under the row the book stands in, so that no book moves
// (home.css). Where the row ends is seen before the browser opens the book.
let shelf = [];
const stand = (inOrder) => {
  shelf = [...inOrder.map(summaryOf), free];
  [...inOrder, free].forEach((cell, i) => cell.style.setProperty('--at', i * 2));
};
stand(books);
const placeUnderRow = (book) => {
  // Below them all while the row is looked at, so that it is not split.
  book.style.setProperty('--after', shelf.length * 2);
  let last = shelf.indexOf(summaryOf(book));
  while (shelf[last + 1]?.offsetTop === shelf[last].offsetTop) last++;
  book.style.setProperty('--after', last * 2 + 1);
};

const showRead = (book) => markRead(panelOf(book).querySelector('ol'), Number(book.dataset.bookId), t);
whenReadChanges(() => books.filter((b) => b.open).forEach(showRead));

for (const book of books) {
  book.addEventListener('toggle', () => {
    if (!book.open) return;
    showRead(book);
    // `name` does this too, but not in every browser.
    shut(book);
    showPictures(panelOf(book).querySelector('ol'), Number(book.dataset.bookId));
    panelOf(book).scrollIntoView({ block: 'nearest' });
  });
  summaryOf(book).addEventListener('click', () => {
    if (book.open) return;
    shut();
    placeUnderRow(book);
  });
}
document.addEventListener('keydown', (e) => {
  const open = e.key === 'Escape' && books.find((b) => b.open);
  if (!open) return;
  shut();
  summaryOf(open).focus();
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
  if (wide.matches) {
    const columns = getComputedStyle(container).gridTemplateColumns.split(' ').length;
    const left = columns - (books.length % columns);
    free.style.gridColumn = left < 3 || left === columns ? '1 / -1' : `span ${left}`;
  }
  const open = books.find((b) => b.open);
  if (open) placeUnderRow(open);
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
  stand(sorted);
};
const bibleOrder = () => {
  for (const [wall, content] of walls) wall.append(...content);
  container.replaceChildren(...testaments);
  stand(books);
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
