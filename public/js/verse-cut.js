// The text that will be copied, in the verse panel (#615): the words of what is chosen, and
// some of them can be taken away. Drag over them or press them, and do the same to have them
// back. It is no field to write in: under a reference there are only words that stand there.

import { el } from './dom.js';
import { followPointer } from './drag.js';

/**
 * What is left of some verses. `verses` is the words of each, `cut(v, w)` whether a word is
 * taken away. Between words that do not follow each other there are three dots.
 * `first` and `last` are the verses it begins and ends in, null when nothing is left.
 */
export function leftOf(verses, cut) {
  let text = '';
  let [first, last] = [null, null];
  let gap = false;
  verses.forEach((words, v) => words.forEach((word, w) => {
    if (cut(v, w)) return void (gap = true);
    text += text === '' ? word : gap ? ` … ${word}` : ` ${word}`;
    gap = false;
    first ??= v;
    last = v;
  }));
  return { text, first, last };
}

/**
 * @param box       the element the words stand in
 * @param onChange  called when the reader has taken away words or had them back
 */
export function initVerseCut(box, onChange) {
  /** What is taken away, per verse, so it is kept when one more verse is taken with. */
  const cuts = new Map();
  let shown = [];
  const buttons = () => [...box.children];
  const isCut = (b) => b.getAttribute('aria-pressed') === 'false';
  const set = (b, on) => b.setAttribute('aria-pressed', String(!on));

  function keep() {
    buttons().forEach((b) => {
      const { id } = shown[b.dataset.v];
      const words = cuts.get(id) ?? new Set();
      if (isCut(b)) words.add(Number(b.dataset.w));
      else words.delete(Number(b.dataset.w));
      cuts.set(id, words);
    });
    onChange();
  }

  /** `list`: `{ id, text }` for each verse. */
  function show(list) {
    shown = list.map(({ id, text }) => ({ id, words: text.split(/\s+/).filter(Boolean) }));
    box.replaceChildren(...shown.flatMap(({ id, words }, v) => words.map((word, w) => {
      // The space is inside the button, so a line that is taken away is one line.
      const b = el('button', 'vc-word', `${word} `);
      b.type = 'button';
      b.tabIndex = -1;
      b.dataset.v = v;
      b.dataset.w = w;
      set(b, cuts.get(id)?.has(w) ?? false);
      return b;
    })));
    if (box.firstChild) box.firstChild.tabIndex = 0;
  }

  // ---- with a pointer ----

  box.addEventListener('pointerdown', (e) => {
    const from = e.target.closest('.vc-word');
    if (!from || e.button !== 0) return;
    const all = buttons();
    const before = all.map(isCut);
    const on = !isCut(from);
    const a = all.indexOf(from);
    let b = a;
    let dragged = false;
    followPointer(e, {
      // The box scrolls by itself; the page behind it stands still.
      floor: () => Infinity,
      move(x, y) {
        const at = document.elementFromPoint(x, y)?.closest('.vc-word');
        if (at && box.contains(at)) b = all.indexOf(at);
        if (b === a && !dragged) return;
        dragged = true;
        all.forEach((word, i) => set(word, i >= Math.min(a, b) && i <= Math.max(a, b) ? on : before[i]));
      },
      end(dropped) {
        // A finger that scrolls the box has pressed nothing: the browser took the pointer.
        if (!dropped) return all.forEach((word, i) => set(word, before[i]));
        if (!dragged) set(from, on);
        keep();
      },
    });
  });
  // No selection of the browser's own while words are dragged over.
  box.addEventListener('mousedown', (e) => e.preventDefault());

  // ---- with the keyboard: one stop, the arrows go from word to word ----

  function go(from, to) {
    if (!to) return;
    from.tabIndex = -1;
    to.tabIndex = 0;
    to.focus();
  }
  box.addEventListener('keydown', (e) => {
    const at = e.target.closest('.vc-word');
    if (!at) return;
    const to = { ArrowRight: at.nextSibling, ArrowLeft: at.previousSibling, Home: box.firstChild, End: box.lastChild }[e.key];
    if (to === undefined) return;
    // The arrows lead to the next chapter on the rest of the page.
    e.preventDefault();
    e.stopPropagation();
    // With shift the next word becomes as this one.
    if (e.shiftKey && to && to !== at) {
      set(to, isCut(at));
      keep();
    }
    go(at, to);
  });
  box.addEventListener('click', (e) => {
    // A pointer has done its work above; this is Enter and the space bar, and a screen reader.
    const at = e.target.closest('.vc-word');
    if (!at || e.detail !== 0) return;
    set(at, !isCut(at));
    keep();
  });

  return {
    show,
    /** Every word is back. `forget` for a new choice, without telling anyone. */
    restore() {
      cuts.clear();
      buttons().forEach((b) => set(b, false));
      onChange();
    },
    forget: () => cuts.clear(),
    left: () => leftOf(shown.map((v) => v.words), (v, w) => cuts.get(shown[v].id)?.has(w) ?? false),
    isCut: () => shown.some(({ id }) => cuts.get(id)?.size),
  };
}
