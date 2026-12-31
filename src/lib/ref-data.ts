import { bookName, booksData } from './books-data.ts';
import { verseRefBook, verseRefMarks } from './verse-ref-label.ts';

/** The books and the marks as public/js/ref-text.js needs them to read a reference, and to write one. */
export const refData = () => ({
  'data-books': JSON.stringify(
    booksData.map((b) => [b.short_name.toLowerCase(), b.id, bookName(b), verseRefBook(b.id), verseRefBook(b.id, 'nb'), b.chapters]),
  ),
  'data-marks': JSON.stringify(verseRefMarks()),
});
