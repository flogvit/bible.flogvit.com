// The songs, the films and the games can each be switched off (#445), on every page
// that has them. The pages are the server's own, with an index of ours; the script
// is the one the pages load.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { resetFilmIndex } from '../src/lib/films.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { clearPageCache } from '../src/lib/page-cache.ts';
import { resetSongIndex } from '../src/lib/songs.ts';
// @ts-expect-error — client module without types
import { hideMediaTurnedOff } from '../public/js/media.js';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const film = (id: string, title: string, ref: string, game: boolean) => ({ id, book: 42, languages: { nb: { title, ref, seconds: 200, poster: 'x/p.jpg', ...(game && { game: 'x/g.json' }) } } });
const FILMS = { films: [film('sonnen', 'Den bortkomne sønnen', 'Lukas 15,11–32', true), film('faren', 'Faren som ventet', 'Lukas 15,11–24', false)] };
const SONGS = {
  songs: [{ id: 'hjem', collection: 'bible', title: 'Hjem', style: ['folk'], references: [{ bookId: 42, chapter: 15, verseStart: 11, verseEnd: 32 }], tags: { stories: [{ slug: 'den-fortapte-sonn' }], persons: [{ slug: 'david' }], themes: [{ slug: 'hap' }] }, files: { mp3: 'a.mp3' }, audio: 'https://media.example/a.mp3' }],
};
const server = startServer({ fetch: (req: Request) => Response.json(req.url.includes('music') ? SONGS : FILMS) });
const names = ['VIDEO_INDEX_URL', 'MUSIC_INDEX_URL'] as const;
const before = names.map((name) => process.env[name]);
const fresh = async () => {
  await resetFilmIndex();
  resetSongIndex();
  clearPageCache();
};

const WITH_FILMS = ['/nb/luk/15', '/nb/vers/luk-15-11', '/nb/historier/den-fortapte-sonn'];
const WITH_SONGS = [...WITH_FILMS, '/nb/personer/david', '/nb/temaer/hap'];
const pages = new Map<string, string>();

beforeAll(async () => {
  process.env.VIDEO_INDEX_URL = `${server.url.origin}/video/index.json`;
  process.env.MUSIC_INDEX_URL = `${server.url.origin}/music/index.json`;
  await fresh();
  const app = createApp();
  for (const path of WITH_SONGS) {
    const res = await app.request(path);
    expect(res.status, path).toBe(200);
    pages.set(path, await res.text());
  }
  GlobalRegistrator.register();
});
afterAll(async () => {
  await GlobalRegistrator.unregister();
  names.forEach((name, i) => (before[i] === undefined ? delete process.env[name] : (process.env[name] = before[i])));
  await fresh();
  server.stop(true);
});

function shown(path: string, settings: Record<string, boolean>) {
  const page = new DOMParser().parseFromString(pages.get(path)!, 'text/html');
  hideMediaTurnedOff(settings, page);
  const count = (selector: string) => page.querySelectorAll(selector).length;
  return { page, songs: count('.song'), films: count('.film-watch'), games: count('.film-play') };
}

describe('what is switched off is on no page', () => {
  test.each(WITH_SONGS)('the songs of %s', (path) => {
    expect(shown(path, {}).songs).toBeGreaterThan(0);
    const off = shown(path, { showSongs: false });
    expect(off.songs).toBe(0);
    expect(off.page.querySelector('[data-media="songs"]')).toBeNull();
    expect(off.films).toBe(shown(path, {}).films);
  });

  test.each(WITH_FILMS)('the films and the games of %s', (path) => {
    expect(shown(path, {})).toMatchObject({ films: 2, games: 1 });
    expect(shown(path, { showGames: false })).toMatchObject({ films: 2, games: 0 });
    const none = shown(path, { showFilms: false, showGames: false });
    expect(none).toMatchObject({ films: 0, games: 0 });
    expect(none.page.querySelector('[data-media="films"]')).toBeNull();
  });

  test.each(WITH_FILMS)('without the films, the game of %s stands with its name', (path) => {
    const { page, films, games } = shown(path, { showFilms: false });
    expect({ films, games }).toEqual({ films: 0, games: 1 });
    const row = page.querySelector('[data-media="films"]')!;
    expect(row.querySelector('[data-media-title]')!.textContent).toBe(DICTIONARIES.nb['games.title']);
    expect(row.querySelector('[data-media-count]')!.textContent!.trim()).toBe('1');
    expect(row.textContent).toContain('Den bortkomne sønnen');
    expect(row.textContent).not.toContain('Faren som ventet');
    expect(row.textContent).not.toContain(DICTIONARIES.nb['films.watch']);
  });
});

test('every one of these pages loads a script that does it', () => {
  const js = (name: string) => readFileSync(join(import.meta.dir, '..', 'public', 'js', name), 'utf8');
  for (const [path, html] of pages) {
    const scripts = [...html.matchAll(/<script type="module" src="\/js\/([\w-]+\.js)/g)].map((m) => m[1]!);
    expect({ path, does: scripts.some((name) => /^\s*hideMediaTurnedOff\(/m.test(js(name))) }).toEqual({ path, does: true });
  }
  expect(js('verse-panel.js')).toMatch(/hideMediaTurnedOff\(s, panel\)/);
});
