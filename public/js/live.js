// The drawing at the top of a page plays again when it is pressed (live.css).
// The settings call `play` too: the plumb line swings when something is changed.

/** Start the drawing's clock from the beginning. */
export function play(art) {
  if (!art) return;
  art.style.animation = 'none';
  art.getBoundingClientRect();
  art.style.animation = '';
}

document.addEventListener('click', (e) => play(e.target.closest?.('.band-art, .band .person, .sky > .art')));

// The parts of a picture are in a large file. In a list that is closed they are
// asked for when it opens (`later` in src/views/story.tsx).
document.addEventListener('toggle', ({ target }) => {
  if (!target.open) return;
  for (const use of target.querySelectorAll('use[data-href]')) {
    use.setAttribute('href', use.dataset.href);
    delete use.dataset.href;
  }
}, true);

// A phone has nothing to point with: when the reader has
// stopped scrolling a list, the picture nearest the middle plays once. Only that
// one: sixty at a time gave eleven frames a second on a slow phone.
//
// <ul data-live-list> … <PersonPicture /> or <GroupPicture /> … </ul>

if (document.querySelector('[data-live-list]') && matchMedia('(hover: none)').matches) {
  let wait;
  let last;
  const nearest = () => {
    const middle = innerHeight / 2;
    let found;
    let distance = innerHeight / 3;
    for (const frame of document.querySelectorAll('[data-live-list] .person-frame')) {
      const { top, height } = frame.getBoundingClientRect();
      const away = Math.abs(top + height / 2 - middle);
      if (away < distance) [found, distance] = [frame, away];
    }
    return found;
  };
  const settle = () => {
    const frame = nearest();
    if (!frame || frame === last) return;
    last?.classList.remove('is-near');
    (last = frame).classList.add('is-near');
  };
  addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(settle, 450); }, { passive: true });
}
