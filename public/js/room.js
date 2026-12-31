// The large screen on the reader's own phone (#578). It follows what is shown until the reader goes
// back to something; then it stays there, and one press leads to what is shown now.

import { readStrings } from './locale.js';
import { shareOrCopy } from './share.js';

const root = document.querySelector('[data-room]');
const t = readStrings(document.body);
const id = root.dataset.room;
const [state, view, list, now] = ['state', 'view', 'list', 'now'].map((name) => root.querySelector(`[data-room-${name}]`));
const edition = root.querySelector('[data-room-edition]');
const locale = document.documentElement.lang;

let items = JSON.parse(root.dataset.shown).items;
/** Which one the reader looks at; null is the last, whatever it is. */
let chosen = null;
let over = false;
/** The number of the one that stands on the page. */
let stands = items.length - 1;

/** Names on a map on a small screen with large text (figures.js). */
const wantsLarge = () => (view.clientWidth * 16) / parseFloat(getComputedStyle(document.documentElement).fontSize) < 290;

// ---- one thing ----

const pieces = new Map();
function piece(ref) {
  const query = new URLSearchParams({ item: ref, bible: edition.value, lang: locale });
  if (ref.startsWith('kart:') && wantsLarge()) query.set('tekst', 'stor');
  const url = `/api/rooms/piece?${query}`;
  if (!pieces.has(url)) {
    pieces.set(url, fetch(url).then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status))))).catch((e) => {
      pieces.delete(url);
      throw e;
    }));
  }
  return pieces.get(url);
}

const at = () => chosen ?? items.length - 1;

let asked = 0;
/** Puts the chosen one on the page. What is there stays until the next one is ready. */
async function show({ focus = false } = {}) {
  paint();
  const n = at();
  if (n < 0) return;
  const mine = ++asked;
  for (let wait = 500; ; wait = Math.min(wait * 2, 8000)) {
    try {
      const html = await piece(items[n].ref);
      if (mine !== asked) return;
      view.innerHTML = html;
      stands = n;
      paint();
      if (focus) {
        view.querySelector('h2').focus({ preventScroll: true });
        state.scrollIntoView({ block: 'start' });
      }
      return;
    } catch {
      // A poor network: again, a little later. Not all of the hall at the same moment.
      await new Promise((done) => { setTimeout(done, wait * (0.75 + Math.random() / 2)); });
      if (mine !== asked) return;
    }
  }
}

function paint() {
  const last = items.length - 1;
  state.textContent = over ? t('room.ended') : last < 0 ? t('room.nothing') : at() === last ? t('room.isNow') : t('room.isBefore');
  root.classList.toggle('is-back', at() !== last);
  now.hidden = at() === last;
  if (!now.hidden) now.querySelector('span').textContent = items[last].name;
  list.hidden = items.length < 2;
  const ol = list.querySelector('ol');
  while (ol.children.length < items.length) {
    const n = ol.children.length;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = items[n].name;
    button.addEventListener('click', () => {
      // The last one is what is shown: whoever chooses it follows again.
      chosen = n === items.length - 1 ? null : n;
      void show({ focus: true });
    });
    const li = document.createElement('li');
    li.append(button);
    ol.prepend(li);
  }
  [...ol.children].forEach((li, i) => {
    const button = li.firstChild;
    if (items.length - 1 - i === at()) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

now.addEventListener('click', () => {
  chosen = null;
  void show({ focus: true });
});

view.addEventListener('click', (e) => {
  const button = e.target.closest('[data-room-share]');
  if (!button) return;
  void shareOrCopy({ title: button.dataset.title, url: new URL(button.dataset.roomShare, location.href).href }, async (url) => {
    button.textContent = await navigator.clipboard.writeText(url).then(() => t('fl.copied'), () => t('fl.copyFailed'));
  });
});

// ---- language and edition ----

root.querySelector('[data-room-language]').addEventListener('change', (e) => {
  // Another language has another edition of its own, unless one has been chosen here.
  const own = new URL(location.href).searchParams.get('bible');
  location.replace(`/${e.target.value}/skjerm/${id}${own ? `?bible=${encodeURIComponent(own)}` : ''}`);
});
edition.addEventListener('change', () => {
  const url = new URL(location.href);
  url.searchParams.set('bible', edition.value);
  history.replaceState(null, '', url);
  const name = root.querySelector('[data-room-edition-name]');
  name.textContent = edition.selectedOptions[0].textContent;
  name.hidden = false;
  void show();
});

// ---- what is shown ----

let line = null;
let again = 0;
function listen() {
  clearTimeout(again);
  line?.close();
  if (over) return;
  line = new EventSource(`/api/rooms/${id}/stream?lang=${locale}`);
  line.addEventListener('shown', (e) => {
    const news = JSON.parse(e.data);
    const before = items.length;
    items = [...items.slice(0, news.from), ...news.items];
    // The same as we had, after a while without a network.
    if (items.length === before && stands === at()) return paint();
    void (chosen === null ? show() : paint());
  });
  line.addEventListener('ended', end);
  line.onerror = () => {
    // The browser tries by itself while the line is only broken. An answer with a number closes it.
    if (line.readyState !== EventSource.CLOSED) return;
    again = setTimeout(async () => {
      const gone = await fetch(`/api/rooms/${id}`).then((res) => res.status === 404, () => false);
      if (gone) end();
      else listen();
    }, 2000 + Math.random() * 4000);
  };
}
function end() {
  over = true;
  line?.close();
  // What the reader has open stays until the page is closed.
  paint();
}

// A phone that has been locked has often lost the line without knowing it.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) listen();
});
window.addEventListener('online', listen);

paint();
listen();
