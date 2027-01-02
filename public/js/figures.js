// The figures of a chapter: a button fetches its page, and the figure in it opens
// under the buttons. (src/views/figures.tsx, src/routes/pages/figures.tsx)
import { play } from './live.js';

/** A row of names on a small screen with large text gets a map with larger names. */
const wantsLarge = (el) => (el.clientWidth * 16) / parseFloat(getComputedStyle(document.documentElement).fontSize) < 290;

const written = (n) => new Intl.NumberFormat(document.documentElement.lang).format(n);
const press = (buttons, at) => { for (const b of buttons) b.setAttribute('aria-pressed', String(b === at)); };

/** Buttons that choose which of the `data-only` parts is shown. */
function steps(root) {
  const buttons = [...root.querySelectorAll('[data-step]')];
  const to = (i) => {
    root.dataset.at = i;
    for (const part of root.querySelectorAll('[data-only]')) {
      // An <svg> has no `hidden` of its own.
      part.toggleAttribute('hidden', part.dataset.only !== String(i));
    }
    press(buttons, buttons[i]);
  };
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    to(i);
    play(root.querySelector('.fig-art:not([hidden]) > .art'));
  }));
  to(Number(root.dataset.steps));
}

/** Genesis 5: the line goes through the years, and those who are alive light up. */
function lives(root) {
  const slider = root.querySelector('input');
  const people = [...root.querySelectorAll('[data-born]')];
  const bars = root.querySelectorAll('.fig-life:not([data-born])');
  const show = () => {
    const year = Number(slider.value);
    const alive = people.filter((p, i) => {
      const lives = Number(p.dataset.born) <= year && year < Number(p.dataset.died);
      for (const part of [p, bars[i]]) part.classList.toggle('is-alive', lives);
      return lives;
    });
    root.querySelector('[data-now]').style.transform = `translateX(${14 + (year * 338) / 2010}px)`;
    root.querySelector('.fig-title').textContent = root.dataset.heading.replace('{year}', year).replace('{n}', alive.length).replace('{all}', people.length);
    root.querySelector('[data-alive]').textContent = alive.map((p) => `${p.dataset.name} (${year - Number(p.dataset.born)})`).join(', ');
  };
  slider.addEventListener('input', show);
  show();
}

/** Matthew 18: how much of the debt the reader has been through. */
function debt(root) {
  const field = root.querySelector('.fig-debt');
  const dots = field.querySelector('.fig-dots');
  const all = Number(root.dataset.debt);
  const seen = root.querySelector('[data-seen]');
  const show = () => {
    const way = Math.min(1, field.scrollTop / Math.max(1, field.scrollHeight - field.clientHeight));
    const at = way < 0.004 ? 0 : way > 0.985 ? 2 : 1;
    for (const part of root.querySelectorAll('[data-only]')) part.hidden = Number(part.dataset.only) !== at;
    seen.textContent = seen.dataset.seen.replace('{n}', written(Math.round((way * all) / 1000) * 1000));
    root.querySelector('.fig-way span').style.width = `${way * 100}%`;
  };
  new ResizeObserver(([entry]) => {
    const across = Math.floor(entry.contentRect.width / 3);
    if (across > 0) dots.style.height = `${Math.ceil(all / across) * 3}px`;
    show();
  }).observe(field);
  field.addEventListener('scroll', show, { passive: true });
  show();
}

/** Mark 15: the sun goes over Golgotha, and is dark from the sixth hour to the ninth. */
function friday(root) {
  const slider = root.querySelector('input');
  const buttons = [...root.querySelectorAll('[data-hour]')];
  const show = () => {
    const hour = Number(slider.value);
    root.dataset.sky = hour >= 12 && hour < 15 ? 'dark' : hour < 7 || hour > 16.5 ? 'dusk' : 'day';
    root.querySelector('.fig-sun').style.transform = `translate(${28 + ((hour - 6) * 310) / 12}px, ${150 - 104 * Math.sin(((hour - 6) * Math.PI) / 12)}px)`;
    slider.setAttribute('aria-valuetext', `${Math.floor(hour)}:${String((hour % 1) * 60).padStart(2, '0')}`);
    press(buttons, buttons.findLast((b) => Number(b.dataset.hour) <= hour));
  };
  slider.addEventListener('input', show);
  for (const button of buttons) button.addEventListener('click', () => { slider.value = button.dataset.hour; show(); });
  show();
}

const PARTS = { '[data-steps]': steps, '[data-lives]': lives, '[data-debt]': debt, '[data-friday]': friday };

