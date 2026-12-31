// Rows that are dragged up and down by a handle (#582). The rows also have buttons that move
// them: a drag needs a pointer.

/** `onDrop(from, to)`: the row at `from` now stands at `to`. The caller makes the list again. */
export function dragRows(list, handle, onDrop) {
  list.addEventListener('pointerdown', (e) => {
    const row = e.target.closest(handle)?.closest('li');
    if (!row || e.button !== 0) return;
    e.preventDefault();
    const rows = [...list.children];
    const from = rows.indexOf(row);
    const next = row.nextSibling;
    let y = e.clientY;
    let frame = 0;
    row.classList.add('is-dragged');

    const place = () => {
      const other = [...list.children].find((r) => {
        if (r === row) return false;
        const { top, height } = r.getBoundingClientRect();
        return y < top + height / 2;
      });
      if (row.nextSibling !== (other ?? null)) list.insertBefore(row, other ?? null);
    };
    // Near the edge of the screen the page follows.
    const step = () => {
      const edge = 90;
      const by = y < edge ? y - edge : y > innerHeight - edge ? y - (innerHeight - edge) : 0;
      if (by) {
        scrollBy(0, by / 6);
        place();
      }
      frame = requestAnimationFrame(step);
    };
    const move = (ev) => {
      y = ev.clientY;
      place();
    };
    const end = (ev) => {
      cancelAnimationFrame(frame);
      for (const [name, act] of listeners) removeEventListener(name, act);
      row.classList.remove('is-dragged');
      const to = [...list.children].indexOf(row);
      if (ev.type !== 'pointerup') list.insertBefore(row, next);
      else if (to !== from) onDrop(from, to);
    };
    const escape = (ev) => ev.key === 'Escape' && end(ev);
    const listeners = [['pointermove', move], ['pointerup', end], ['pointercancel', end], ['keydown', escape]];
    for (const [name, act] of listeners) addEventListener(name, act);
    frame = requestAnimationFrame(step);
  });
}
