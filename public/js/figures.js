// The figures of a chapter: a button fetches its page, and the figure in it opens
// under the buttons. On the map a place, or its name below, opens what stands
// about it in the chapter. (src/views/figures.tsx, src/routes/pages/figures.tsx)
import { play } from './live.js';

/** A row of names on a small screen with large text gets a map with larger names. */
const wantsLarge = (el) => (el.clientWidth * 16) / parseFloat(getComputedStyle(document.documentElement).fontSize) < 290;

function ready(figure) {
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

for (const root of document.querySelectorAll('[data-figures]')) {
  const buttons = [...root.querySelectorAll('.figs-row > a')];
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
      play(opened.get(button).querySelector('.art'));
    });
  }
  show(null);
}

for (const figure of document.querySelectorAll('main [data-figure]')) ready(figure);
