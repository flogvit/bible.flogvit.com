// The rows with what there is about a verse (`/vers/<ref>`, and the verse panel
// of the chapter page): press a word of the original to see that word. The rows
// open and close by themselves (`<details>`). Loaded on its own by `/vers/`, and
// imported by verse-panel.js.

import { hideMediaTurnedOff } from './media.js';
import { readJSON } from './store.js';

hideMediaTurnedOff(readJSON('bible-settings'));

document.addEventListener('click', (e) => {
  const word = e.target instanceof Element ? e.target.closest('[data-w4w-word]') : null;
  const box = word?.closest('[data-w4w]');
  if (!box) return;
  box.querySelectorAll('[data-w4w-word]').forEach((w) => w.setAttribute('aria-pressed', String(w === word)));
  box.querySelectorAll('[data-w4w-explain]').forEach((x) => {
    x.hidden = x.dataset.w4wExplain !== word.dataset.w4wWord;
  });
});
