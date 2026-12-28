// The columns beside the text are as high as what is seen of the page (#446): below
// the title of the chapter at the top, above the footer at the end. Each of them
// scrolls by itself, so nothing in them may lie outside the screen.

const page = document.querySelector('.rd-page');
const wide = matchMedia('(min-width: 68.75em)');
/** Never lower than this, however little is left beside a tall title. */
const LEAST = 200;

let asked = 0;
let room = '';
function fit() {
  asked = 0;
  if (!wide.matches) return;
  const { top, bottom } = page.getBoundingClientRect();
  const header = document.querySelector('.site-header')?.offsetHeight ?? 0;
  const next = `${Math.max(LEAST, Math.round(Math.min(innerHeight, bottom) - Math.max(header, top)))}px`;
  if (next === room) return;
  room = next;
  page.style.setProperty('--rd-room', room);
}
const ask = () => (asked ||= requestAnimationFrame(fit));

if (page) {
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  // The title above and the text itself change height as well: a larger text, an insight that opens.
  if ('ResizeObserver' in window) new ResizeObserver(ask).observe(document.body);
  fit();
}
