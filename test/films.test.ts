// The films of FLOGVIT.video and the games of FLOGVIT.games where the Bible text is (#402).
//
// THE REFERENCE: what a film tells is read from the way the index writes it.
// THE PAGES: chapter, verse and story show the films that tell them, in a language
// the reader gets, with a link to the game only where there is one. THE FETCH itself
// is media-index.ts, tried in songs.test.ts; here only what the films add to it.

import { afterAll, beforeEach, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { filmIndex, filmsForPassage, filmsForStory, resetFilmIndex, spansOf } from '../src/lib/films.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { clearPageCache } from '../src/lib/page-cache.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const spoken = (title: string, ref: string, game = false) => ({ title, ref, seconds: 200, poster: 'x/p.jpg', ...(game ? { game: 'x/g.json' } : {}) });
const FILMS = [
  { id: 'noah', book: 1, languages: { nb: spoken('Noah og arken', '1 Mosebok 7,1–8,22; 9,8–17') } },
  { id: 'sauen', book: 42, languages: { nb: spoken('Den bortkomne sauen', 'Lukas 15,1–7'), en: spoken('The Lost Sheep', 'Luke 15:1–7') } },
  { id: 'sonnen', book: 42, languages: { nb: spoken('Den bortkomne sønnen', 'Lukas 15,11–32', true), en: spoken('The Lost Son', 'Luke 15:11–32', true) } },
];

let body: unknown = { films: FILMS };
const server = startServer({ fetch: () => Response.json(body) });
const before = process.env.VIDEO_INDEX_URL;

async function use(films: unknown, url = `${server.url.origin}/video/index.json`) {
  body = { films };
  process.env.VIDEO_INDEX_URL = url;
  await resetFilmIndex();
  clearPageCache();
}
beforeEach(() => use(FILMS));
afterAll(async () => {
  if (before === undefined) delete process.env.VIDEO_INDEX_URL;
  else process.env.VIDEO_INDEX_URL = before;
  await resetFilmIndex();
  clearPageCache();
  server.stop(true);
});

const app = createApp();
async function html(path: string): Promise<string> {
  const res = await app.request(path);
  expect(res.status, path).toBe(200);
  return res.text();
}

describe('the reference', () => {
  const span = (startChapter: number, startVerse: number, endChapter: number, endVerse: number) => ({ startChapter, startVerse, endChapter, endVerse });

  test('one passage, one over two chapters, several, and a single verse; in both ways of writing', () => {
    expect(spansOf('Lukas 15,1–7')).toEqual([span(15, 1, 15, 7)]);
    expect(spansOf('Genesis 1:1–2:3')).toEqual([span(1, 1, 2, 3)]);
    expect(spansOf('1 Mosebok 7,1–8,22; 9,8–17')).toEqual([span(7, 1, 8, 22), span(9, 8, 9, 17)]);
    expect(spansOf('John 3:16')).toEqual([span(3, 16, 3, 16)]);
  });

  test('what is not a reference is not guessed at', () => {
    for (const ref of ['', 'Lukas', 'Lukas 15', 'Lukas 15,1 og litt til']) expect(spansOf(ref), ref).toBeNull();
  });
});

describe('the lookup', () => {
  const ids = async (chapter: number, verse?: number) => filmsForPassage(await filmIndex(), 'nb', 1, [chapter], verse).length;

  test('a film over several chapters is on each of them, and on the verses it tells', async () => {
    expect(await Promise.all([6, 7, 8, 9, 10].map((ch) => ids(ch)))).toEqual([0, 1, 1, 1, 0]);
    expect(await Promise.all([ids(8, 22), ids(9, 7), ids(9, 8), ids(9, 17), ids(9, 18)])).toEqual([1, 0, 1, 1, 0]);
  });

  test('a story has the films that tell a part of it, and no others', async () => {
    const films = filmsForStory(await filmIndex(), 'nb', [{ bookId: 42, startChapter: 15, startVerse: 7, endChapter: 15, endVerse: 10 }]);
    expect(films.map((f) => f.title)).toEqual(['Den bortkomne sauen']);
  });

  test('a bad entry is dropped, and the others stay', async () => {
    await use([null, { id: 'x' }, { id: 'y', book: 42, languages: { nb: spoken('Uten sted', 'Lukas') } }, ...FILMS]);
    expect((await filmIndex())?.films.map((f) => f.id)).toEqual(['noah', 'sauen', 'sonnen']);
  });
});

describe('the pages', () => {
  test('the chapter has its films in every language, and the game where there is one', async () => {
    for (const locale of LOCALES) {
      const text = await html(`/${locale}/luk/15`);
      const norwegian = locale === 'nb' || locale === 'nn';
      expect(text, locale).toContain('data-block-id="filmer"');
      expect(text, locale).toContain(norwegian ? 'Den bortkomne sauen' : 'The Lost Sheep');
      expect(text, locale).toContain(DICTIONARIES[locale]['films.watch']);
      // The site is told which language to play when it is not the page's own.
      const speech = locale === 'nb' || locale === 'en' ? '' : `?speech=${norwegian ? 'nb' : 'en'}`;
      expect(text, locale).toContain(`href="https://video.flogvit.com/${locale}/sauen/${speech}"`);
      expect(text, locale).toContain(`href="https://games.flogvit.com/${locale}/sonnen/"`);
      expect(text, locale).not.toContain('games.flogvit.com/' + locale + '/sauen/');
    }
  });

  test('a title in another language than the page is marked with its language', async () => {
    expect(await html('/de/luk/15')).toContain('<span class="film-title" lang="en">The Lost Sheep</span>');
    expect(await html('/nb/luk/15')).toContain('<span class="film-title">Den bortkomne sauen</span>');
  });

  test('a film only spoken in Norwegian is on the Norwegian pages alone', async () => {
    for (const locale of LOCALES) {
      const shown = (await html(`/${locale}/1mos/7`)).includes('class="film"');
      expect(shown, locale).toBe(locale === 'nb' || locale === 'nn');
    }
  });

  test('a verse has the film that tells it, and a story its own', async () => {
    const verse = await html('/nb/vers/luk-15-11');
    expect(verse).toContain('Den bortkomne sønnen');
    expect(verse).not.toContain('Den bortkomne sauen');
    const story = await html('/nb/historier/den-fortapte-sonn');
    expect(story).toContain('Den bortkomne sønnen');
    expect(story).not.toContain('Den bortkomne sauen');
  });

  test('without the index, the pages are as before', async () => {
    const dead = startServer({ fetch: () => new Response() });
    const url = `${dead.url.origin}/index.json`;
    dead.stop(true);
    await use(FILMS, url);
    for (const path of ['/nb/luk/15', '/nb/vers/luk-15-11', '/nb/historier/den-fortapte-sonn']) expect(await html(path), path).not.toContain('class="film"');
  });
});
