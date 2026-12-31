// The Kingdom Holding translation (#587): the publisher's own text, and the link to
// the audiobook on that edition's chapters and no other's.
//
// Requires the local DB (DBngin :3326) with imported content.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getSql } from '../src/lib/db.ts';
import { clearPageCache } from '../src/lib/page-cache.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(`http://x${path}`)).text();
const audio = (page: string) => page.match(/<a class="rd-listen" href="([^"]+)"/)?.[1];
const ID = 'test-audio';
const SHOW = 'https://open.spotify.com/show/test';

beforeAll(async () => {
  const sql = getSql();
  await sql`REPLACE INTO bible_editions (id, name_native, lang_iso639_1, meta, audio) VALUES (${ID}, 'Test', 'nb', '{}', ${JSON.stringify({ provider: 'spotify', url: SHOW, chapters: { '43-3': 'https://open.spotify.com/episode/three' } })})`;
  await sql`REPLACE INTO verses (book_id, chapter, verse, text, bible) VALUES (43, 3, 1, 'x', ${ID}), (43, 4, 1, 'x', ${ID})`;
  clearPageCache();
});
afterAll(async () => {
  const sql = getSql();
  await sql`DELETE FROM verses WHERE bible = ${ID}`;
  await sql`DELETE FROM bible_editions WHERE id = ${ID}`;
  clearPageCache();
});

test('a chapter of an edition that is read aloud links to that chapter, in every language', async () => {
  expect(audio(await html(`/nb/joh/3?bible=${ID}`))).toBe('https://open.spotify.com/episode/three');
  const english = await html(`/en/joh/3?bible=${ID}`);
  expect(audio(english)).toBe('https://open.spotify.com/episode/three');
  expect(english).toContain('Listen on Spotify');
});

test('a chapter without a link of its own opens the whole audiobook', async () => {
  expect(audio(await html(`/nb/joh/4?bible=${ID}`))).toBe(SHOW);
});

test('the link for the app on a computer opens the same chapter, or the whole audiobook', async () => {
  const app = (page: string) => page.match(/<a class="rd-listen-app" href="([^"]+)"/)?.[1];
  expect(app(await html(`/nb/joh/3?bible=${ID}`))).toBe('spotify:episode:three');
  expect(app(await html(`/nb/joh/4?bible=${ID}`))).toBe('spotify:show:test');
  expect(app(await html('/nb/joh/3'))).toBeUndefined();
});

test('no other edition has the link', async () => {
  for (const path of ['/nb/joh/3', '/en/joh/3?bible=kjv', `/nb/joh/3?secondary=${ID}`]) expect(audio(await html(path)), path).toBeUndefined();
});

test('the Kingdom Holding text stands as its publisher wrote it, with whose it is on its page', async () => {
  const [verse] = (await getSql()`SELECT text FROM verses WHERE bible = 'bibel2026' AND book_id = 1 AND chapter = 1 AND verse = 1`) as { text: string }[];
  const [{ n }] = (await getSql()`SELECT COUNT(*) AS n FROM verses WHERE bible = 'bibel2026'`) as [{ n: number }];
  expect(verse?.text).toBeTruthy();
  expect(Number(n)).toBe(31155);
  const page = await html('/nb/oversettelser/bibel2026');
  expect(page).toContain('© Kingdom Holding AS');
  expect(page).toContain('https://creativecommons.org/licenses/by-nc-nd/4.0/');
});
