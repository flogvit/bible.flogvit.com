// «How are you?» (#523, src/views/how-are-you.tsx). Every answer is in the page from the
// start, and this shows one part at a time. What the reader presses is not sent, is not in
// the address and is not in the title. The one thing that is kept, on this device only, is
// the week the reader asks for (how-are-you-light.js).

import { el } from './dom.js';
import { DAYS, dayOf, lightOff, lightOn, readLight } from './how-are-you-light.js';
import { localeHref, readStrings } from './locale.js';

const html = document.documentElement;
const root = document.getElementById('hy');
const t = readStrings(root);
const data = JSON.parse(document.querySelector('[data-hy-data]').textContent);
const views = new Map([...root.querySelectorAll('[data-hy]')].map((view) => [view.dataset.hy, view]));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || html.dataset.motion === 'off';

/** Today's words, and the prayer the reader came from. False when the light is not on. */
function fillToday() {
  const light = readLight();
  const from = light && views.get(light.answer);
  if (!from) return false;
  const words = light.week[Math.min(dayOf(light), DAYS) - 1];
  const psalm = el('div', 'hy-psalm');
  for (const [number, text] of words.verses) {
    const p = el('p');
    p.append(el('sup', '', String(number)), text);
    psalm.append(p);
  }
  const chapter = el('a', '', words.ref);
  chapter.href = words.href;
  psalm.append(chapter);
  const prayer = from.querySelector('.hy-prayer').cloneNode(true);
  prayer.querySelector('.hy-breathe')?.remove();
  root.querySelector('[data-hy-today]').replaceChildren(psalm, prayer);
  return true;
}

// ---- from one part to another ----

/** Whoever cannot sleep is not met by a white page. */
let before = null;
function lightsOut(on) {
  if (on === (before !== null)) return;
  if (on) {
    before = html.dataset.fvTheme ?? '';
    html.dataset.fvTheme = 'dark';
  } else {
    if (before) html.dataset.fvTheme = before;
    else delete html.dataset.fvTheme;
    before = null;
  }
}

/** The part a link within the page leads to. */
const known = (hash) => (views.has(hash.slice(1)) ? hash.slice(1) : null);

function show(id) {
  const at = id === 'today' && !fillToday() ? 'start' : id;
  const view = views.get(at);
  for (const other of views.values()) other.hidden = other !== view;
  html.classList.remove(...[...html.classList].filter((c) => /^book-\d+$/.test(c)));
  html.classList.add(`book-${view.dataset.book}`);
  lightsOut(at === 'sleepless');
  stopBreath();
  scrollTo(0, 0);
  const title = view.querySelector('h1');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
}

/** The sky that was pressed grows into the band of the next part. */
function go(id, picture) {
  if (!document.startViewTransition || still()) return show(id);
  const name = (node, value) => node && (node.style.viewTransitionName = value);
  const band = picture && views.get(id)?.querySelector('.band-art:has(use)');
  if (band) name(picture, 'hy-sky');
  document
    .startViewTransition(() => {
      name(picture, '');
      show(id);
      name(band, 'hy-sky');
    })
    .finished.finally(() => name(band, ''));
}

root.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  const id = a && known(a.hash);
  if (!id || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  history.pushState({ hy: id }, '');
  go(id, a.querySelector('.hy-pic > svg'));
});

// ---- the buttons ----

const breath = { box: null, timer: 0 };
function stopBreath() {
  if (!breath.box) return;
  clearTimeout(breath.timer);
  setBreath(breath.box, false);
  breath.box = null;
}
function setBreath(box, on) {
  const button = box.querySelector('button');
  const inside = box.querySelector('.hy-breath');
  inside.hidden = !on;
  inside.classList.toggle('is-on', on);
  button.setAttribute('aria-expanded', String(on));
  button.classList.toggle('is-quiet', on);
  button.lastElementChild.textContent = t(on ? 'stop' : 'breathe');
}

root.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  const box = button.closest('[data-hy-breathe]');
  if (box) {
    if (breath.box) return stopBreath();
    breath.box = box;
    setBreath(box, true);
    box.querySelector('.hy-breath').scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
    // Four breaths of ten seconds. Without motion the words stand until the reader is done.
    if (!still()) breath.timer = setTimeout(stopBreath, 40_500);
    return;
  }
  const stay = button.closest('[data-hy-stay]');
  if (stay) {
    lightOn(stay.dataset.hyStay, data.weeks[data.sky[stay.dataset.hyStay]]);
    const home = el('a', '', t('seeFrontPage'));
    home.href = localeHref('/');
    stay.querySelector('p').replaceChildren(`${t('stayOn')} `, home);
    button.remove();
    home.focus({ preventScroll: true });
    return;
  }
  if (button.matches('[data-hy-off]')) {
    lightOff();
    location.href = localeHref('/');
  }
});

// ---- the first part ----

// #heavy leads to «Heavy», and leaves the address at once: it is never sent, and does not stay in the history.
const asked = known(location.hash);
const first = asked ?? history.state?.hy ?? 'start';
history.replaceState({ hy: first }, '', location.pathname + location.search);
if (first !== 'start') show(first);
addEventListener('popstate', (e) => {
  if (e.state?.hy) go(e.state.hy);
  else if (known(location.hash)) {
    const id = known(location.hash);
    history.replaceState({ hy: id }, '', location.pathname + location.search);
    go(id);
  }
});
