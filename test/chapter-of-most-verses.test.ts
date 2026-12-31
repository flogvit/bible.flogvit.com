/** What stands beside the text belongs to the chapter most of the verses are in (#561). */
import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { mainOsnbChapter, mapChapter } from '../src/lib/verse-mapper.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const summary = async (query: string) => ((await (await app.request(`/api/chapter?${query}`)).json()) as { summary: string }).summary;

describe('the chapter the summary is taken from', () => {
  test('is the one with most of the verses, not the one of the first verse', () => {
    const verses = [3, 3, 3, 4, 4, 4, 4].map((osnbChapter) => ({ osnbChapter }));
    expect(mainOsnbChapter(verses, 9)).toBe(4);
    expect(mainOsnbChapter([], 9)).toBe(9);
  });

  // Book, chapter in the King James numbering, and the same chapter in ours.
  test.each([[2, 8, 8], [2, 22, 22], [13, 6, 6], [27, 4, 4], [29, 3, 4], [39, 4, 3], [29, 2, 2]])('%i:%i in the King James numbering', async (book, chapter, ours) => {
    expect(mainOsnbChapter(await mapChapter(book, chapter, 'english_kj', 'osnb'), chapter)).toBe(ours);
  });

  test('Daniel 4 has the same summary in both numberings, on the page and in the API', async () => {
    const ours = await summary('book=27&chapter=4');
    expect(await summary('book=27&chapter=4&mapping=kjv')).toBe(ours);
    const said = ours.match(/\*\*[^*]+\*\* (.{30})/)![1]!;
    expect(await (await app.request('/en/dan/4?mapping=kjv')).text()).toContain(said);
  });
});
