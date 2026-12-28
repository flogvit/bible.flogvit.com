// The reader's own translation at our verse numbers (#424). It is uploaded in its
// own numbering and moved in the browser when it is read. Here the same texts go
// both ways, through the import of our own editions and through the page.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { toOsnbNumbering } from '../src/lib/edition-import.ts';
import { getKvnMappingData, loadRawMappingUncached } from '../src/lib/verse-mapper.ts';
import { VERSE_PART_FILE, verseSlicer } from '../scripts/build-verse-part.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

type Line = [book: number, chapter: number, verse: number, text: string];

/** Verses the numberings put in different places, with a text that says where it came from. */
const TEXTS: Record<string, Line[]> = {
  english_kj: [
    [39, 3, 18, 'Mal 3:18.'], [39, 4, 1, 'Mal 4:1.'], [39, 4, 6, 'Mal 4:6.'],
    [66, 12, 17, 'Rev 12:17.'], [66, 13, 1, 'And I stood upon the sand of the sea, and saw a beast.'], [66, 13, 2, 'Rev 13:2.'],
    [47, 13, 12, 'Greet one another.'], [47, 13, 13, 'All the saints salute you.'],
    [19, 51, 1, 'Have mercy upon me.'], [29, 2, 28, 'Joel 2:28.'], [1, 1, 1, 'In the beginning.'],
  ],
  dnb30: [
    [19, 4, 7, 'Sal 4,7.'], [19, 4, 8, 'Du har gitt mig glede. I fred vil jeg legge mig ned.'],
    [19, 13, 1, 'Til sangmesteren.'], [19, 13, 2, 'Hvor lenge, Herre?'],
    [11, 22, 44, 'Dog blev offerhaugene ikke nedlagt.'], [32, 1, 17, 'Jon 1,17.'], [32, 2, 1, 'Jon 2,1.'],
  ],
  osnb: [[39, 3, 19, 'Mal 3,19.'], [1, 1, 1, 'I opphavet.']],
};

let chrome: Chrome;
let page: Page;
let server: ReturnType<typeof Bun.serve>;

beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open(`${server.url.origin}/nb/om`);
  await page.evaluate(async (all: Record<string, Line[]>) => {
    const db = await import('/js/offline-db.js' as string);
    for (const [mappingId, lines] of Object.entries(all)) {
      const id = `user:${mappingId}`;
      const chapters = new Map<string, unknown>();
      for (const [bookId, chapter] of lines) {
        const verses = lines.filter((l) => l[0] === bookId && l[1] === chapter).map((l) => ({ verse: l[2], text: l[3] }));
        chapters.set(`${bookId}-${chapter}`, { bookId, chapter, bible: id, verses });
      }
      await db.putAll('chapters', [...chapters.values()]);
      await db.addUserBible({ id, name: `Own ${mappingId}`, mappingId, uploadedAt: 1 });
    }
  }, TEXTS);
}, 60_000);

afterAll(async () => {
  await chrome?.close();
  server?.stop(true);
  await closeSql();
});

test("verse-part.js is KVN's own rule (bun scripts/build-verse-part.ts)", async () => {
  const [made] = (await Bun.file(VERSE_PART_FILE).text()).split('\n');
  expect(made).toBe((await verseSlicer()).split('\n')[0]!);
});

describe('the browser puts every verse where the import does', () => {
  for (const [mappingId, lines] of Object.entries(TEXTS)) {
    test(mappingId, async () => {
      const raw = lines.map(([bookId, chapterId, verseId, text]) => ({ bookId, chapterId, verseId, text }));
      const wanted = toOsnbNumbering(raw, loadRawMappingUncached(mappingId), loadRawMappingUncached('osnb')).verses;
      const chapters = [...new Set(wanted.map((v) => `${v.book}-${v.chapter}`))];
      const got = await page.evaluate(
        async (id: string, mapping: string, wantedChapters: string[]) => {
          const { ownChapter } = await import('/js/own-chapter.js' as string);
          const found: string[] = [];
          for (const c of wantedChapters) {
            const [book, chapter] = c.split('-').map(Number);
            for (const v of (await ownChapter(book, chapter, { id, mappingId: mapping }))?.verses ?? []) found.push(`${c}-${v.verse} ${v.text}`);
          }
          return found;
        },
        `user:${mappingId}`,
        mappingId,
        chapters,
      );
      expect(got.sort()).toEqual(wanted.map((v) => `${v.book}-${v.chapter}-${v.verse} ${v.text}`).sort());
    });
  }
});

/** The text shown at a verse, once the page says it shows the reader's own. */
async function shown(path: string, verse: number): Promise<string | null> {
  await page.navigate(`${server.url.origin}${path}`);
  const until = Date.now() + 15_000;
  while (Date.now() < until && !(await page.evaluate(() => !!document.querySelector('.user-bible-note, .undertekst-label')))) await Bun.sleep(50);
  return page.evaluate(
    (n: number) => document.querySelector(`#v${n} .secondary-verse`)?.lastChild?.textContent ?? document.querySelector(`#v${n} [data-verse-plain]`)?.textContent ?? null,
    verse,
  );
}

describe('on the chapter page', () => {
  test('Malachi 4:1 of an English text is our 3:19, also under our own text', async () => {
    expect(await shown('/nb/mal/3?bible=user:english_kj', 19)).toBe('Mal 4:1.');
    expect(await shown('/nb/mal/3?secondary=user:english_kj', 19)).toBe('Mal 4:1.');
  });

  test('with another numbering chosen for the page, the same verse stands at that number', async () => {
    expect(await shown('/nb/joel/2?bible=user:english_kj&mapping=english_kj', 28)).toBe('Joel 2:28.');
  });
});

test('the places in the answer hold every verse the import would move', () => {
  const { places } = getKvnMappingData('english_kj')!;
  expect(places['39-4-1']).toEqual({ at: ['39-3-19'] });
  expect(places['66-13-1']).toEqual({ at: ['66-12-18', '66-13-1'], joined: true });
  expect(places['1-1-1']).toBeUndefined();
});
