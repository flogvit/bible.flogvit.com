// «Watch the story» (docs/claude/vandring.md): what is told on the walk through time, on the
// page of a story and in the chapter it is from.
//
// The picture in the band opens into a window as large as the screen. The story begins there by
// itself, and when it has been told the window closes into the picture again. Nothing of it is
// fetched before a reader is on the way to the button.

const buttons = document.querySelectorAll('[data-watch]');
const folded = document.querySelector('template[data-watch-window]');
const isPsalm = Boolean(folded?.content.querySelector('.walk-read'));
let coming = null;
const fetchAll = () => (coming ??= Promise.all([import('./walk.js'), sheet(folded.dataset.css)]));

for (const button of buttons) {
  for (const name of ['pointerenter', 'touchstart', 'focus']) button.addEventListener(name, () => fetchAll().catch(() => {}), { once: true, passive: true });
  button.addEventListener('click', async (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    button.classList.add('is-coming');
    try {
      const [{ start, isStill, hasRoom }] = await fetchAll();
      // A psalm can be read by one who wants no movement too. The stories are on the walk as a list, and
      // that is where they are for a screen with no room for the picture.
      const quiet = isStill();
      if (hasRoom(0) && (!quiet || isPsalm)) open(start, button, quiet);
      else leave(button);
    } catch {
      leave(button);
    } finally {
      button.classList.remove('is-coming');
    }
  });
}
/** To where it is told in words, unless the reader is there. */
const leave = ({ href }) => new URL(href).pathname !== location.pathname && location.assign(href);

// From the list of them: the reader has asked for it already, and is not asked again on the way back.
if (location.hash === '#se') {
  history.replaceState(history.state, '', location.pathname + location.search);
  // Not for a reader who wants no movement: there is no button then, but in a psalm.
  const shown = [...buttons].find((button) => button.getClientRects().length > 0);
  shown?.click();
}

/** The styles of the walk: nothing else on the page has any use for them. */
function sheet(href) {
  return new Promise((done, failed) => {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror: failed }));
  });
}

function open(start, button, quiet) {
  const page = document.documentElement;
  const box = folded.content.firstElementChild.cloneNode(true);
  page.style.setProperty('--watch-bar', `${innerWidth - page.clientWidth}px`);
  page.classList.add('is-watching');
  const byKeys = button.matches(':focus-visible');
  document.body.append(box);
  box.showModal();
  const putAway = start(box.querySelector('.walk'), { alone: true, quiet, ended: () => setTimeout(close, 450) });
  box.querySelector('[data-walk-play]').focus({ preventScroll: true, focusVisible: byKeys });
  unfold(box, button, false, quiet);
  // The text is behind the window, and nobody reads it (reading.js).
  document.dispatchEvent(new CustomEvent('bibel:page-covered', { detail: true }));

  let closing = null;
  const close = () => (closing ??= unfold(box, button, true, quiet).then(() => box.close()));
  box.addEventListener('cancel', (e) => {
    if (e.target !== box) return;
    e.preventDefault();
    // The list of the stories goes first.
    const list = box.querySelector('details[open]');
    if (list) list.open = false;
    else close();
  });
  // Also when the browser closes it by itself.
  box.addEventListener('close', () => {
    putAway();
    box.remove();
    page.classList.remove('is-watching');
    document.dispatchEvent(new CustomEvent('bibel:page-covered', { detail: false }));
    button.focus({ preventScroll: true });
  });
  // The keys are the story's: none of them goes to the next chapter.
  box.addEventListener('keydown', (e) => e.stopPropagation());
  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-watch-close]')) return close();
    // The verse is on this page too: back to it.
    const verse = e.target.closest('.walk-ref');
    const there = verse && !e.ctrlKey && !e.metaKey && here(verse);
    if (!there) return;
    e.preventDefault();
    close().then(there);
  });
}

/** From the picture in the band to the whole screen, and back into it. */
function unfold(box, button, back, quiet) {
  if (quiet) return box.animate({ opacity: back ? [1, 0] : [0, 1] }, { duration: 160, fill: back ? 'forwards' : 'none' }).finished;
  const from = button.querySelector('[data-watch-from]');
  const { top, left, right, bottom } = (from ?? button.closest('.band')).getBoundingClientRect();
  const [high, wide] = [box.offsetHeight, box.offsetWidth];
  const within = (v, most) => Math.min(Math.max(v, 0), most);
  const picture = { clipPath: `inset(${within(top, high - 2)}px ${within(wide - right, wide)}px ${within(high - bottom, high - 2)}px ${within(left, wide)}px round ${from ? 12 : 0}px)`, opacity: 0 };
  const whole = { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 };
  const frames = back ? [whole, { ...whole, offset: 0.0 }, { ...picture, opacity: 1, offset: 0.82 }, picture] : [picture, { ...picture, opacity: 1, offset: 0.18 }, whole];
  return box.animate(frames, { duration: back ? 460 : 620, easing: 'cubic-bezier(0.4, 0, 0.15, 1)', fill: back ? 'forwards' : 'none' }).finished;
}

/** What goes to this verse, when it is on the page the reader came from. */
function here({ href, dataset }) {
  const to = new URL(href);
  if (to.pathname === location.pathname && to.hash) return () => (location.hash = to.hash);
  const verse = document.querySelector(`[data-verse-ref="${CSS.escape(dataset.at)}"]`);
  return verse && (() => {
    verse.scrollIntoView({ block: 'center', behavior: 'smooth' });
    verse.classList.add('is-pointed');
    verse.addEventListener('animationend', () => verse.classList.remove('is-pointed'), { once: true });
  });
}
