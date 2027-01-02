// The walk through time (#478) and Holy Week (#620) have share cards of their own: a scene from the
// road with its title, in the language of the link. So have the places one walks into (#621), and
// theirs have no words in the picture.

import { beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { INSIDE_PLACES } from '../src/lib/inside.ts';
import { ROAD_CARDS } from '../src/lib/share-card.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
beforeAll(() => initBooks());

const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta property="${name}" content="([^"]*)"`))?.[1] ?? '';

/** The size of a JPEG, from its frame header. */
function jpegSize(bytes: Buffer) {
  for (let at = 2; at < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    if ([0xc0, 0xc1, 0xc2].includes(bytes[at + 1]!)) return [bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)];
  }
  return [];
}

/** The picture a link to this page shows, which is there, has the size it says, and is small enough for those who fetch cards. */
async function cardOf(path: string) {
  const html = await (await app.request(path)).text();
  const address = new URL(meta(html, 'og:image'));
  const res = await app.request(address.pathname);
  expect(`${path} ${res.status} ${res.headers.get('content-type')}`).toBe(`${path} 200 image/jpeg`);
  const bytes = Buffer.from(await res.arrayBuffer());
  expect(jpegSize(bytes)).toEqual([Number(meta(html, 'og:image:width')), Number(meta(html, 'og:image:height'))]);
  // Some of those who fetch cards leave a large picture out.
  expect(bytes.byteLength).toBeLessThan(300_000);
  return { picture: Bun.hash(bytes).toString(), alt: meta(html, 'og:image:alt') };
}

test.each(Object.values(ROAD_CARDS))('a link to $path shows a picture of its own in each language, of the size it says', async ({ path }) => {
  const seen = { pictures: new Set<string>(), alts: new Set<string>() };
  for (const locale of LOCALES) {
    const { picture, alt } = await cardOf(`/${locale}${path}`);
    seen.pictures.add(picture);
    seen.alts.add(alt);
  }
  expect([seen.pictures.size, seen.alts.size]).toEqual([LOCALES.length, LOCALES.length]);
});

test('a link to a place shows a picture of that place, with its name for one who does not see it', async () => {
  const cards = await Promise.all(INSIDE_PLACES.map(({ slug }) => cardOf(`/nb/rom-for-rom/${slug}`)));
  expect([new Set(cards.map(({ picture }) => picture)).size, new Set(cards.map(({ alt }) => alt)).size]).toEqual([INSIDE_PLACES.length, INSIDE_PLACES.length]);
  expect((await cardOf('/fi/rom-for-rom/tabernaklet')).alt).not.toBe(cards[0]!.alt);
  expect(cards.map(({ picture }) => picture)).toContain((await cardOf('/nb/rom-for-rom')).picture);
});
