// The drawing at the top of a page plays again when it is pressed (live.css).
// The settings call `play` too: the plumb line swings when something is changed.

/** Start the drawing's clock from the beginning. */
export function play(art) {
  if (!art) return;
  art.style.animation = 'none';
  art.getBoundingClientRect();
  art.style.animation = '';
}

document.addEventListener('click', (e) => play(e.target.closest?.('.band-art, .sky > .art')));
