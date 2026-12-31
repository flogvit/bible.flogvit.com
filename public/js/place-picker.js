// Choosing what to read on a day of a plan by pressing it (#582): the book, the chapter, and
// the verses with their text. A chapter that is pressed is read whole until verses are chosen in it.

import { el } from './dom.js';
import { pickVerse, setChapter, versesOf } from './own-plans.js';
import { readTexts } from './ref-text.js';
import { markSaved } from './saved-fields.js';

const LONGEST = 176; // Psalm 119. A verse that is not there has no text.

/**
 * @param box the markup of `[data-pick]` in own-plans.tsx
 * @param day the day it fills in: `chapters` is changed
 */
export function placePicker(box, { day, books, start, t, onChange }) {
  const book = box.querySelector('[data-pick-book]');
  const cells = box.querySelector('[data-pick-chapters]');
  const part = box.querySelector('[data-pick-verses]');
  const whole = box.querySelector('[data-pick-whole]');
  const list = box.querySelector('[data-pick-list]');
  const answer = box.querySelector('[data-pick-answer]');
  let chapter = 0;
  const bookId = () => Number(book.value);
  const inDay = (n) => (day.chapters ?? []).some((p) => p.bookId === bookId() && p.chapter === n);
  const chosen = () => versesOf(day.chapters, bookId(), chapter);

  /** What is chosen, on what is already there: nothing moves, and the focus stays. */
  function paint() {
    for (const cell of cells.children) {
      const n = Number(cell.textContent);
      cell.setAttribute('aria-pressed', String(inDay(n)));
      cell.classList.toggle('is-here', n === chapter);
    }
    part.hidden = !chapter;
    if (!chapter) return;
    const verses = chosen();
    whole.setAttribute('aria-pressed', String(verses.length === 0 && inDay(chapter)));
    for (const row of list.children) row.firstElementChild.setAttribute('aria-pressed', String(verses.includes(Number(row.dataset.verse))));
  }

  const choose = (verses) => {
    day.chapters = setChapter(day.chapters, bookId(), chapter, verses);
    paint();
    onChange();
  };

  async function show(n) {
    chapter = n;
    const asked = `${bookId()}-${n}`;
    const here = () => asked === `${bookId()}-${chapter}`;
    box.querySelector('[data-pick-name]').textContent = `${book.selectedOptions[0].textContent} ${n}`;
    answer.textContent = '';
    list.replaceChildren();
    paint();
    try {
      const [id, all] = [bookId(), Array.from({ length: LONGEST }, (_, i) => i + 1)];
      const texts = await readTexts([{ bookId: id, chapter: n, verses: all }]);
      if (!here()) return;
      list.replaceChildren(...all.filter((v) => texts.get(`${id}-${n}-${v}`)).map((v) => {
        const row = el('li');
        row.dataset.verse = v;
        const button = el('button', 'pe-verse');
        button.type = 'button';
        button.append(el('span', 'pe-verse-nr', String(v)), ` ${texts.get(`${id}-${n}-${v}`)}`);
        button.addEventListener('click', () => choose(pickVerse(chosen(), v)));
        row.append(button);
        return row;
      }));
      paint();
      list.scrollTop = 0;
      const first = list.querySelector('[aria-pressed="true"]');
      if (first) list.scrollTop = first.offsetTop - list.offsetTop;
    } catch {
      if (here()) answer.textContent = t('op.noNet');
    }
  }

  function showBook() {
    markSaved([book]); // Where the reader looks; what is chosen is kept in the day.
    chapter = 0;
    const count = books.find((b) => b.id === bookId())?.chapters ?? 0;
    cells.hidden = count === 0;
    cells.replaceChildren(...Array.from({ length: count }, (_, i) => {
      const cell = el('button', 'pe-cell', String(i + 1));
      cell.type = 'button';
      cell.addEventListener('click', () => {
        if (!inDay(i + 1)) {
          chapter = i + 1;
          choose([]);
        }
        show(i + 1);
      });
      return cell;
    }));
    paint();
  }
  book.addEventListener('change', showBook);
  whole.addEventListener('click', () => choose([]));

  if (start) book.value = String(start);
  showBook();
  return {
    paint,
    /** A place that is chosen, to change it. */
    open(place) {
      book.value = String(place.bookId);
      showBook();
      show(place.chapter);
      (list.firstElementChild ?? cells.children[place.chapter - 1]).focus();
    },
  };
}