function ready(figure) {
  for (const [part, start] of Object.entries(PARTS)) {
    const root = figure.querySelector(part);
    if (root) start(root);
  }
  if (figure.querySelector('[data-place-card]')) places(figure);
}

/** The map: a place, or its name below, opens what stands about it. */
function places(figure) {
  const cards = [...figure.querySelectorAll('[data-place-card]')];
  for (const card of cards) card.hidden = true;
  const choose = (i) => {
    cards.forEach((card, n) => { card.hidden = n !== i; });
    for (const el of figure.querySelectorAll('.map [data-place]')) el.classList.toggle('is-chosen', Number(el.dataset.place) === i);
    for (const chip of figure.querySelectorAll('.fl-chip')) chip.setAttribute('aria-pressed', String(Number(chip.dataset.place) === i));
    // The words of the first verse, in the edition the reader has open.
    const words = cards[i]?.querySelector('[data-place-text]');
    const verse = cards[i]?.querySelector('.fig-verses a')?.hash.slice(1);
    const text = verse && document.getElementById(verse)?.querySelector('.verse-text');
    if (words && text) Object.assign(words, { textContent: text.textContent.trim(), lang: text.closest('[lang]')?.lang ?? '', dir: 'auto' });
  };
  figure.addEventListener('click', (e) => {
    const at = e.target.closest('[data-place]');
    if (!at || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const i = Number(at.dataset.place);
    choose(cards[i].hidden ? i : -1);
  });
  for (const chip of figure.querySelectorAll('.fl-chip')) {
    chip.setAttribute('role', 'button');
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); chip.click(); } });
  }
}

/** The large map: from /kart, the first time, and the same one after that (#422). */
let atlas;
async function openAtlas(link, map, place) {
  try {
    atlas ??= (async () => {
      const { start } = await import('./atlas.js');
      let dialog = document.querySelector('[data-atlas]');
      if (!dialog) {
        const res = await fetch(link.href);
        if (!res.ok) throw new Error(String(res.status));
        dialog = document.adoptNode(new DOMParser().parseFromString(await res.text(), 'text/html').querySelector('[data-atlas]'));
        document.body.append(dialog);
      }
      return start(dialog);
    })();
    (await atlas).open(map, map.closest('[class*="book-"]'), place);
  } catch {
    atlas = undefined;
    if (link.pathname !== location.pathname) location.assign(link.href);
  }
}
document.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const chip = e.target.closest?.('[data-atlas-place]');
  // A place on the small map opens its verses below it; the rest of the map opens the large one.
  const art = chip ? chip.closest('.fig').querySelector('.fig-art') : e.target.closest?.('.fig-art');
  const link = art?.querySelector('[data-open-atlas]');
  if (!link || e.defaultPrevented) return;
  e.preventDefault();
  openAtlas(link, art.querySelector('.map'), chip?.dataset.atlasPlace);
});

// `/kart#<place>`: the large map, at that place (#581).
{
  const art = document.querySelector('.atlas-page .fig-art');
  const place = location.hash.slice(1);
  if (art && place) openAtlas(art.querySelector('[data-open-atlas]'), art.querySelector('.map'), place);
}

for (const root of document.querySelectorAll('[data-figures]')) {
  const buttons = [...root.querySelectorAll('.figs-row > a:not([data-door])')];
  const opened = new Map();
  const show = (chosen) => {
    for (const button of buttons) {
      button.setAttribute('aria-expanded', String(button === chosen));
      if (opened.has(button)) opened.get(button).hidden = button !== chosen;
    }
  };
  for (const button of buttons) {
    button.setAttribute('role', 'button');
    button.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); button.click(); } });
    button.addEventListener('click', async (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (button.getAttribute('aria-expanded') === 'true') return show(null);
      if (!opened.has(button)) {
        const url = new URL(button.href);
        if (wantsLarge(root)) url.searchParams.set('tekst', 'stor');
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(String(res.status));
          const figure = document.adoptNode(new DOMParser().parseFromString(await res.text(), 'text/html').querySelector('[data-figure]'));
          ready(figure);
          if (opened.has(button)) return;
          root.append(figure);
          opened.set(button, figure);
        } catch {
          location.assign(button.href);
          return;
        }
      }
      show(button);
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      play(opened.get(button).querySelector('.fig-art:not([hidden]) > .art'));
    });
  }
  show(null);
}

for (const figure of document.querySelectorAll('main [data-figure]')) ready(figure);
