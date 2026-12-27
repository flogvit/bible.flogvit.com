// The search page (#331): hides the kinds of hits and the commentaries the
// reader has turned off in the settings, and adds «show more» in place. Without
// it every kind is shown, and «show more» is the next page.

import { readJSON } from './store.js';
import { commentaryOn, hideCommentariesTurnedOff } from './commentary-render.js';

const settings = readJSON('bible-settings') || {};
const types = settings.searchResultTypes || {};
for (const chip of document.querySelectorAll('[data-search-type]')) {
  const works = chip.dataset.works?.split(' ');
  if (types[chip.dataset.searchType] === false || (works && !works.some((work) => commentaryOn(settings, work)))) chip.hidden = true;
}
hideCommentariesTurnedOff(settings);

document.addEventListener('click', async (e) => {
  const more = e.target.closest?.('[data-more]');
  if (!more || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (more.hasAttribute('aria-disabled')) return;
  more.setAttribute('aria-disabled', 'true');
  try {
    const res = await fetch(more.href);
    if (!res.ok) throw new Error(String(res.status));
    const next = new DOMParser().parseFromString(await res.text(), 'text/html');
    const rows = [...next.querySelectorAll('[data-rows] > *')];
    const last = document.querySelector('[data-rows] > :last-child');
    // The next verses of a book go on under the name that is there.
    if (rows[0]?.dataset.book && rows[0].dataset.book === last?.dataset.book) {
      last.append(...rows.shift().querySelectorAll('.sr-row, .fl-link'));
      last.querySelector('.fl-link')?.remove();
    }
    document.querySelector('[data-rows]').append(...rows);
    hideCommentariesTurnedOff(settings);
    const after = next.querySelector('[data-more]');
    if (after) more.replaceWith(after);
    else more.remove();
    rows[0]?.querySelector('a')?.focus({ preventScroll: true });
  } catch {
    location.href = more.href; // The page itself says what is wrong.
  }
});

// A book is five pixels wide on a phone: a press between two takes the nearest.
document.querySelector('.sr-bars')?.addEventListener('click', (e) => {
  if (e.target.closest('a')) return;
  const books = [...e.currentTarget.querySelectorAll('a')];
  const away = (a) => Math.abs(a.getBoundingClientRect().left - e.clientX);
  const nearest = books.reduce((best, a) => (away(a) < away(best) ? a : best));
  if (away(nearest) < 24) nearest.click();
});
