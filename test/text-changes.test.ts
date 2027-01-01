// What the reviewer sees of a new text of something that is published (#658).

import { expect, test } from 'bun:test';
import { onlyChanged, textChanges } from '../src/lib/text-changes.ts';

const signs = (before: string, after: string) => textChanges(before, after).map((l) => `${{ same: ' ', gone: '-', new: '+' }[l.kind]}${l.text}`);

test('a line put in, one taken out and one changed are found, and the rest is the same', () => {
  expect(signs('a\n\nb\nc\nd\ne', 'a\nx\nb\nd\nE')).toEqual([' a', '+x', ' b', '-c', ' d', '-e', '+E']);
});
test('the same text has nothing that is changed, and an empty one is all new', () => {
  expect(onlyChanged(textChanges('a\nb', 'a\n\nb'))).toEqual([]);
  expect(signs('', 'a\nb')).toEqual(['+a', '+b']);
  expect(signs('a\na', 'a')).toEqual([' a', '-a']);
});
test('of what is the same, only the line before a change is shown', () => {
  expect(onlyChanged(textChanges('a\nb\nc\nd\ne', 'a\nb\nc!\nd\ne')).map((l) => l.text)).toEqual(['b', 'c', 'c!']);
});
test('two long texts with nothing in common are answered at once', () => {
  const long = (sign: string) => Array.from({ length: 5000 }, (_, i) => `${sign}${i}`).join('\n');
  const from = performance.now();
  expect(textChanges(long('a'), long('b'))).toHaveLength(10_000);
  expect(performance.now() - from).toBeLessThan(1000);
});
