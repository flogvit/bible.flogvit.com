// The walk through time (#478) and Holy Week (#620) have share cards of their own: a scene from the
// road with its title, in the language of the link.

import { beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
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

test.each(Object.values(ROAD_CARDS))('a link to $path shows a picture of its own in each language, of the size it says', async ({ path }) => {
  const seen = { pictures: new Set<string>(), alts: new Set<string>() };
  for (const locale of LOCALES) {
    const html = await (await app.request(`/${locale}${path}`)).text();
    const address = new URL(meta(html, 'og:image'));
    const res = await app.request(address.pathname);
    expect(`${locale} ${res.status} ${res.headers.get('content-type')}`).toBe(`${locale} 200 image/jpeg`);
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(jpegSize(bytes)).toEqual([Number(meta(html, 'og:image:width')), Number(meta(html, 'og:image:height'))]);
    // Some of those who fetch cards leave a large picture out.
    expect(bytes.byteLength).toBeLessThan(300_000);
    seen.pictures.add(Bun.hash(bytes).toString());
    seen.alts.add(meta(html, 'og:image:alt'));
  }
  expect([seen.pictures.size, seen.alts.size]).toEqual([LOCALES.length, LOCALES.length]);
});
