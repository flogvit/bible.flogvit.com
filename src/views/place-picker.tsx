// Choosing verses by pressing them (#582): the book, the chapter, and the verses with their text.
// Filled in by public/js/place-picker.js, in a reading plan and in a manuscript.
import { bookName, booksData } from '../lib/books-data.ts';
import { tCtx } from '../lib/i18n.ts';

/** The two parts of the Bible, with their books. */
export const bibleParts = () => {
  const t = tCtx();
  return [
    { name: t('st.ot'), books: booksData.filter((b) => b.testament === 'OT') },
    { name: t('st.nt'), books: booksData.filter((b) => b.testament === 'NT') },
  ];
};

export function PlacePicker() {
  const t = tCtx();
  return (
    <div data-pick>
      <select class="mv-field" data-pick-book aria-label={t('op.pickBook')}>
        <option value="">{t('op.pickBook')}</option>
        {bibleParts().map((part) => (
          <optgroup label={part.name}>
            {part.books.map((b) => <option value={b.id}>{bookName(b)}</option>)}
          </optgroup>
        ))}
      </select>
      <div class="pe-cells" role="group" aria-label={t('op.pickChapters')} data-pick-chapters hidden></div>
      <div data-pick-verses hidden>
        <div class="pe-pick-head">
          <h3 data-pick-name></h3>
          <button type="button" class="fl-chip" data-pick-whole>{t('op.wholeChapter')}</button>
        </div>
        <p class="mv-under">{t('op.pickHint')}</p>
        <p class="mv-under" data-pick-answer role="status"></p>
        <ol class="pe-verses" data-pick-list></ol>
      </div>
    </div>
  );
}
