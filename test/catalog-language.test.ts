// The open catalogue opens in the language of the reader (#686). Bokmål and Nynorsk are one.

import { afterAll, beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { testUserId } from './test-users.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql, getSql } from '../src/lib/db.ts';
import { decidePublication, submitPublication } from '../src/lib/publications.ts';
import { ensureSchema } from '../src/lib/schema.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const OWNER = testUserId(35);
const TEXTS = {
  nb: { title: 'Lykten Vexolin', text: 'Det er ikke jeg som gjør det, og hun har noe å si.' },
  nn: { title: 'Lykta Vexolin', text: 'Det er ikkje eg som gjer det, og ho har noko å seie frå.' },
  en: { title: 'The lamp of Vexolin', text: 'This is the light that was given to the world, and it is for you.' },
  silent: { title: 'Vexolin 23', text: 'Vexolin.' },
};
const CATALOG = '/manuskripter/katalog';

let app: ReturnType<typeof createApp>;
const cleanup = async () => {
  await getSql()`DELETE FROM devotional_publications WHERE user_id = ${OWNER}`;
  await getSql()`DELETE FROM published_texts WHERE user_id = ${OWNER}`;
  await getSql()`DELETE FROM sync_items WHERE user_id = ${OWNER}`;
};
/** With the word of ours: the database is shared, and other test files fill the first page of it. */
const html = async (path: string) => (await app.request(path)).text();
const found = (body: string) => Object.entries(TEXTS).filter(([, { title }]) => body.includes(`>${title}<`)).map(([id]) => id);

beforeAll(async () => {
  app = createApp();
  await initBooks();
  await ensureSchema(getSql());
  await cleanup();
  for (const [id, { title, text }] of Object.entries(TEXTS)) {
    await getSql()`INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
      VALUES (${OWNER}, 'devotionals', ${`vexolin-${id}`}, ${JSON.stringify({ title, versions: [{ content: text }] })}, ${Date.now()}, 0)`;
    await decidePublication((await submitPublication(OWNER, `vexolin-${id}`, null))!.slug, 'approved');
  }
});
afterAll(async () => {
  await cleanup();
  await closeSql();
});

test('the reader has what is in their language, and what does not say its own', async () => {
  for (const locale of ['nb', 'nn']) expect(found(await html(`/${locale}${CATALOG}?q=vexolin`))).toEqual(['nb', 'nn', 'silent']);
  expect(found(await html(`/en${CATALOG}?q=vexolin`))).toEqual(['en', 'silent']);
});

test('another language can be chosen, and all of them', async () => {
  const english = await html(`/nb${CATALOG}?q=vexolin&sprak=en`);
  expect(found(english)).toEqual(['en', 'silent']);
  expect(english).toMatch(/<option value="en" selected/);
  expect(found(await html(`/nb${CATALOG}?q=vexolin&sprak=alle`))).toEqual(['nb', 'nn', 'en', 'silent']);
  expect(found(await html(`/en${CATALOG}?q=vexolin&sprak=nn`))).toEqual(['nb', 'nn', 'silent']);
});

test('the two Norwegian ones are one choice, which stands first and is the page itself', async () => {
  const body = await html(`/nn${CATALOG}`);
  const choices = /<select[^>]*name="sprak"[^>]*>(.*?)<\/select>/s.exec(body)![1]!;
  expect([...choices.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)/g)].map(([, value, name]) => [value, name]).filter(([value]) => ['', 'nb', 'nn'].includes(value!))).toEqual([['', 'Norsk']]);
  expect(choices).toMatch(/^<option value="" selected/);
  // To choose one's own is no choice, so it has no address of its own.
  for (const own of ['nb', 'nn', '']) expect(await html(`/nn${CATALOG}?sprak=${own}`)).not.toContain('noindex');
});

test('a search says what there is in other languages, and leads there', async () => {
  const body = await html(`/nb${CATALOG}?q=vexolin`);
  expect(found(body)).toEqual(['nb', 'nn', 'silent']);
  const [, href, text] = /cat-beyond"><a[^>]*href="([^"]*)"[^>]*>([^<]*)/.exec(body)!;
  expect(text).toBe('Vis 1 til på andre språk');
  expect(found(await html(href!.replaceAll('&amp;', '&')))).toEqual(['nb', 'nn', 'en', 'silent']);
  expect(await html(`/nb${CATALOG}?q=vexolin&sprak=alle`)).not.toContain('cat-beyond');
});

test('with nothing in the language of the reader, all of it is there, and the page says so', async () => {
  const there = (await getSql()`SELECT DISTINCT language FROM published_texts`) as { language: string | null }[];
  const without = (['fi', 'fr', 'es', 'de', 'sv'] as const).find((l) => !there.some(({ language }) => language === l))!;
  expect(found(await html(`/${without}${CATALOG}?q=vexolin`))).toEqual(['nb', 'nn', 'en', 'silent']);
  expect(await html(`/${without}${CATALOG}`)).toContain('cat-beyond');
});
