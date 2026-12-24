// «1. Johannes 1» is a chapter in 1 John, not in the Gospel of John (#358). A
// number that ends the sentence before belongs there, and stays out of the link.

import { expect, test } from 'bun:test';
import { Hono } from 'hono';
import { InlineRefs } from '../src/views/inline-refs.tsx';

const app = new Hono();
app.get('/', (c) => c.html(InlineRefs({ text: c.req.query('text')! })));

/** The links in the text, as [label, data-ref]. */
async function links(text: string): Promise<string[][]> {
  const html = await (await app.request(`/?text=${encodeURIComponent(text)}`)).text();
  expect(html.replace(/<[^>]+>/g, '')).toBe(text);
  return [...html.matchAll(/data-ref="([^"]*)">([^<]*)<\/a>/g)].map((m) => [m[2]!, m[1]!]);
}

test.each([
  ['Kontekst for 1. Johannes 1', '1. Johannes 1', '1Joh 1'],
  ['mens 1. Joh 2:1 sier', '1. Joh 2:1', '1Joh 2,1'],
  ['Se 1. Joh 2,1', '1. Joh 2,1', '1Joh 2,1'],
  ['Se 1.Joh 2,1', '1.Joh 2,1', '1Joh 2,1'],
  ['Se 1 Joh 2,1', '1 Joh 2,1', '1Joh 2,1'],
])('the number belongs to the book: %s', async (text, label, ref) => {
  expect(await links(text)).toEqual([[label, ref]]);
});

test.each([
  ['hendelse 2. Neh 12:12', 'Neh 12:12', 'Neh 12,12'],
  ['613. Salme 83', 'Salme 83', 'Sal 83'],
  // 3 John has one chapter, so the number is not part of the name.
  ['hendelse 3. Joh 8:4', 'Joh 8:4', 'Joh 8,4'],
  // The end of a verse range or a longer number, though 3 and 1 John exist.
  ['vers 2-3. Joh 1:4', 'Joh 1:4', 'Joh 1,4'],
  ['punkt 21. Joh 3:16', 'Joh 3:16', 'Joh 3,16'],
])('the number belongs to the sentence before: %s', async (text, label, ref) => {
  expect(await links(text)).toEqual([[label, ref]]);
});

test('a reference that ends a sentence keeps its last verse', async () => {
  expect(await links('Neh 8:1-3. Neh 8:4')).toEqual([
    ['Neh 8:1-3', 'Neh 8,1-3'],
    ['Neh 8:4', 'Neh 8,4'],
  ]);
  expect(await links('Joh 3:1. Joh 3:16')).toEqual([
    ['Joh 3:1', 'Joh 3,1'],
    ['Joh 3:16', 'Joh 3,16'],
  ]);
});
