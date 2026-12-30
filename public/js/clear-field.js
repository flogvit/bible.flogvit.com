// The × in a search field, and Esc for the same (#504). The first Esc empties the
// field; the next is for what the field is in, a sheet or the quick search.

import { el } from './dom.js';

/** Give `input` a button that empties it. Returns what to call when the value is set by a script. */
export function clearable(input, label) {
  const button = el('button', 'field-clear', '✕');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = `${label} (Esc)`;
  const show = () => (button.hidden = !input.value);
  const clear = () => {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  };
  button.addEventListener('click', clear);
  input.addEventListener('input', show);
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !input.value) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    clear();
  });
  input.after(button);
  show();
  return show;
}
