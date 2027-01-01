// The contents of a long page (#694): which part is being read, and the way to the others.
// Markup: src/views/contents-bar.tsx.

import { foldsAway } from './fold-away.js';

const bar = document.querySelector('[data-contents]');
if (bar) {
  const aside = document.querySelector('[data-contents-aside]');
  const details = bar.querySelector('details');
  const over = bar.querySelector('.fl-bar-of');
  const now = bar.querySelector('.fl-bar-now');
  const unread = now.textContent;
  const buttons = [...bar.querySelectorAll('[data-contents-by]')];
  const lists = [bar, aside].filter(Boolean).map((nav) => [...nav.querySelectorAll('a')]);
  const ids = lists[0].map((a) => a.hash.slice(1));
  const places = ids.map((id) => document.getElementById(id));
  const inside = lists[0].map((a) => a.closest('ol ol')?.parentElement.querySelector('a').textContent);
  let at;
  // The last ones may be too short to come to the top: then the one that was asked for is where the reader is.
  let asked = -1;

  /** A list is scrolled to where the reader is in it. The page itself is not moved. */
  const showIn = (box, link) => {
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (top < 0 || top > box.clientHeight - link.offsetHeight) box.scrollTop += top - box.clientHeight / 2;
  };

  /** The list beside the text ends where the screen does, also before it has come to the top: all of it can be reached there. */
  function fit() {
    if (!aside?.offsetParent) return;
    aside.style.maxHeight = `${Math.max(200, innerHeight - aside.getBoundingClientRect().top - 16)}px`;
    aside.classList.toggle('has-more', aside.scrollTop + aside.clientHeight < aside.scrollHeight - 4);
  }
  aside?.addEventListener('scroll', fit, { passive: true });

  function update() {
    fit();
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 2;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const read = places.findLastIndex((place) => place.getBoundingClientRect().top <= line);
    const next = atEnd && asked > read ? asked : read;
    if (!atEnd) asked = -1;
    if (next === at) return;
    at = next;
    over.textContent = inside[at] ?? bar.dataset.name;
    now.textContent = lists[0][at]?.textContent ?? unread;
    buttons[0].disabled = at <= 0;
    buttons[1].disabled = at === places.length - 1;
    for (const links of lists) links.forEach((a, i) => {
      if (i === at) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (aside && at >= 0) showIn(aside, lists[1][at]);
  }

  /** Before the page moves there: what is folded is opened, and the list is put away. */
  function ask(i) {
    asked = i;
    if (places[i].tagName === 'DETAILS') places[i].open = true;
    details.open = false;
  }
  lists.forEach((links) => links.forEach((a, i) => a.addEventListener('click', () => { ask(i); requestAnimationFrame(update); })));
  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const i = Math.max(0, at + Number(button.dataset.contentsBy));
      ask(i);
      places[i].scrollIntoView();
      history.replaceState(history.state, '', `#${ids[i]}`);
      update();
    });
  }
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    const list = details.querySelector('ol');
    // Opened far down on the screen, the page goes up until all of the list is there.
    const below = list.getBoundingClientRect().bottom + 12 - innerHeight;
    if (below > 0) scrollBy({ top: below, behavior: 'instant' });
    if (at >= 0) showIn(list, lists[0][at]);
  });
  foldsAway(details);

  let waiting = false;
  const later = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; update(); });
  };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  update();
}
