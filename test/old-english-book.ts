// Matthew Henry is put into modern English book by book. What holds only for his own words is tested on the
// last book that still has nothing else; when there is none, there is nothing left to test.
import { getBookUrlSlug } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';

export async function bookInOldEnglish(): Promise<{ slug: string; short_name: string } | undefined> {
  const [book] = (await getSql()`
    SELECT id, short_name FROM books WHERE id IN (SELECT book_id FROM commentary_sections WHERE language = 'en')
      AND id NOT IN (SELECT book_id FROM commentary_sections WHERE language = 'en-old') ORDER BY id DESC LIMIT 1`) as { id: number; short_name: string }[];
  return book && { slug: getBookUrlSlug(book as never), short_name: book.short_name };
}
