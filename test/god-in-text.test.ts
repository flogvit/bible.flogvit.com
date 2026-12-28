// God, the Spirit and Jesus are among the people wherever the text names them (#428).

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getPersonsByChapter, initBooks } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { godInText } from '../src/lib/god-in-text.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { chapterCast } from '../src/lib/study-lists.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
beforeAll(() => initBooks(), DB_TEST_TIMEOUT_MS);

const named = (book: number, text: string) => [...godInText(book, [{ verse: 1, text }]).keys()];

test('the capital letter tells the living God from a god, a master and a wind', () => {
  expect(named(35, 'Hvor lenge, Herre, skal jeg rope')).toEqual(['gud']);
  expect(named(1, 'Guds Ånd svevde over vannet.')).toEqual(['gud', 'den-hellige-and']);
  expect(named(35, 'de som gjør sin egen kraft til sin gud')).toEqual([]);
  expect(named(1, 'Slaven sa til sin herre')).toEqual([]);
  expect(named(18, 'en ånd for forbi ansiktet mitt')).toEqual([]);
  // «Lord» to Jesus is not God the Father.
  expect(named(45, 'Herren er nær')).toEqual([]);
  expect(named(40, 'min himmelske Fars vilje')).toEqual(['jesus', 'gud']);
});

describe('in the chapters', () => {
  test('Habakkuk 1: the prophet, and the Lord who answers him', async () => {
    expect(await chapterCast(35, 1)).toEqual(['habakkuk', 'gud']);
    const god = (await getPersonsByChapter(35, 1, 'nb')).find((p) => p.id === 'gud')!;
    expect(god.references!.filter((r) => r.bookId === 35 && r.chapterId === 1).map((r) => r.verseId)).toEqual([2, 12]);
  });

  test('Jesus is first in Matthew 5, where he speaks without being named', async () => {
    expect((await chapterCast(40, 5))[0]).toBe('jesus');
  });

  test('every chapter that names one of them has them, and no other chapter has God', async () => {
    const verses = (await getSql()`SELECT book_id, chapter, verse, text FROM verses WHERE bible = 'osnb'`) as { book_id: number; chapter: number; verse: number; text: string }[];
    const wrong: string[] = [];
    let withGod = 0;
    for (const [at, all] of Map.groupBy(verses, (v) => `${v.book_id}-${v.chapter}`)) {
      const { book_id, chapter } = all[0]!;
      const cast = await chapterCast(book_id, chapter);
      const here = godInText(book_id, all);
      for (const id of here.keys()) if (!cast.includes(id)) wrong.push(`${at} ${id} is missing`);
      if (cast.includes('gud')) withGod++;
      if (cast.includes('gud') && !here.has('gud')) wrong.push(`${at} gud is not in the text`);
      if (new Set(cast).size !== cast.length) wrong.push(`${at} somebody twice`);
    }
    expect(wrong).toEqual([]);
    expect(withGod).toBeGreaterThan(1100);
  });
});

test('on the page: among the faces, among the people of the chapter, and in the verse, in every language', async () => {
  for (const locale of LOCALES) {
    const page = await html(`/${locale}/hab/1`);
    const link = `href="/${locale}/personer/gud"`;
    expect(page.split('data-who')[1]!.split('</section>')[0], locale).toContain(link);
    expect(page.split(link).length - 1, locale).toBeGreaterThanOrEqual(3);
    expect(await html(`/${locale}/vers/hab-1-2`), locale).toContain(link);
  }
});
