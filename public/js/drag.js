// What every drag on the site does: follow the pointer until it is let go, and let the
// page follow when the pointer comes near the edge of the screen.

/**
 * `move(x, y)` for each step, also when it is the page that moves. `end(dropped)` once:
 * false when the browser took the pointer, or the reader pressed Escape.
 * `floor()` is where the page is covered from, when something lies over the bottom of it.
 */
export function followPointer(e, { move, end, floor = () => innerHeight }) {
  let [x, y] = [e.clientX, e.clientY];
  let moved = false;
  const step = () => {
    const edge = 90;
    const bottom = floor() - edge;
    // A press near the edge is not yet a drag towards it.
    const by = !moved ? 0 : y < edge ? y - edge : y > bottom ? y - bottom : 0;
    if (by) {
      scrollBy({ top: by / 6, behavior: 'instant' });
      move(x, y);
    }
    frame = requestAnimationFrame(step);
  };
  let frame = requestAnimationFrame(step);
  const on = new AbortController();
  const stop = (dropped) => {
    cancelAnimationFrame(frame);
    on.abort();
    end(dropped);
  };
  const listen = (name, act) => addEventListener(name, act, { signal: on.signal, capture: true });
  listen('pointermove', (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    [x, y, moved] = [ev.clientX, ev.clientY, true];
    move(x, y);
  });
  listen('pointerup', (ev) => ev.pointerId === e.pointerId && stop(true));
  listen('pointercancel', (ev) => ev.pointerId === e.pointerId && stop(false));
  listen('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    ev.stopPropagation();
    stop(false);
  });
}
