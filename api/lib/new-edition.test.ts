import { expect, test } from 'bun:test';
import { readFileSync } from 'fs';
import { newEditionUrl } from '../../src/lib/new-edition';

const FRONT = 'https://bible.flogvit.com/nb';

test('a chapter leads to the same chapter in the new edition', () => {
  expect(newEditionUrl('/joh/3')).toBe(`${FRONT}/joh/3`);
  expect(newEditionUrl('/1mos/50/')).toBe(`${FRONT}/1mos/50`);
  // The router hands out the path both with and without the letter encoded.
  expect(newEditionUrl('/høys/2')).toBe(`${FRONT}/h%C3%B8ys/2`);
  expect(newEditionUrl('/h%C3%B8ys/2')).toBe(`${FRONT}/h%C3%B8ys/2`);
});

test('every other page leads to the front page', () => {
  for (const path of ['/', '/temaer', '/personer/david', '/sok']) expect(newEditionUrl(path)).toBe(FRONT);
  const app = readFileSync(new URL('../../src/App.tsx', import.meta.url), 'utf8');
  const pages = [...app.matchAll(/path="\/([a-z-]+)\/:/g)].map((m) => m[1]);
  expect(pages.length).toBeGreaterThan(3);
  for (const page of pages) expect(newEditionUrl(`/${page}/7`)).toBe(FRONT);
});
