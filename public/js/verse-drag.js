// Choosing verses by dragging over them (#615). With a mouse: press and drag over the text.
// With a finger that scrolls the page, so what is chosen has a handle at each end. Always
// whole verses: a part of one is made in the panel, where words are taken away (verse-cut.js).
//
// Alt and a drag gives the browser's own selection, and so does a double press.

import { followPointer } from './drag.js';
import { el } from './dom.js';

/** A press that wavers is not a drag. */
const WAVER = 6;

/**
 * @param verses  the element with the verses of the chapter
 * @param {{
 *   on: () => boolean,
 *   chosen: () => Element[],
 *   span: (a: Element, b: Element) => Element[],
 *   paint: (verses: Element[]) => void,
 *   choose: (verses: Element[]) => void,
 *   floor: () => number,
 * }} panel  `span` is the verses from one to another, `paint` marks some, `choose` opens the panel with them
 */
export function initVerseDrag(verses, panel) {
  /** The verse at a point of the screen; beside the text and between two verses, the nearest above. */
  function verseAt(x, y) {
    const hit = document.elementFromPoint(x, y)?.closest('.verse');
    if (hit && verses.contains(hit)) return hit;
    const all = [...verses.querySelectorAll('.verse')];
    return all.findLast((v) => v.getBoundingClientRect().top <= y) ?? all[0];
  }

  /** From `anchor` to where the pointer is. `lift` is from the pointer to the line it points at. */
  function follow(e, anchor, lift, done) {
    let picked = null;
    const waver = (x, y) => Math.hypot(x - e.clientX, y - e.clientY) < WAVER;
    followPointer(e, {
      floor: panel.floor,
      move(x, y) {
        if (!picked && waver(x, y)) return;
        verses.classList.add('is-dragging');
        picked = panel.span(anchor, verseAt(x, y + lift));
        panel.paint(picked);
      },
      end(dropped) {
        verses.classList.remove('is-dragging');
        if (picked && dropped) panel.choose(picked);
        else if (picked) panel.paint(panel.chosen());
        done?.(picked !== null);
      },
    });
  }

  // ---- with a mouse ----

  let wasDragged = false;
  const mine = (e) => e.button === 0 && !e.altKey && !e.metaKey && !e.ctrlKey && panel.on()
    && e.target.closest('.verse') && !e.target.closest('a, input, audio, button:not([data-verse-open])');

  verses.addEventListener('pointerdown', (e) => {
    wasDragged = false;
    if (e.pointerType === 'mouse' && !e.shiftKey && mine(e)) follow(e, e.target.closest('.verse'), 0, (dragged) => (wasDragged = dragged));
  });
  // The browser's own selection would be drawn on top of ours. The second press of two is its own.
  verses.addEventListener('mousedown', (e) => {
    if (e.detail > 1 || !mine(e) || (e.shiftKey && !panel.chosen().length)) return;
    e.preventDefault();
    getSelection().removeAllRanges();
  });
  // Before the press that opens one verse: a drag inside it ends in a click too.
  verses.addEventListener('click', (e) => {
    if (wasDragged) e.stopImmediatePropagation();
    else if (e.shiftKey && mine(e) && panel.chosen().length) panel.choose(panel.span(panel.chosen()[0], e.target.closest('.verse')));
    else return;
    wasDragged = false;
    e.preventDefault();
  }, true);

  // ---- with a finger: a handle at each end ----

  // The buttons in the panel do the same with the keyboard.
  const grips = ['start', 'end'].map((name) => {
    const grip = el('span', `rd-grip is-${name}`);
    grip.setAttribute('aria-hidden', 'true');
    grip.hidden = true;
    return grip;
  });
  verses.append(...grips);
  grips.forEach((grip, i) => grip.addEventListener('pointerdown', (e) => {
    const all = panel.chosen();
    if (!all.length || e.button !== 0) return;
    e.preventDefault();
    // The finger is beside the verse it moves, not on it.
    const line = edgeOf(all.at(i ? -1 : 0), i);
    follow(e, all.at(i ? 0 : -1), line.y + (i ? -8 : 8) - e.clientY);
  }));

  /** Where a verse begins or ends on the screen. In running text that is inside a line. */
  function edgeOf(verse, i) {
    const lines = [...verse.getClientRects()];
    const r = i ? lines.at(-1) : lines[0];
    return { x: i ? r.right : r.left, y: i ? r.bottom : r.top };
  }

  function place() {
    const all = panel.chosen();
    grips.forEach((grip, i) => {
      grip.hidden = !all.length;
      if (!all.length) return;
      const { x, y } = edgeOf(all.at(i ? -1 : 0), i);
      const box = verses.getBoundingClientRect();
      grip.style.left = `${x - box.left}px`;
      grip.style.top = `${y - box.top}px`;
    });
  }
  new ResizeObserver(place).observe(verses);
  return { place };
}
