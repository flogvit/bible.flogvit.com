// The 66 covers and their colours (#390, docs/claude/farge-og-omslag.md).

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getVerse, initBooks } from '../src/lib/bible.ts';
import { booksData } from '../src/lib/books-data.ts';
import { coverVerse } from '../src/lib/covers.ts';
import { toUrlSlug } from '../src/lib/url-utils.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const read = (path: string) => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8');
const css = read('css/covers.css');
const drawings = read('img/covers.svg');

beforeAll(initBooks);

const coloursOf = (book: number): Record<string, string> =>
  Object.fromEntries([...css.match(new RegExp(`^\\.book-${book}\\{(.*)\\}`, 'm'))![1]!.matchAll(/--(\w+):(#\w{6})/g)].map((m) => [m[1]!, m[2]!]));

function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl + 0.05;
  };
  const [x, y] = [light(a), light(b)];
  return Math.max(x, y) / Math.min(x, y);
}

describe('every book', () => {
  test('has a drawing and its colours, and they can be read', () => {
    const muted = { light: read('styles.css').match(/--ink-2:\s*(#\w{6})/)![1]!, dark: css.match(/--ink-2:\s*(#\w{6})/)![1]! };
    const weak: string[] = [];
    for (const { id } of booksData) {
      expect(drawings).toContain(`id="cover-${id}"`);
      const c = coloursOf(id);
      const least: [string, string, string, number][] = [
        ['the title in the band', c.t!, c.a!, 4.5],
        ['a link', c.il!, c.pl!, 6.8],
        ['a link in the dark', c.id!, c.pd!, 6.8],
        ['muted text', muted.light, c.pl!, 4.8],
        ['muted text in the dark', muted.dark, c.pd!, 4.8],
      ];
      for (const [what, on, under, limit] of least) {
        const is = contrast(on, under);
        if (is < limit) weak.push(`book ${id}, ${what}: ${is.toFixed(2)} < ${limit}`);
      }
    }
    expect(weak).toEqual([]);
  });

  // Half of the words, not all: our own wording is worked on, and what counts is that it is still that verse.
  test('is drawn from what its verse says', async () => {
    const wrong: string[] = [];
    for (const { id } of booksData) {
      const { book, chapter, verse, excerpt } = coverVerse(id);
      expect(book).toBe(id);
      const verses = await Promise.all([verse, verse + 1].map((v) => getVerse(id, chapter, v, 'osnb')));
      const text = verses.map((v) => v?.text ?? '').join(' ');
      const said = new Set(text.toLowerCase().match(/\p{L}{4,}/gu));
      const words = excerpt.toLowerCase().match(/\p{L}{4,}/gu) ?? [];
      if (words.length === 0 || words.filter((w) => said.has(w)).length < words.length / 2) wrong.push(`${id} ${chapter},${verse}: «${excerpt}» / «${text}»`);
    }
    expect(wrong).toEqual([]);
  });

  test('colours its own chapters: the class is on <html>, and the drawing comes from the one file', async () => {
    for (const book of booksData) {
      const html = await (await app.request(`/nb/${toUrlSlug(book.short_name)}/1`)).text();
      expect(html).toMatch(new RegExp(`<html[^>]* class="in-book book-${book.id}"`));
      expect(html).toMatch(new RegExp(`<use href="/img/covers\\.svg\\?v=\\w+#cover-${book.id}"`));
    }
  });
});

test('the file of the drawings is fetched once and kept', async () => {
  const html = await (await app.request('/nb/joh/3')).text();
  const src = html.match(/href="(\/img\/covers\.svg\?v=\w+)#/)![1]!;
  const res = await app.request(src);
  expect(res.status).toBe(200);
  expect(res.headers.get('content-type')).toContain('image/svg+xml');
  expect(res.headers.get('cache-control')).toContain('immutable');
});

test('reading without a connection keeps the drawings too', async () => {
  const html = await (await app.request('/nb/joh/3')).text();
  const found = readFileSync('public/sw.js', 'utf8').match(/html\.matchAll\(\/(.+)\/g\)/)![1]!;
  const kept = [...html.matchAll(new RegExp(found, 'g'))].map((m) => m[1]!);
  expect(kept.some((address) => /^\/img\/covers\.svg\?v=\w+$/.test(address))).toBe(true);
});
