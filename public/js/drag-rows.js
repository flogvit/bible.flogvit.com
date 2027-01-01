// Rows that are dragged up and down by a handle (#582). The rows also have buttons that move
// them: a drag needs a pointer.

import { followPointer } from './drag.js';

/** `onDrop(from, to)`: the row at `from` now stands at `to`. The caller makes the list again. */
export function dragRows(list, handle, onDrop) {
  list.addEventListener('pointerdown', (e) => {
    const row = e.target.closest(handle)?.closest('li');
    if (!row || e.button !== 0) return;
    e.preventDefault();
    const from = [...list.children].indexOf(row);
    const next = row.nextSibling;
    row.classList.add('is-dragged');
    followPointer(e, {
      move(_, y) {
        const other = [...list.children].find((r) => {
          if (r === row) return false;
          const { top, height } = r.getBoundingClientRect();
          return y < top + height / 2;
        });
        if (row.nextSibling !== (other ?? null)) list.insertBefore(row, other ?? null);
      },
      end(dropped) {
        row.classList.remove('is-dragged');
        const to = [...list.children].indexOf(row);
        if (!dropped) list.insertBefore(row, next);
        else if (to !== from) onDrop(from, to);
      },
    });
  });
}
